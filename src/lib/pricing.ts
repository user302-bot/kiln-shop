export const FREE_SHIPPING_FROM = 8000;
export const SHIPPING = {
  standard: { label: "Standard, 3 to 5 days", cents: 600 },
  express: { label: "Express, 1 to 2 days", cents: 1400 },
} as const;
export type ShippingMethod = keyof typeof SHIPPING;

export const PROMOS: Record<string, { percent: number; label: string }> = {
  KILN10: { percent: 10, label: "10% off your order" },
};

export const normalizePromo = (code: string | null | undefined) => {
  const c = (code ?? "").trim().toUpperCase();
  return c in PROMOS ? c : null;
};

export type Line = { unitCents: number; qty: number };

export function quote(lines: Line[], opts: { promo?: string | null; shipping?: ShippingMethod } = {}) {
  const subtotalCents = lines.reduce((s, l) => s + l.unitCents * l.qty, 0);
  const promo = normalizePromo(opts.promo);
  const discountCents = promo ? Math.round((subtotalCents * PROMOS[promo].percent) / 100) : 0;
  const afterDiscount = subtotalCents - discountCents;
  const method = opts.shipping ?? "standard";
  const freeStandard = afterDiscount >= FREE_SHIPPING_FROM;
  const shippingCents =
    subtotalCents === 0 ? 0 : method === "standard" && freeStandard ? 0 : SHIPPING[method].cents;
  return {
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents: afterDiscount + shippingCents,
    promo,
    freeShippingLeftCents: Math.max(0, FREE_SHIPPING_FROM - afterDiscount),
  };
}
