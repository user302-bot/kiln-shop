import type { Metadata } from "next";
import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/money";
import { ProductArt } from "@/components/product-art";

export const metadata: Metadata = { title: "Products", robots: { index: false } };

export default async function AdminProducts() {
  await requireAdmin();
  const list = await db.select().from(schema.products).orderBy(asc(schema.products.category), asc(schema.products.name));
  return (
    <div className="panel overflow-x-auto p-5">
      <h1 className="mb-4 text-2xl">Products <span className="text-mute">({list.length})</span></h1>
      <table className="table">
        <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id}>
              <td className="w-12"><ProductArt className="h-10 w-10" shape={p.shape} glaze={p.glazes[0]} slug={p.slug} uid={`adm-${p.id}`} /></td>
              <td className="font-semibold">{p.name}</td>
              <td>{p.category}</td>
              <td>{money(p.priceCents)}</td>
              <td className={p.stock <= 3 ? "text-[color:var(--bad)]" : ""}>{p.stock}</td>
              <td><span className={`status ${p.active ? "paid" : "cancelled"}`}>{p.active ? "On sale" : "Hidden"}</span></td>
              <td className="text-right"><Link className="btn ghost sm" href={`/admin/products/${p.id}`}>Edit</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
