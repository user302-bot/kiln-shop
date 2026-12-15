"use server";

import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { db, schema } from "@/db";
import { getCart } from "@/lib/cart";
import { checkoutSchema } from "@/lib/validation";
import { markOrderPaid } from "@/lib/orders";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { GLAZES, isGlaze } from "@/lib/catalog";
import { SHIPPING } from "@/lib/pricing";

export type CheckoutState = {
  errors?: Partial<Record<string, string>>;
  message?: string;
  values?: Record<string, string>;
} | null;

async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function placeOrder(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  const values = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { errors, values, message: "Please check the highlighted fields" };
  }
  const input = parsed.data;
  const cart = await getCart(input.shipping);
  if (!cart.id || cart.lines.length === 0) return { values, message: "Your bag is empty" };
  const short = cart.lines.find((l) => l.qty > l.stock);
  if (short) return { values, message: `Only ${short.stock} × ${short.name} left. Please update your bag.` };

  const orderId = `KC-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
  const mode = stripeEnabled() ? "stripe" : "demo";

  await db.insert(schema.orders).values({
    id: orderId,
    email: input.email,
    fullName: input.fullName,
    address: input.address,
    city: input.city,
    postcode: input.postcode,
    country: input.country,
    shippingMethod: input.shipping,
    subtotalCents: cart.subtotalCents,
    discountCents: cart.discountCents,
    shippingCents: cart.shippingCents,
    totalCents: cart.totalCents,
    promoCode: cart.promo,
    paymentMode: mode,
    cartId: cart.id,
  });
  await db.insert(schema.orderItems).values(
    cart.lines.map((l) => ({ orderId, productId: l.productId, name: l.name, glaze: l.glaze, qty: l.qty, unitCents: l.unitCents })),
  );

  if (mode === "demo") {
    await markOrderPaid(orderId);
    updateTag("products");
    redirect(`/order/${orderId}`);
  }

  const origin = await siteOrigin();
  const s = stripe();
  const coupon = cart.discountCents > 0
    ? await s.coupons.create({ amount_off: cart.discountCents, currency: "usd", duration: "once", name: cart.promo ?? "Discount" })
    : null;
  const session = await s.checkout.sessions.create({
    mode: "payment",
    customer_email: input.email,
    client_reference_id: orderId,
    metadata: { orderId },
    line_items: cart.lines.map((l) => ({
      quantity: l.qty,
      price_data: {
        currency: "usd",
        unit_amount: l.unitCents,
        product_data: { name: `${l.name}, ${isGlaze(l.glaze) ? GLAZES[l.glaze].name : l.glaze}` },
      },
    })),
    discounts: coupon ? [{ coupon: coupon.id }] : undefined,
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: SHIPPING[input.shipping].label,
          fixed_amount: { amount: cart.shippingCents, currency: "usd" },
        },
      },
    ],
    success_url: `${origin}/api/stripe/confirm?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout?cancelled=1`,
  });
  await db.update(schema.orders).set({ stripeSessionId: session.id }).where(eq(schema.orders.id, orderId));
  if (!session.url) return { values, message: "Stripe did not return a payment page. Please try again." };
  redirect(session.url);
}
