import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDashboard } from "@/lib/admin-data";
import { money } from "@/lib/money";
import { RevenueChart } from "@/components/revenue-chart";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminHome() {
  await requireAdmin();
  const d = await getDashboard();
  const stats = [
    ["Revenue", money(d.revenue)],
    ["Paid orders", String(d.orders)],
    ["Average order", money(d.avg)],
    ["Pieces sold", String(d.sold)],
  ];
  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="panel p-5">
            <p className="text-sm text-mute">{k}</p>
            <p className="mt-1 font-display text-3xl">{v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="panel p-5">
          <h2 className="mb-4 text-xl">Revenue, last 14 days</h2>
          <RevenueChart series={d.series} />
        </div>
        <div className="panel p-5">
          <h2 className="mb-3 text-xl">Best sellers</h2>
          {d.top.length ? (
            <ol className="grid gap-2">
              {d.top.map((t, i) => (
                <li key={t.name} className="flex justify-between"><span><span className="text-mute">{i + 1}.</span> {t.name}</span><b>{t.qty}</b></li>
              ))}
            </ol>
          ) : <p className="text-mute">No sales yet.</p>}
          <h2 className="mt-6 mb-3 text-xl">Low stock</h2>
          {d.lowStock.length ? (
            <ul className="grid gap-2">
              {d.lowStock.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <Link className="underline" href={`/admin/products/${p.id}`}>{p.name}</Link>
                  <span className={p.stock === 0 ? "text-[color:var(--bad)]" : ""}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-mute">Everything is well stocked.</p>}
        </div>
      </div>

      <div className="panel overflow-x-auto p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-xl">Latest orders</h2><Link className="text-sm font-semibold text-clay" href="/admin/orders">All orders →</Link></div>
        <table className="table">
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Status</th><th className="text-right">Total</th></tr></thead>
          <tbody>
            {d.recent.map((o) => (
              <tr key={o.id}>
                <td className="font-mono text-[13px]">{o.id}</td>
                <td>{o.fullName}</td>
                <td>{o.createdAt.toISOString().slice(0, 10)}</td>
                <td><span className={`status ${o.status}`}>{o.status}</span></td>
                <td className="text-right">{money(o.totalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
