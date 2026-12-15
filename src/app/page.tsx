import Link from "next/link";
import { CATEGORIES, type Shape } from "@/lib/catalog";
import { getActiveProducts } from "@/lib/products";
import { ProductArt } from "@/components/product-art";
import { ProductCard } from "@/components/product-card";

const CAT_SHAPE: Record<string, [Shape, string]> = {
  Mugs: ["mug", "clay"], Bowls: ["bowl", "sky"], Vases: ["vase", "sage"], Plates: ["plate", "butter"], Planters: ["planter", "cream"],
};

export default async function Home() {
  const products = await getActiveProducts();
  const featured = products.filter((p) => p.badge).slice(0, 4);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, products.filter((p) => p.category === c).length]));

  return (
    <>
      <section className="hero">
        <div className="wrap grid items-center gap-8 pt-14 pb-16 md:grid-cols-[1.05fr_1fr]">
          <div>
            <span className="kick">● Spring glazes are in</span>
            <h1 className="mt-5 mb-4 text-[clamp(40px,6vw,72px)]">Everyday pottery, <em>made slowly</em> by hand.</h1>
            <p className="max-w-[30em] text-lg text-mute">Mugs, bowls and vases from our two-person studio. Each piece is thrown, trimmed and glazed by hand, then fired twice.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className="btn" href="/shop">Shop the collection →</Link>
              <Link className="btn ghost" href="/shop?sort=newest">See what&apos;s new</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-mute">
              <div><b className="block text-[15px] text-ink">Free shipping</b>on orders over $80</div>
              <div><b className="block text-[15px] text-ink">Food safe</b>lead-free glazes</div>
              <div><b className="block text-[15px] text-ink">30 days</b>easy returns</div>
            </div>
          </div>
          <div className="stage" aria-hidden="true">
            <div className="disc" />
            <ProductArt className="p p2" shape="vase" glaze="sage" slug="hero-vase" uid="hero-2" />
            <ProductArt className="p p1" shape="bowl" glaze="clay" slug="hero-bowl" uid="hero-1" />
            <ProductArt className="p p3" shape="mug" glaze="sky" slug="hero-mug" uid="hero-3" />
          </div>
        </div>
      </section>

      <section className="wrap pt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(30px,4vw,44px)]">Shop by collection</h2>
          <p className="text-mute">Five shapes, seven glazes, made in small batches.</p>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/shop?category=${c}`} className="soft flex flex-col gap-1.5 p-[18px] transition hover:-translate-y-1">
              <ProductArt className="h-[110px] w-full" shape={CAT_SHAPE[c][0]} glaze={CAT_SHAPE[c][1]} slug={`cat-${c}`} uid={`cat-${c}`} />
              <b className="font-display text-xl">{c}</b>
              <span className="text-sm text-mute">{counts[c]} pieces</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap pt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(30px,4vw,44px)]">New and loved</h2>
          <Link href="/shop" className="font-semibold text-clay">See all {products.length} pieces →</Link>
        </div>
        <div className="grid-products">
          {featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      </section>

      <section className="wrap pt-16">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[32px] bg-clay p-10 text-white">
          <div>
            <h2 className="text-[clamp(26px,3.4vw,36px)]">10% off your first order</h2>
            <p className="mt-2 opacity-90">Use the code <b>KILN10</b> in your bag. It works on everything in the shop.</p>
          </div>
          <Link href="/shop" className="btn" style={{ background: "#2b211c" }}>Start shopping</Link>
        </div>
      </section>
    </>
  );
}
