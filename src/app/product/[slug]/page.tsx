import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getActiveProducts, getProductBySlug } from "@/lib/products";
import { money } from "@/lib/money";
import { ProductBuy } from "@/components/product-buy";
import { ProductCard } from "@/components/product-card";

export async function generateStaticParams() {
  const products = await getActiveProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: p.description } : { title: "Not found" };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const related = (await getActiveProducts()).filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);

  return (
    <section className="wrap pt-10">
      <nav className="mb-6 text-sm text-mute" aria-label="Breadcrumb">
        <Link href="/shop">Shop</Link> / <Link href={`/shop?category=${p.category}`}>{p.category}</Link> / <span className="text-ink">{p.name}</span>
      </nav>

      <ProductBuy id={p.id} slug={p.slug} shape={p.shape} glazes={p.glazes} stock={p.stock}>
        <div>
          {p.badge && <span className="kick mb-3">{p.badge === "new" ? "New this season" : "Best seller"}</span>}
          <h1 className="text-[clamp(32px,4.5vw,48px)]">{p.name}</h1>
          <p className="mt-2 text-2xl font-semibold">{money(p.priceCents)}</p>
        </div>
        <p className="text-mute">{p.description}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-mute">Size</dt><dd>{p.specs.slice(0, 2).join(" · ")}</dd>
          <dt className="text-mute">Material</dt><dd>{p.specs[2]}</dd>
          <dt className="text-mute">Care</dt><dd>Dishwasher and microwave safe</dd>
        </dl>
      </ProductBuy>

      {related.length > 0 && (
        <div className="pt-16">
          <h2 className="mb-6 text-[clamp(26px,3.4vw,36px)]">More {p.category.toLowerCase()}</h2>
          <div className="grid-products">{related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}</div>
        </div>
      )}
    </section>
  );
}
