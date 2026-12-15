import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";

export const ADMIN_COOKIE = "kiln_admin";
export const DEMO_PASSWORD = "kiln-demo";

export const usingDemoPassword = () => !process.env.ADMIN_PASSWORD?.trim();
export const adminPassword = () => process.env.ADMIN_PASSWORD?.trim() || DEMO_PASSWORD;

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET?.trim() || "kiln-dev-secret-change-me-in-production");

export async function createAdminSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret());
  (await cookies()).set(ADMIN_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
}

export async function verifyToken(token: string | undefined) {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.role === "admin";
  } catch {
    return false;
  }
}

export async function isAdmin() {
  return verifyToken((await cookies()).get(ADMIN_COOKIE)?.value);
}

/** Guard for admin pages and actions. The proxy also checks, this is defence in depth. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function clearAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}
