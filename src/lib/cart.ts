import "server-only";
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { quote, type ShippingMethod } from "./pricing";

export const CART_COOKIE = "kiln_cart";

export async function readCartId() {
  return (await cookies()).get(CART_COOKIE)?.value ?? null;
}

/** Only call from a Server Action: may set a cookie. */
export async function ensureCartId() {
  const jar = await cookies();
  const existing = jar.get(CART_COOKIE)?.value;
  if (existing) {
    const [row] = await db.select({ id: schema.carts.id }).from(schema.carts).where(eq(schema.carts.id, existing));
    if (row) return existing;
  }
  const id = crypto.randomUUID();
  await db.insert(schema.carts).values({ id });
  jar.set(CART_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return id;
}

export type CartLine = {
  productId: number; slug: string; name: string; shape: string; glaze: string;
  qty: number; unitCents: number; stock: number;
};

export async function getCart(shipping: ShippingMethod = "standard") {
  const id = await readCartId();
  const empty = { id, lines: [] as CartLine[], count: 0, ...quote([]) };
  if (!id) return empty;
  const [cart] = await db.select().from(schema.carts).where(eq(schema.carts.id, id));
  if (!cart) return empty;
  const rows = await db
    .select({
      productId: schema.products.id, slug: schema.products.slug, name: schema.products.name,
      shape: schema.products.shape, glaze: schema.cartItems.glaze, qty: schema.cartItems.qty,
      unitCents: schema.products.priceCents, stock: schema.products.stock, active: schema.products.active,
    })
    .from(schema.cartItems)
    .innerJoin(schema.products, eq(schema.cartItems.productId, schema.products.id))
    .where(eq(schema.cartItems.cartId, id));
  const lines: CartLine[] = rows.filter((r) => r.active).map((r) => ({ productId: r.productId, slug: r.slug, name: r.name, shape: r.shape, glaze: r.glaze, qty: r.qty, unitCents: r.unitCents, stock: r.stock }));
  const totals = quote(lines, { promo: cart.promoCode, shipping });
  return { id, lines, count: lines.reduce((s, l) => s + l.qty, 0), ...totals };
}

export async function setLineQty(cartId: string, productId: number, glaze: string, qty: number) {
  const where = and(eq(schema.cartItems.cartId, cartId), eq(schema.cartItems.productId, productId), eq(schema.cartItems.glaze, glaze));
  if (qty <= 0) await db.delete(schema.cartItems).where(where);
  else await db.update(schema.cartItems).set({ qty }).where(where);
}
