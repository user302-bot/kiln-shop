import type { GlazeKey, Shape, Category } from "@/lib/catalog";

export type SeedProduct = {
  slug: string;
  name: string;
  category: Category;
  shape: Shape;
  priceCents: number;
  glazes: GlazeKey[];
  badge: "new" | "best" | null;
  featuredRank: number;
  description: string;
  specs: string[];
};

export const SEED_PRODUCTS: SeedProduct[] = [
  { slug: "morning-mug", name: "Morning mug", category: "Mugs", shape: "mug", priceCents: 2800, glazes: ["clay", "sage", "sky"], badge: "best", featuredRank: 2, description: "Our best seller. A wide, steady mug with a thumb-friendly handle.", specs: ["350 ml", "9 × 8 cm", "Stoneware"] },
  { slug: "espresso-cup", name: "Espresso cup", category: "Mugs", shape: "mug", priceCents: 1800, glazes: ["ink", "cream"], badge: null, featuredRank: 6, description: "Small and thick-walled, so your espresso stays hot a little longer.", specs: ["90 ml", "6 × 6 cm", "Stoneware"] },
  { slug: "big-cocoa-mug", name: "Big cocoa mug", category: "Mugs", shape: "mug", priceCents: 3400, glazes: ["plum", "butter"], badge: "new", featuredRank: 1, description: "A generous mug for slow weekend mornings and long winter evenings.", specs: ["500 ml", "11 × 10 cm", "Stoneware"] },
  { slug: "noodle-bowl", name: "Noodle bowl", category: "Bowls", shape: "bowl", priceCents: 3800, glazes: ["sky", "clay", "ink"], badge: "best", featuredRank: 3, description: "Deep enough for ramen, wide enough for salad. The one we use every day.", specs: ["900 ml", "18 × 8 cm", "Stoneware"] },
  { slug: "breakfast-bowl", name: "Breakfast bowl", category: "Bowls", shape: "bowl", priceCents: 2600, glazes: ["cream", "sage"], badge: null, featuredRank: 7, description: "Made for granola, porridge and yoghurt with fruit.", specs: ["500 ml", "14 × 6 cm", "Stoneware"] },
  { slug: "serving-bowl", name: "Serving bowl", category: "Bowls", shape: "bowl", priceCents: 6400, glazes: ["butter", "plum"], badge: "new", featuredRank: 2, description: "A centrepiece for the table. Pasta for six fits with room to toss.", specs: ["2.4 l", "28 × 10 cm", "Stoneware"] },
  { slug: "bud-vase", name: "Bud vase", category: "Vases", shape: "vase", priceCents: 3200, glazes: ["sage", "sky", "cream"], badge: null, featuredRank: 5, description: "For one stem or a few dried grasses on a windowsill.", specs: ["Holds water", "9 × 14 cm", "Stoneware"] },
  { slug: "tall-vase", name: "Tall vase", category: "Vases", shape: "vase", priceCents: 7200, glazes: ["clay", "ink"], badge: "best", featuredRank: 4, description: "Heavy and stable, for branches and big seasonal bunches.", specs: ["Holds water", "16 × 30 cm", "Stoneware"] },
  { slug: "dinner-plate", name: "Dinner plate", category: "Plates", shape: "plate", priceCents: 3600, glazes: ["cream", "sky", "sage"], badge: null, featuredRank: 6, description: "A raised rim that keeps sauces in place. Stacks neatly.", specs: ["27 cm", "Rim 2 cm", "Stoneware"] },
  { slug: "side-plate", name: "Side plate", category: "Plates", shape: "plate", priceCents: 2200, glazes: ["butter", "clay"], badge: "new", featuredRank: 1, description: "For toast, cake or a little pile of olives.", specs: ["20 cm", "Rim 1.5 cm", "Stoneware"] },
  { slug: "herb-planter", name: "Herb planter", category: "Planters", shape: "planter", priceCents: 3000, glazes: ["clay", "cream"], badge: null, featuredRank: 8, description: "With a drainage hole and saucer, sized for a kitchen-window herb.", specs: ["Ø 12 cm", "Drainage hole", "Terracotta"] },
  { slug: "floor-planter", name: "Floor planter", category: "Planters", shape: "planter", priceCents: 8400, glazes: ["ink", "sage"], badge: null, featuredRank: 9, description: "A big, calm pot for a fig or monstera that has outgrown its home.", specs: ["Ø 30 cm", "Drainage hole", "Stoneware"] },
];
