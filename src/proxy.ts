import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET?.trim() || "kiln-dev-secret-change-me-in-production");

/** Sends anyone without a valid admin session to the login page before an admin page renders. */
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname === "/admin/login") return NextResponse.next();
  const token = req.cookies.get("kiln_admin")?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, secret());
      if (payload.role === "admin") return NextResponse.next();
    } catch {}
  }
  return NextResponse.redirect(new URL("/admin/login", req.url));
}

export const config = { matcher: ["/admin/:path*"] };
