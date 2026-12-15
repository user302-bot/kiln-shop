import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCart } from "@/lib/cart";
import { stripeEnabled } from "@/lib/stripe";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "Checkout" };

async function Checkout({ searchParams }: { searchParams: PageProps<"/checkout">["searchParams"] }) {
  const [cart, sp] = await Promise.all([getCart(), searchParams]);
  if (cart.lines.length === 0) {
    return (
      <div className="soft grid justify-items-center gap-4 p-14 text-center">
        <p className="text-mute">There&apos;s nothing to check out yet.</p>
        <Link className="btn" href="/shop">Go to the shop</Link>
      </div>
    );
  }
  return (
    <>
      {sp.cancelled && <p className="soft mb-5 p-4 text-sm">Payment was cancelled, nothing was charged. Your bag is still here.</p>}
      <CheckoutForm lines={cart.lines.map((l) => ({ unitCents: l.unitCents, qty: l.qty }))} promo={cart.promo} stripe={stripeEnabled()} />
    </>
  );
}

export default function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  return (
    <section className="wrap pt-12">
      <h1 className="mb-6 text-[clamp(34px,5vw,54px)]">Checkout</h1>
      <Suspense fallback={<div className="skeleton h-96" />}>
        <Checkout searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
