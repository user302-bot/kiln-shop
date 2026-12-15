import { money } from "@/lib/money";

export function SummaryLines({ subtotalCents, discountCents, shippingCents, totalCents, promo }: {
  subtotalCents: number; discountCents: number; shippingCents: number; totalCents: number; promo: string | null;
}) {
  return (
    <div className="grid gap-2 text-[15px]">
      <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotalCents)}</span></div>
      {discountCents > 0 && <div className="flex justify-between text-[color:var(--ok)]"><span>Discount {promo && `(${promo})`}</span><span>−{money(discountCents)}</span></div>}
      <div className="flex justify-between"><span>Shipping</span><span>{shippingCents === 0 ? "Free" : money(shippingCents)}</span></div>
      <div className="mt-1 flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{money(totalCents)}</span></div>
    </div>
  );
}
