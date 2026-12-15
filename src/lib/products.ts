import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

export type CatalogProduct = Awaited<ReturnType<typeof getActiveProducts>>[number];

/** All products on sale. Cached and tagged so admin edits can refresh it. */
export async function getActiveProducts() {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  return db
    .select()
    .from(schema.products)
    .where(eq(schema.products.active, true))
    .orderBy(asc(schema.products.featuredRank), asc(schema.products.id));
}

export async function getProductBySlug(slug: string) {
  "use cache";
  cacheTag("products", `product:${slug}`);
  cacheLife("hours");
  const [p] = await db.select().from(schema.products).where(eq(schema.products.slug, slug)).limit(1);
  return p && p.active ? p : null;
}

export { filterProducts } from "./products-filter";
