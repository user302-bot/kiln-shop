"use client";

import { useActionState } from "react";
import { updateProduct, type FormState } from "@/app/actions/admin";
import type { Product } from "@/db/schema";

export function EditProductForm({ p }: { p: Product }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProduct, null);
  const e = state?.errors ?? {};
  const err = (k: string) => e[k] && <p className="err mt-1">{e[k]}</p>;
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="id" value={p.id} />
      <div>
        <label className="label" htmlFor="name">Name</label>
        <input id="name" name="name" className="field" defaultValue={p.name} aria-invalid={!!e.name} />
        {err("name")}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="price">Price, $</label>
          <input id="price" name="price" type="number" step="0.01" min="1" className="field" defaultValue={(p.priceCents / 100).toFixed(2)} aria-invalid={!!e.priceCents} />
          {err("priceCents")}
        </div>
        <div>
          <label className="label" htmlFor="stock">In stock</label>
          <input id="stock" name="stock" type="number" min="0" className="field" defaultValue={p.stock} aria-invalid={!!e.stock} />
          {err("stock")}
        </div>
        <div>
          <label className="label" htmlFor="badge">Badge</label>
          <select id="badge" name="badge" className="field" defaultValue={p.badge ?? ""}>
            <option value="">None</option><option value="new">New</option><option value="best">Best seller</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={3} className="field" defaultValue={p.description} aria-invalid={!!e.description} />
        {err("description")}
      </div>
      <label className="flex items-center gap-2.5"><input type="checkbox" name="active" defaultChecked={p.active} className="accent-[var(--clay)]" /> Show in the shop</label>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save changes"}</button>
        {state?.message && <p className={state.ok ? "text-[color:var(--ok)]" : "err"} role="status">{state.message}</p>}
      </div>
    </form>
  );
}
