import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { count } from "drizzle-orm";
import { orderItems, orders, products } from "../src/db/schema";
import { SEED_PRODUCTS } from "../src/db/seed-data";
import { databaseAuthToken, databaseUrl } from "../src/db/config";

const db = drizzle(
  createClient({ url: databaseUrl(), authToken: databaseAuthToken() }),
);
const force = process.argv.includes("--force");

const [{ n }] = await db.select({ n: count() }).from(products);
if (n > 0 && !force) {
  console.log(`Products already seeded (${n}). Use --force to reset.`);
} else {
  await db.delete(orders);
  await db.delete(products);
  await db.insert(products).values(SEED_PRODUCTS.map((p) => ({ ...p })));
  console.log(`Seeded ${SEED_PRODUCTS.length} products.`);

  // Sample orders so the admin dashboard has something to show. All names are made up.
  if (!process.env.SKIP_SAMPLE_ORDERS) {
    const rows = await db.select().from(products);
    const names = ["Mira Holt", "Jonas Berg", "Ana Rossi", "Leo Park", "Sofia Lind", "Noah Weiss", "Ivy Chen", "Tom Novak", "Eva Marsh", "Kai Moreno"];
    const cities = [["Lviv", "Ukraine"], ["Kraków", "Poland"], ["Berlin", "Germany"], ["Leeds", "United Kingdom"], ["Utrecht", "Netherlands"]];
    let seed = 42;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];
    const now = Math.floor(Date.now() / 1000);
    for (let i = 0; i < 22; i++) {
      const picks = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => pick(rows));
      const items = picks.map((p) => ({ p, qty: 1 + Math.floor(rnd() * 2), glaze: pick(p.glazes) }));
      const subtotal = items.reduce((s, it) => s + it.p.priceCents * it.qty, 0);
      const shipping = subtotal >= 8000 ? 0 : 600;
      const [city, country] = pick(cities);
      const id = `KC-SAMPLE-${String(i + 1).padStart(2, "0")}`;
      const age = Math.floor(rnd() * 13 * 86400) + 3600;
      const status = i < 3 ? "paid" : rnd() < 0.08 ? "cancelled" : rnd() < 0.7 ? "shipped" : "paid";
      const name = pick(names);
      await db.insert(orders).values({
        id, email: `${name.split(" ")[0].toLowerCase()}@example.com`, fullName: name,
        address: `${10 + i} Sample Street`, city, postcode: "00000", country, shippingMethod: "standard",
        subtotalCents: subtotal, discountCents: 0, shippingCents: shipping, totalCents: subtotal + shipping,
        status, paymentMode: "demo", createdAt: new Date((now - age) * 1000),
      });
      await db.insert(orderItems).values(items.map((it) => ({ orderId: id, productId: it.p.id, name: it.p.name, glaze: it.glaze, qty: it.qty, unitCents: it.p.priceCents })));
    }
    console.log("Added 22 sample orders.");
  }
}
