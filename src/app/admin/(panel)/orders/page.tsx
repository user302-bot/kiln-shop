import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { setOrderStatus } from "@/app/actions/admin";
import { getOrdersWithItems } from "@/lib/orders";
import { money } from "@/lib/money";
import { AutoSelect } from "@/components/auto-select";

export const metadata: Metadata = { title: "Orders", robots: { index: false } };
const STATUSES = ["pending", "paid", "shipped", "cancelled"] as const;

export default async function AdminOrders() {
  await requireAdmin();
  const orders = await db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(100);
  const items = await getOrdersWithItems(orders.map((o) => o.id));
  return (
    <div className="panel overflow-x-auto p-5">
      <h1 className="mb-4 text-2xl">Orders <span className="text-mute">({orders.length})</span></h1>
      {orders.length === 0 ? <p className="text-mute">No orders yet.</p> : (
        <table className="table">
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Payment</th><th>Status</th><th className="text-right">Total</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><div className="font-mono text-[13px]">{o.id}</div><small className="text-mute">{o.createdAt.toISOString().slice(0, 16).replace("T", " ")}</small></td>
                <td><div>{o.fullName}</div><small className="text-mute">{o.city}, {o.country}</small></td>
                <td className="text-[13.5px]">{items.filter((i) => i.orderId === o.id).map((i) => `${i.qty}× ${i.name}`).join(", ")}</td>
                <td><span className="status">{o.paymentMode}</span></td>
                <td>
                  <form action={setOrderStatus}>
                    <input type="hidden" name="id" value={o.id} />
                    <AutoSelect name="status" defaultValue={o.status} className={`status ${o.status} border border-line`} aria-label={`Status of ${o.id}`}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </AutoSelect>
                  </form>
                </td>
                <td className="text-right font-semibold">{money(o.totalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
