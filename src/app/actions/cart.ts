"use server";

import { refresh } from "next/cache";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { ensureCartId, readCartId, setLineQty } from "@/lib/cart";
import { isGlaze } from "@/lib/catalog";
import { normalizePromo } from "@/lib/pricing";

export type CartActionState = { ok?: boolean; message?: string; at?: number } | null;

const addSchema = z.object({
  productId: z.coerce.number().int().positive(),
  glaze: z.string().refine(isGlaze, "Pick a glaze"),
  qty: z.coerce.number().int().min(1).max(10),
});

export async function addToCart(_prev: CartActionState, form: FormData): Promise<CartActionState> {
  const parsed = addSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Something is off" };
  const { productId, glaze, qty } = parsed.data;

  const [product] = await db.select().from(schema.products).where(eq(schema.products.id, productId));
  if (!product || !product.active) return { ok: false, message: "This piece is no longer available" };
  if (!product.glazes.includes(glaze)) return { ok: false, message: "That glaze isn't made for this piece" };

  const cartId = await ensureCartId();
  const [existing] = await db
    .select({ qty: schema.cartItems.qty })
    .from(schema.cartItems)
    .where(and(eq(schema.cartItems.cartId, cartId), eq(schema.cartItems.productId, productId), eq(schema.cartItems.glaze, glaze)));
  const next = (existing?.qty ?? 0) + qty;
  if (next > product.stock) return { ok: false, message: `Only ${product.stock} left in the studio` };

  await db
    .insert(schema.cartItems)
    .values({ cartId, productId, glaze, qty })
    .onConflictDoUpdate({
      target: [schema.cartItems.cartId, schema.cartItems.productId, schema.cartItems.glaze],
      set: { qty: sql`${schema.cartItems.qty} + ${qty}` },
    });
  refresh();
  return { ok: true, message: `${product.name} added to your bag`, at: Date.now() };
}

const lineSchema = z.object({
  productId: z.coerce.number().int().positive(),
  glaze: z.string().max(20),
  qty: z.coerce.number().int().min(0).max(10),
});

export async function updateLine(form: FormData) {
  const cartId = await readCartId();
  const parsed = lineSchema.safeParse(Object.fromEntries(form));
  if (!cartId || !parsed.success) return;
  const { productId, glaze } = parsed.data;
  let { qty } = parsed.data;
  const [p] = await db.select({ stock: schema.products.stock }).from(schema.products).where(eq(schema.products.id, productId));
  if (p) qty = Math.min(qty, p.stock);
  await setLineQty(cartId, productId, glaze, qty);
  refresh();
}

export async function applyPromo(_prev: CartActionState, form: FormData): Promise<CartActionState> {
  const raw = String(form.get("code") ?? "");
  const code = normalizePromo(raw);
  const cartId = await readCartId();
  if (!cartId) return { ok: false, message: "Your bag is empty" };
  if (raw.trim() === "") {
    await db.update(schema.carts).set({ promoCode: null }).where(eq(schema.carts.id, cartId));
    refresh();
    return { ok: true, message: "Code removed" };
  }
  if (!code) return { ok: false, message: "That code doesn't work. Try KILN10" };
  await db.update(schema.carts).set({ promoCode: code }).where(eq(schema.carts.id, cartId));
  refresh();
  return { ok: true, message: `${code} applied` };
}
