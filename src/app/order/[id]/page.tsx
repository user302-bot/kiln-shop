import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOrder } from "@/lib/orders";
import { GLAZES, isGlaze } from "@/lib/catalog";
import { money } from "@/lib/money";
import { SHIPPING, type ShippingMethod } from "@/lib/pricing";
import { SummaryLines } from "@/components/cart-summary";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

async function Order({ params }: { params: PageProps<"/order/[id]">["params"] }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();
  const paid = order.status !== "pending" && order.status !== "cancelled";

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div className="grid justify-items-center gap-3 text-center">
        <div className={`grid h-[76px] w-[76px] place-items-center rounded-full ${paid ? "bg-sage" : "bg-soft"}`}>
          <svg viewBox="0 0 24 24" width="36" fill="none" stroke={paid ? "#fff" : "currentColor"} strokeWidth="3"><path d={paid ? "m5 12 5 5 9-10" : "M12 7v5l3 3"} /></svg>
        </div>
        <h1 className="text-[clamp(30px,4.5vw,44px)]">{paid ? `Thank you, ${order.fullName.split(" ")[0]}!` : "Waiting for payment"}</h1>
        <p className="max-w-[32em] text-mute">
          {paid
            ? <>Order <b>{order.id}</b> is confirmed. We&apos;ll wrap your pieces and send tracking to {order.email}.</>
            : <>We haven&apos;t heard from Stripe about order <b>{order.id}</b> yet. Refresh in a moment.</>}
        </p>
        {order.paymentMode === "demo" && <span className="kick">Demo order, nothing was charged</span>}
      </div>

      <div className="panel grid gap-4 p-6">
        <ul className="grid gap-2">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between gap-3">
              <span>{it.qty} × {it.name} <span className="text-mute">· {isGlaze(it.glaze) ? GLAZES[it.glaze].name : it.glaze}</span></span>
              <span>{money(it.unitCents * it.qty)}</span>
            </li>
          ))}
        </ul>
        <SummaryLines {...order} promo={order.promoCode} />
        <p className="text-sm text-mute">
          {SHIPPING[order.shippingMethod as ShippingMethod]?.label ?? order.shippingMethod} to {order.address}, {order.city} {order.postcode}, {order.country}
        </p>
      </div>
      <Link className="btn justify-self-center" href="/shop">Keep browsing</Link>
    </div>
  );
}

export default function OrderPage({ params }: PageProps<"/order/[id]">) {
  return (
    <section className="wrap pt-12">
      <Suspense fallback={<div className="skeleton mx-auto h-96 max-w-2xl" />}>
        <Order params={params} />
      </Suspense>
    </section>
  );
}
