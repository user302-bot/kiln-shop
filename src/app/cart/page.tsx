import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCart } from "@/lib/cart";
import { updateLine } from "@/app/actions/cart";
import { GLAZES, isGlaze } from "@/lib/catalog";
import { money } from "@/lib/money";
import { FREE_SHIPPING_FROM } from "@/lib/pricing";
import { ProductArt, tint } from "@/components/product-art";
import { PromoForm } from "@/components/promo-form";
import { SummaryLines } from "@/components/cart-summary";

export const metadata: Metadata = { title: "Your bag" };

function QtyButton({ productId, glaze, qty, label, children }: { productId: number; glaze: string; qty: number; label: string; children: React.ReactNode }) {
  return (
    <form action={updateLine}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="glaze" value={glaze} />
      <input type="hidden" name="qty" value={qty} />
      <button aria-label={label}>{children}</button>
    </form>
  );
}

async function Bag() {
  const cart = await getCart();
  if (cart.lines.length === 0) {
    return (
      <div className="soft grid justify-items-center gap-4 p-14 text-center">
        <ProductArt className="w-28" shape="bowl" glaze="cream" slug="empty" uid="empty-bag" />
        <p className="text-mute">Your bag is empty for now.</p>
        <Link className="btn" href="/shop">Find something lovely</Link>
      </div>
    );
  }
  const progress = Math.min(100, ((FREE_SHIPPING_FROM - cart.freeShippingLeftCents) / FREE_SHIPPING_FROM) * 100);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <ul className="panel divide-y divide-[color:var(--line)] px-5">
        {cart.lines.map((l) => (
          <li key={`${l.productId}-${l.glaze}`} className="grid grid-cols-[76px_1fr_auto] items-center gap-4 py-4">
            <Link href={`/product/${l.slug}`} className="grid h-[76px] w-[76px] place-items-center rounded-2xl" style={{ background: tint(l.glaze) }}>
              <ProductArt className="w-[80%]" shape={l.shape} glaze={l.glaze} slug={l.slug} uid={`bag-${l.slug}-${l.glaze}`} />
            </Link>
            <div>
              <h3 className="text-base"><Link href={`/product/${l.slug}`}>{l.name}</Link></h3>
              <small className="text-mute">{isGlaze(l.glaze) ? GLAZES[l.glaze].name : l.glaze} · {money(l.unitCents)}</small>
              <div className="mt-2 flex items-center gap-3">
                <div className="qty">
                  <QtyButton productId={l.productId} glaze={l.glaze} qty={l.qty - 1} label="One fewer">−</QtyButton>
                  <span>{l.qty}</span>
                  <QtyButton productId={l.productId} glaze={l.glaze} qty={l.qty + 1} label="One more">+</QtyButton>
                </div>
                <QtyButton productId={l.productId} glaze={l.glaze} qty={0} label={`Remove ${l.name}`}>
                  <span className="text-[13px] text-mute underline">Remove</span>
                </QtyButton>
              </div>
              {l.qty >= l.stock && <small className="text-[color:var(--bad)]">That&apos;s all we have</small>}
            </div>
            <b>{money(l.unitCents * l.qty)}</b>
          </li>
        ))}
      </ul>

      <aside className="panel grid gap-4 p-5 lg:sticky lg:top-24">
        <div className="text-sm">
          {cart.freeShippingLeftCents > 0
            ? <>Add <b>{money(cart.freeShippingLeftCents)}</b> more for free shipping</>
            : <b className="text-[color:var(--ok)]">You&apos;ve got free shipping</b>}
          <div className="meter mt-2"><i style={{ width: `${progress}%` }} /></div>
        </div>
        <PromoForm current={cart.promo} />
        <SummaryLines {...cart} />
        <Link className="btn" href="/checkout">Checkout →</Link>
        <p className="text-center text-[13px] text-mute">Taxes included. Standard shipping shown, express at checkout.</p>
      </aside>
    </div>
  );
}

export default function CartPage() {
  return (
    <section className="wrap pt-12">
      <h1 className="mb-6 text-[clamp(34px,5vw,54px)]">Your bag</h1>
      <Suspense fallback={<div className="skeleton h-72" />}>
        <Bag />
      </Suspense>
    </section>
  );
}
