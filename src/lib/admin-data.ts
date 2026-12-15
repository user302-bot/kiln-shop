import "server-only";
import { desc, inArray, sql, asc } from "drizzle-orm";
import { db, schema } from "@/db";

const COUNTED = ["paid", "shipped"] as const;

export async function getDashboard(days = 14) {
  const since = Math.floor(Date.now() / 1000) - days * 86400;
  const [totals] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${schema.orders.totalCents}), 0)`,
      orders: sql<number>`count(*)`,
    })
    .from(schema.orders)
    .where(inArray(schema.orders.status, [...COUNTED]));

  const [items] = await db
    .select({ sold: sql<number>`coalesce(sum(${schema.orderItems.qty}), 0)` })
    .from(schema.orderItems)
    .innerJoin(schema.orders, sql`${schema.orders.id} = ${schema.orderItems.orderId}`)
    .where(inArray(schema.orders.status, [...COUNTED]));

  const daily = await db
    .select({
      day: sql<string>`date(${schema.orders.createdAt}, 'unixepoch')`,
      revenue: sql<number>`sum(${schema.orders.totalCents})`,
    })
    .from(schema.orders)
    .where(sql`${schema.orders.createdAt} >= ${since} and ${schema.orders.status} in ('paid','shipped')`)
    .groupBy(sql`1`)
    .orderBy(sql`1`);

  const byDay = new Map(daily.map((d) => [d.day, d.revenue]));
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 86400_000).toISOString().slice(0, 10);
    return { day: d, revenue: byDay.get(d) ?? 0 };
  });

  const top = await db
    .select({ name: schema.orderItems.name, qty: sql<number>`sum(${schema.orderItems.qty})` })
    .from(schema.orderItems)
    .innerJoin(schema.orders, sql`${schema.orders.id} = ${schema.orderItems.orderId}`)
    .where(inArray(schema.orders.status, [...COUNTED]))
    .groupBy(schema.orderItems.name)
    .orderBy(desc(sql`2`))
    .limit(5);

  const lowStock = await db
    .select({ id: schema.products.id, name: schema.products.name, stock: schema.products.stock })
    .from(schema.products)
    .where(sql`${schema.products.stock} <= 5 and ${schema.products.active} = 1`)
    .orderBy(asc(schema.products.stock));

  const recent = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(6);

  return {
    revenue: totals.revenue, orders: totals.orders, sold: items.sold,
    avg: totals.orders ? Math.round(totals.revenue / totals.orders) : 0,
    series, top, lowStock, recent,
  };
}
