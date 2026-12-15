import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CATEGORIES, GLAZES, SORTS, isGlaze, isSort } from "@/lib/catalog";
import { filterProducts, getActiveProducts } from "@/lib/products";
import { ProductCard, ProductGridSkeleton } from "@/components/product-card";
import { AutoSelect } from "@/components/auto-select";

export const metadata: Metadata = { title: "Shop" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function href(base: Record<string, string>, patch: Record<string, string>) {
  const q = new URLSearchParams({ ...base, ...patch });
  for (const [k, v] of [...q.entries()]) if (!v) q.delete(k);
  const s = q.toString();
  return s ? `/shop?${s}` : "/shop";
}

async function Results({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const category = (CATEGORIES as readonly string[]).includes(one(sp.category)) ? one(sp.category) : "";
  const glaze = isGlaze(one(sp.glaze)) ? one(sp.glaze) : "";
  const sortRaw = one(sp.sort);
  const sort = isSort(sortRaw) ? sortRaw : "featured";
  const q = one(sp.q).slice(0, 60);
  const base = { category, glaze, sort: sort === "featured" ? "" : sort, q };

  const all = await getActiveProducts();
  const list = filterProducts(all, { category, glaze, q, sort });

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2.5" role="navigation" aria-label="Collections">
        <Link className="chip" aria-current={!category} href={href(base, { category: "" })}>All</Link>
        {CATEGORIES.map((c) => (
          <Link key={c} className="chip" aria-current={category === c} href={href(base, { category: c })}>{c}</Link>
        ))}
      </div>

      <form action="/shop" className="mb-6 flex flex-wrap items-center gap-2.5">
        {category && <input type="hidden" name="category" value={category} />}
        <input className="pill-field min-w-[180px] flex-1 sm:flex-none" type="search" name="q" defaultValue={q} placeholder="Search mugs, vases…" aria-label="Search" />
        <AutoSelect className="pill-field" name="glaze" defaultValue={glaze} aria-label="Glaze">
          <option value="">Any glaze</option>
          {Object.entries(GLAZES).map(([k, g]) => <option key={k} value={k}>{g.name}</option>)}
        </AutoSelect>
        <AutoSelect className="pill-field sm:ml-auto" name="sort" defaultValue={sort} aria-label="Sort">
          {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </AutoSelect>
        <noscript><button className="btn sm">Apply</button></noscript>
      </form>

      <p className="mb-4 text-sm text-mute" aria-live="polite">
        {list.length} {list.length === 1 ? "piece" : "pieces"}
        {(category || glaze || q) && <> · <Link className="underline" href="/shop">Clear filters</Link></>}
      </p>

      {list.length ? (
        <div className="grid-products">{list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
      ) : (
        <div className="soft p-12 text-center text-mute">Nothing matches yet. Try another glaze or clear the search.</div>
      )}
    </>
  );
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <section className="wrap pt-12">
      <div className="mb-6">
        <h1 className="text-[clamp(34px,5vw,54px)]">The shop</h1>
        <p className="text-mute">Filter by shape or glaze. Everything ships from our studio within two days.</p>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
