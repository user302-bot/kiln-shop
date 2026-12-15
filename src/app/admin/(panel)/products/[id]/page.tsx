import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { ProductArt, tint } from "@/components/product-art";
import { EditProductForm } from "./edit-form";

export const metadata: Metadata = { title: "Edit product", robots: { index: false } };

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [p] = await db.select().from(schema.products).where(eq(schema.products.id, id));
  if (!p) notFound();
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
      <div className="panel grid gap-3 p-5">
        <div className="grid aspect-square place-items-center rounded-2xl" style={{ background: tint(p.glazes[0]) }}>
          <ProductArt className="w-[78%]" shape={p.shape} glaze={p.glazes[0]} slug={p.slug} uid={`edit-${p.id}`} />
        </div>
        <Link className="text-sm font-semibold text-clay" href={`/product/${p.slug}`}>View in shop →</Link>
      </div>
      <div className="panel p-6">
        <Link className="text-sm text-mute" href="/admin/products">← All products</Link>
        <h1 className="mt-2 mb-5 text-3xl">{p.name}</h1>
        <EditProductForm p={p} />
      </div>
    </div>
  );
}
