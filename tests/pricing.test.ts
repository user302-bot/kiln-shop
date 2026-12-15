import { describe, expect, it } from "vitest";
import { quote, normalizePromo, FREE_SHIPPING_FROM } from "../src/lib/pricing";
import { checkoutSchema, productEditSchema } from "../src/lib/validation";
import { filterProducts } from "../src/lib/products-filter";

describe("quote", () => {
  it("is zero for an empty bag", () => {
    expect(quote([])).toMatchObject({ subtotalCents: 0, shippingCents: 0, totalCents: 0 });
  });
  it("charges standard shipping under the free threshold", () => {
    const q = quote([{ unitCents: 2800, qty: 1 }]);
    expect(q).toMatchObject({ subtotalCents: 2800, shippingCents: 600, totalCents: 3400, freeShippingLeftCents: 5200 });
  });
  it("ships free from $80", () => {
    const q = quote([{ unitCents: 4000, qty: 2 }]);
    expect(q.shippingCents).toBe(0);
    expect(q.totalCents).toBe(FREE_SHIPPING_FROM);
  });
  it("still charges for express above the threshold", () => {
    expect(quote([{ unitCents: 9000, qty: 1 }], { shipping: "express" }).shippingCents).toBe(1400);
  });
  it("applies KILN10 before checking free shipping", () => {
    const q = quote([{ unitCents: 8400, qty: 1 }], { promo: "kiln10" });
    expect(q.discountCents).toBe(840);
    expect(q.shippingCents).toBe(600);
    expect(q.totalCents).toBe(8400 - 840 + 600);
  });
  it("ignores unknown codes", () => {
    expect(normalizePromo("FREE100")).toBeNull();
    expect(quote([{ unitCents: 1000, qty: 1 }], { promo: "FREE100" }).discountCents).toBe(0);
  });
});

describe("checkoutSchema", () => {
  const ok = { email: "a@b.co", fullName: "Ana Rossi", address: "1 Main St", city: "Lviv", postcode: "79000", country: "Ukraine", shipping: "standard" };
  it("accepts a valid form", () => expect(checkoutSchema.safeParse(ok).success).toBe(true));
  it("rejects a bad email and unknown shipping", () => {
    const r = checkoutSchema.safeParse({ ...ok, email: "nope", shipping: "drone" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(["email", "shipping"]);
  });
});

describe("productEditSchema", () => {
  it("rejects negative stock and tiny prices", () => {
    const r = productEditSchema.safeParse({ name: "Mug", priceCents: 50, stock: -1, description: "A lovely mug for tea.", badge: "", active: true });
    expect(r.success).toBe(false);
  });
});

describe("filterProducts", () => {
  const base = { id: 1, slug: "a", name: "Morning mug", category: "Mugs", shape: "mug", priceCents: 2800, description: "wide mug", specs: [], glazes: ["clay"], badge: null, stock: 5, featuredRank: 2, active: true, createdAt: new Date() };
  const list = [base, { ...base, id: 2, name: "Tall vase", category: "Vases", priceCents: 7200, glazes: ["ink"], badge: "new" }];
  it("filters by category, glaze and search", () => {
    expect(filterProducts(list, { category: "Vases" }).map((p) => p.id)).toEqual([2]);
    expect(filterProducts(list, { glaze: "clay" }).map((p) => p.id)).toEqual([1]);
    expect(filterProducts(list, { q: "VASE" }).map((p) => p.id)).toEqual([2]);
  });
  it("sorts by price", () => {
    expect(filterProducts([...list], { sort: "price-desc" }).map((p) => p.id)).toEqual([2, 1]);
  });
});
