"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { addToCart, type CartActionState } from "@/app/actions/cart";
import { GLAZES, isGlaze } from "@/lib/catalog";
import { ProductArt, tint } from "./product-art";

type Props = { id: number; slug: string; shape: string; glazes: string[]; stock: number; children: ReactNode };

export function ProductBuy({ id, slug, shape, glazes, stock, children }: Props) {
  const [glaze, setGlaze] = useState(glazes[0] ?? "clay");
  const [qty, setQty] = useState(1);
  const [state, action, pending] = useActionState<CartActionState, FormData>(addToCart, null);
  const max = Math.max(0, Math.min(10, stock));

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid min-h-[340px] place-items-center rounded-[28px] transition-colors duration-300" style={{ background: tint(glaze) }}>
        <ProductArt className="w-[78%]" shape={shape} glaze={glaze} slug={slug} uid={`pdp-${slug}`} />
      </div>

      <div className="flex flex-col gap-5">
        {children}

        <form action={action} className="flex flex-col gap-5">
          <input type="hidden" name="productId" value={id} />
          <input type="hidden" name="glaze" value={glaze} />
          <input type="hidden" name="qty" value={qty} />

          <fieldset>
            <legend className="label">Glaze: <span className="font-normal text-mute">{isGlaze(glaze) ? GLAZES[glaze].name : glaze}</span></legend>
            <div className="mt-1 flex gap-2.5" role="radiogroup" aria-label="Glaze">
              {glazes.map((g) => (
                <button
                  key={g} type="button" role="radio" aria-checked={g === glaze} className="swatch"
                  aria-label={isGlaze(g) ? GLAZES[g].name : g} title={isGlaze(g) ? GLAZES[g].name : g}
                  style={{ background: isGlaze(g) ? GLAZES[g].hex : "#999" }}
                  onClick={() => setGlaze(g)}
                />
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <div className="qty" aria-label="Quantity">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="One fewer">−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(max || 1, q + 1))} aria-label="One more">+</button>
            </div>
            <button className="btn flex-1" disabled={pending || stock === 0}>
              {stock === 0 ? "Sold out" : pending ? "Adding…" : "Add to bag"}
            </button>
          </div>
          {stock > 0 && stock <= 3 && <p className="text-sm text-[color:var(--bad)]">Only {stock} left in the studio.</p>}
          {state?.ok === false && <p className="err" role="alert">{state.message}</p>}
        </form>

        {state?.ok && (
          <div className="toast" role="status" key={state.at}>
            {state.message} · <Link className="underline" href="/cart">View bag</Link>
          </div>
        )}
      </div>
    </div>
  );
}
