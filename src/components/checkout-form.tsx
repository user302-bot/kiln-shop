"use client";

import { useActionState, useState } from "react";
import { placeOrder, type CheckoutState } from "@/app/actions/checkout";
import { quote, SHIPPING, type ShippingMethod, type Line } from "@/lib/pricing";
import { money } from "@/lib/money";
import { SummaryLines } from "./cart-summary";

const COUNTRIES = ["Ukraine", "Poland", "Germany", "United Kingdom", "United States", "Canada", "France", "Netherlands"];

type Props = { lines: Line[]; promo: string | null; stripe: boolean };

export function CheckoutForm({ lines, promo, stripe }: Props) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, null);
  const [shipping, setShipping] = useState<ShippingMethod>((state?.values?.shipping as ShippingMethod) ?? "standard");
  const totals = quote(lines, { promo, shipping });
  const v = state?.values ?? {};
  const err = state?.errors ?? {};

  // className styles the wrapper (grid span); the input always keeps the "field" look.
  const field = (name: string, label: string, { className, ...props }: React.ComponentProps<"input"> = {}) => (
    <div className={className}>
      <label className="label" htmlFor={name}>{label}</label>
      <input {...props} id={name} name={name} className="field" defaultValue={v[name]} aria-invalid={Boolean(err[name])} aria-describedby={err[name] ? `${name}-err` : undefined} />
      {err[name] && <p id={`${name}-err`} className="err mt-1">{err[name]}</p>}
    </div>
  );

  return (
    <form action={action} noValidate className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
      <div className="panel grid gap-5 p-6">
        <h2 className="text-2xl">Delivery</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {field("email", "Email", { type: "email", autoComplete: "email", className: "sm:col-span-2" })}
          {field("fullName", "Full name", { autoComplete: "name", className: "sm:col-span-2" })}
          {field("address", "Address", { autoComplete: "street-address", className: "sm:col-span-2" })}
          {field("city", "City", { autoComplete: "address-level2" })}
          {field("postcode", "Postcode", { autoComplete: "postal-code" })}
          <div className="sm:col-span-2">
            <label className="label" htmlFor="country">Country</label>
            <select id="country" name="country" className="field" defaultValue={v.country ?? "Ukraine"}>
              {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <h2 className="text-2xl">Shipping</h2>
        <div className="grid gap-2.5">
          {(Object.keys(SHIPPING) as ShippingMethod[]).map((k) => {
            const cost = quote(lines, { promo, shipping: k }).shippingCents;
            return (
              <label key={k} className="opt">
                <input type="radio" name="shipping" value={k} checked={shipping === k} onChange={() => setShipping(k)} />
                <span className="flex-1">{SHIPPING[k].label}</span>
                <b>{cost === 0 ? "Free" : money(cost)}</b>
              </label>
            );
          })}
        </div>

        <div className="rounded-2xl border border-dashed border-clay p-4 text-sm text-mute" style={{ background: "color-mix(in srgb, var(--clay) 6%, transparent)" }}>
          {stripe
            ? <>You&apos;ll pay on Stripe&apos;s secure page. This shop runs in <b>Stripe test mode</b>: use card 4242 4242 4242 4242, any future date and any CVC.</>
            : <>This is a <b>demo checkout</b>: no card is needed and nothing is charged. Add Stripe test keys to enable real test payments.</>}
        </div>
      </div>

      <aside className="panel grid gap-4 p-5 lg:sticky lg:top-24">
        <h2 className="text-2xl">Summary</h2>
        <SummaryLines {...totals} promo={totals.promo} />
        {state?.message && <p className="err" role="alert">{state.message}</p>}
        <button className="btn" disabled={pending}>
          {pending ? "Placing your order…" : stripe ? `Pay ${money(totals.totalCents)}` : `Place order · ${money(totals.totalCents)}`}
        </button>
      </aside>
    </form>
  );
}
