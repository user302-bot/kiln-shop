import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";

/** Marks a pending order as paid, takes the pieces out of stock and empties its cart. Safe to call twice. */
export async function markOrderPaid(orderId: string) {
  const updated = await db
    .update(schema.orders)
    .set({ status: "paid" })
    .where(and(eq(schema.orders.id, orderId), eq(schema.orders.status, "pending")))
    .returning({ cartId: schema.orders.cartId });
  if (updated.length === 0) return false;
  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, orderId));
  for (const it of items) {
    await db
      .update(schema.products)
      .set({ stock: sql`max(${schema.products.stock} - ${it.qty}, 0)` })
      .where(eq(schema.products.id, it.productId));
  }
  const cartId = updated[0].cartId;
  if (cartId) await db.delete(schema.cartItems).where(eq(schema.cartItems.cartId, cartId));
  return true;
}

export async function getOrder(id: string) {
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, id));
  if (!order) return null;
  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));
  return { ...order, items };
}

export async function getOrdersWithItems(ids: string[]) {
  if (ids.length === 0) return [];
  return db.select().from(schema.orderItems).where(inArray(schema.orderItems.orderId, ids));
}
