import { sql } from "drizzle-orm";
import { integer, sqliteTable, text, index, primaryKey } from "drizzle-orm/sqlite-core";

export const products = sqliteTable(
  "products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    category: text("category").notNull(),
    shape: text("shape").notNull(),
    priceCents: integer("price_cents").notNull(),
    description: text("description").notNull(),
    specs: text("specs", { mode: "json" }).$type<string[]>().notNull(),
    glazes: text("glazes", { mode: "json" }).$type<string[]>().notNull(),
    badge: text("badge"),
    stock: integer("stock").notNull().default(20),
    featuredRank: integer("featured_rank").notNull().default(99),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  },
  (t) => [index("products_category_idx").on(t.category)],
);

export const carts = sqliteTable("carts", {
  id: text("id").primaryKey(),
  promoCode: text("promo_code"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
});

export const cartItems = sqliteTable(
  "cart_items",
  {
    cartId: text("cart_id").notNull().references(() => carts.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    glaze: text("glaze").notNull(),
    qty: integer("qty").notNull(),
  },
  (t) => [primaryKey({ columns: [t.cartId, t.productId, t.glaze] })],
);

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    fullName: text("full_name").notNull(),
    address: text("address").notNull(),
    city: text("city").notNull(),
    postcode: text("postcode").notNull(),
    country: text("country").notNull(),
    shippingMethod: text("shipping_method").notNull(),
    subtotalCents: integer("subtotal_cents").notNull(),
    discountCents: integer("discount_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull(),
    totalCents: integer("total_cents").notNull(),
    promoCode: text("promo_code"),
    status: text("status", { enum: ["pending", "paid", "shipped", "cancelled"] }).notNull().default("pending"),
    paymentMode: text("payment_mode", { enum: ["stripe", "demo"] }).notNull(),
    stripeSessionId: text("stripe_session_id"),
    cartId: text("cart_id"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  },
  (t) => [index("orders_created_idx").on(t.createdAt)],
);

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull(),
  name: text("name").notNull(),
  glaze: text("glaze").notNull(),
  qty: integer("qty").notNull(),
  unitCents: integer("unit_cents").notNull(),
});

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
