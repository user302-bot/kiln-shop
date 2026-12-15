import type { Product } from "@/db/schema";
import type { SortKey } from "./catalog";

export function filterProducts(
  list: Product[],
  f: { category?: string; glaze?: string; q?: string; sort?: SortKey },
) {
  const q = f.q?.trim().toLowerCase();
  const out = list.filter(
    (p) =>
      (!f.category || p.category === f.category) &&
      (!f.glaze || p.glazes.includes(f.glaze)) &&
      (!q || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)),
  );
  switch (f.sort) {
    case "price-asc": return out.sort((a, b) => a.priceCents - b.priceCents);
    case "price-desc": return out.sort((a, b) => b.priceCents - a.priceCents);
    case "newest": return out.sort((a, b) => Number(b.badge === "new") - Number(a.badge === "new") || b.id - a.id);
    default: return out;
  }
}
