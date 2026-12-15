import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { markOrderPaid } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

/** Backup path: marks the order paid even if the buyer closes the tab before the redirect. */
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });

  let event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId && session.payment_status === "paid") {
      const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, orderId));
      if (order?.stripeSessionId === session.id && (await markOrderPaid(orderId))) revalidateTag("products", "max");
    }
  }
  return NextResponse.json({ received: true });
}
