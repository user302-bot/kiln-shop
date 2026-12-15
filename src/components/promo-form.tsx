"use client";

import { useActionState } from "react";
import { applyPromo, type CartActionState } from "@/app/actions/cart";

export function PromoForm({ current }: { current: string | null }) {
  const [state, action, pending] = useActionState<CartActionState, FormData>(applyPromo, null);
  return (
    <form action={action} className="grid gap-1.5">
      <div className="flex gap-2">
        <input className="pill-field min-w-0 flex-1 uppercase" name="code" defaultValue={current ?? ""} placeholder="Promo code" aria-label="Promo code" />
        <button className="btn ghost sm" disabled={pending}>{current ? "Update" : "Apply"}</button>
      </div>
      <p className={`text-[13px] ${state?.ok === false ? "err" : "text-mute"}`} aria-live="polite">
        {state?.message ?? (current ? `${current} is applied` : "Try KILN10 for 10% off")}
      </p>
    </form>
  );
}
