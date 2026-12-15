import { NextResponse, type NextRequest } from "next/server";
import { revalidateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { markOrderPaid } from "@/lib/orders";
import { stripe, stripeEnabled } from "@/lib/stripe";

/** Stripe sends the buyer here after paying. We check the session with Stripe, never trust the URL alone. */
export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get("session_id");
  if (!stripeEnabled() || !sessionId) return NextResponse.redirect(new URL("/", req.url));
  const session = await stripe().checkout.sessions.retrieve(sessionId);
  const orderId = session.metadata?.orderId;
  if (!orderId) return NextResponse.redirect(new URL("/", req.url));
  const [order] = await db.select().from(schema.orders).where(eq(schema.orders.id, orderId));
  if (order?.stripeSessionId === session.id && session.payment_status === "paid") {
    if (await markOrderPaid(orderId)) revalidateTag("products", "max");
  }
  return NextResponse.redirect(new URL(`/order/${orderId}`, req.url));
}
