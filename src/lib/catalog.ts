export const GLAZES = {
  clay: { name: "Terracotta", hex: "#c8643b" },
  sage: { name: "Sage", hex: "#8aa684" },
  sky: { name: "Lake blue", hex: "#5c8fb3" },
  cream: { name: "Oat", hex: "#d9c3a3" },
  plum: { name: "Fig", hex: "#7d4a63" },
  ink: { name: "Charcoal", hex: "#4a4540" },
  butter: { name: "Butter", hex: "#e6c26a" },
} as const;

export type GlazeKey = keyof typeof GLAZES;
export const isGlaze = (v: string): v is GlazeKey => v in GLAZES;

export const SHAPES = ["mug", "bowl", "vase", "plate", "planter"] as const;
export type Shape = (typeof SHAPES)[number];

export const CATEGORIES = ["Mugs", "Bowls", "Vases", "Plates", "Planters"] as const;
export type Category = (typeof CATEGORIES)[number];

export const SORTS = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest",
} as const;
export type SortKey = keyof typeof SORTS;
export const isSort = (v: string): v is SortKey => v in SORTS;
