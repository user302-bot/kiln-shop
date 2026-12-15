import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/admin";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <section className="wrap pt-8">
      <div className="mb-8 flex flex-wrap items-center gap-2.5 border-b border-line pb-4">
        <span className="kick mr-2">Studio admin</span>
        <Link className="chip" href="/admin">Overview</Link>
        <Link className="chip" href="/admin/products">Products</Link>
        <Link className="chip" href="/admin/orders">Orders</Link>
        <span className="flex-1" />
        <form action={logout}><button className="btn ghost sm">Sign out</button></form>
      </div>
      <Suspense fallback={<div className="skeleton h-80" />}>{children}</Suspense>
    </section>
  );
}
