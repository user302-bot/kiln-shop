import type { Metadata } from "next";
import { usingDemoPassword, DEMO_PASSWORD } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Studio sign in", robots: { index: false } };

export default function LoginPage() {
  const demo = usingDemoPassword();
  return (
    <section className="wrap grid place-items-center pt-16">
      <div className="panel grid w-full max-w-sm gap-5 p-7">
        <div>
          <span className="kick">Studio admin</span>
          <h1 className="mt-3 text-3xl">Sign in</h1>
          <p className="mt-1 text-sm text-mute">Manage products, stock and orders.</p>
        </div>
        <LoginForm />
        {demo && <p className="soft p-3 text-[13px] text-mute">Demo build: the password is <b className="text-ink">{DEMO_PASSWORD}</b>. Set ADMIN_PASSWORD to change it.</p>}
      </div>
    </section>
  );
}
