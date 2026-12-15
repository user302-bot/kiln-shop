import Link from "next/link";
import { GLAZES, isGlaze } from "@/lib/catalog";
import { money } from "@/lib/money";
import type { CatalogProduct } from "@/lib/products";
import { ProductArt, tint } from "./product-art";

export function ProductCard({ p, index = 0 }: { p: CatalogProduct; index?: number }) {
  const glaze = p.glazes[0] ?? "clay";
  return (
    <article className="pc" style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
      <Link href={`/product/${p.slug}`} className="pic" style={{ background: tint(glaze) }} aria-label={p.name}>
        <ProductArt shape={p.shape} glaze={glaze} slug={p.slug} uid={`card-${p.slug}`} />
        {p.badge && <span className={`tag ${p.badge}`}>{p.badge === "new" ? "New" : "Best seller"}</span>}
        {p.stock === 0 ? <span className="tag low">Sold out</span> : p.stock <= 3 ? <span className="tag low">Only {p.stock} left</span> : null}
      </Link>
      <div className="flex flex-1 flex-col gap-2.5 px-[18px] pt-4 pb-[18px]">
        <div className="flex items-baseline justify-between gap-2.5">
          <h3 className="text-[19px]"><Link href={`/product/${p.slug}`}>{p.name}</Link></h3>
          <span className="font-semibold">{money(p.priceCents)}</span>
        </div>
        <small className="text-mute">{p.category} · {p.glazes.length} glazes</small>
        <div className="mt-auto flex gap-2" aria-label="Glazes">
          {p.glazes.map((g) => (
            <span key={g} className="dot" title={isGlaze(g) ? GLAZES[g].name : g} style={{ background: isGlaze(g) ? GLAZES[g].hex : "#999" }} />
          ))}
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ n = 8 }: { n?: number }) {
  return (
    <div className="grid-products" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <div key={i} className="skeleton aspect-[3/4]" />)}
    </div>
  );
}
