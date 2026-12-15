import Link from "next/link";
import { Suspense } from "react";
import { getCart } from "@/lib/cart";
import { ThemeToggle } from "./theme-toggle";

const BagIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);

async function CartCount() {
  const { count } = await getCart();
  return <span className="count" aria-label={`${count} items`}>{count}</span>;
}

export function SiteHeader() {
  return (
    <>
      <div className="note">Free shipping on orders over $80 · Every piece is thrown by hand, so no two are exactly alike</div>
      <header className="site-head">
        <div className="wrap nav">
          <Link className="logo" href="/"><i />Kiln &amp; Co.</Link>
          <nav className="nav-links" aria-label="Main">
            <Link href="/shop">Shop</Link>
            <Link href="/shop?category=Mugs">Mugs</Link>
            <Link href="/shop?category=Bowls">Bowls</Link>
            <Link href="/shop?category=Vases">Vases</Link>
          </nav>
          <span className="flex-1" />
          <ThemeToggle />
          <Link className="ib" href="/cart" aria-label="Open your bag">
            <BagIcon />
            <span className="lbl">Bag</span>
            <Suspense fallback={<span className="count">·</span>}>
              <CartCount />
            </Suspense>
          </Link>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="wrap mt-20 pb-10 text-sm text-mute">
      <div className="flex flex-wrap justify-between gap-5 border-t border-line pt-6">
        <span>© Kiln &amp; Co. A concept store built with Next.js, TypeScript and SQLite.</span>
        <span className="flex gap-5">
          <Link href="/shop">Shop</Link>
          <Link href="/admin">Studio admin</Link>
        </span>
      </div>
    </footer>
  );
}
