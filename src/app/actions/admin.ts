"use server";

import { timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { adminPassword, clearAdminSession, createAdminSession, requireAdmin } from "@/lib/auth";
import { productEditSchema } from "@/lib/validation";

export type FormState = { ok?: boolean; message?: string; errors?: Record<string, string> } | null;

const same = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  if (!same(password, adminPassword())) {
    await new Promise((r) => setTimeout(r, 400));
    return { ok: false, message: "Wrong password" };
  }
  await createAdminSession();
  redirect("/admin");
}

export async function logout() {
  await clearAdminSession();
  redirect("/admin/login");
}

export async function updateProduct(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(form.get("id"));
  if (!Number.isInteger(id)) return { ok: false, message: "Product not found" };
  const parsed = productEditSchema.safeParse({
    name: form.get("name"),
    priceCents: Math.round(Number(form.get("price") ?? 0) * 100),
    stock: form.get("stock"),
    description: form.get("description"),
    badge: form.get("badge") ?? "",
    active: form.get("active") === "on",
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, errors, message: "Please fix the highlighted fields" };
  }
  const { badge, ...rest } = parsed.data;
  const [row] = await db
    .update(schema.products)
    .set({ ...rest, badge: badge || null })
    .where(eq(schema.products.id, id))
    .returning({ slug: schema.products.slug });
  if (!row) return { ok: false, message: "Product not found" };
  updateTag("products");
  return { ok: true, message: "Saved. The shop shows the change now." };
}

const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "paid", "shipped", "cancelled"]),
});

export async function setOrderStatus(form: FormData) {
  await requireAdmin();
  const parsed = statusSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  await db.update(schema.orders).set({ status: parsed.data.status }).where(eq(schema.orders.id, parsed.data.id));
  refresh();
}
