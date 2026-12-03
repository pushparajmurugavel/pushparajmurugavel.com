import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attempts = new Map<string, number[]>();

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (attempts.get(key) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    attempts.set(key, recent);
    return true;
  }
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 5000) {
    for (const [entry, times] of attempts) {
      if (!times.length || now - times[times.length - 1] >= WINDOW_MS) attempts.delete(entry);
    }
  }
  return false;
}

export async function POST(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = request.headers.get("x-real-ip") || forwarded?.split(",").at(-1)?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": "600" } },
    );
  }

  try {
    const body = await request.json();
    const orderNumber = typeof body.orderNumber === "string" ? body.orderNumber.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (
      orderNumber.length < 3 || orderNumber.length > 64 || !/^[a-zA-Z0-9_-]+$/.test(orderNumber) ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json({ error: "Enter a valid order number and checkout email." }, { status: 400 });
    }
    const escapedEmail = email.replace(/[\\%_]/g, "\\$&");

    const findOrder = () => supabaseAdmin
      .from("orders")
      .select("order_number,customer_email,status,payment_status,items,total,created_at");
    let { data, error } = await findOrder()
      .eq("order_number", orderNumber)
      .ilike("customer_email", escapedEmail)
      .maybeSingle();
    if (!error && !data) {
      ({ data, error } = await findOrder()
        .eq("razorpay_order_id", orderNumber)
        .ilike("customer_email", escapedEmail)
        .maybeSingle());
    }

    if (error) {
      console.error("Order tracking lookup failed:", error.code);
      return NextResponse.json({ error: "Order tracking is temporarily unavailable. Please try again later." }, { status: 503 });
    }
    if (!data) {
      return NextResponse.json({ error: "We couldn't find an order with those details. Check the order number and checkout email." }, { status: 404 });
    }

    const items = Array.isArray(data.items)
      ? data.items.slice(0, 20).map((item: unknown) => {
          const value = item && typeof item === "object" ? item as Record<string, unknown> : {};
          return {
            title: typeof value.book_title === "string" ? value.book_title : typeof value.title === "string" ? value.title : "Book",
            quantity: Number.isFinite(Number(value.quantity)) ? Math.max(1, Math.min(99, Number(value.quantity))) : 1,
          };
        })
      : [];

    return NextResponse.json({
      order: {
        orderNumber: data.order_number,
        status: typeof data.status === "string" ? data.status : "pending",
        paymentStatus: typeof data.payment_status === "string" ? data.payment_status : "unknown",
        items,
        total: Number.isFinite(Number(data.total)) ? Number(data.total) : null,
        createdAt: data.created_at,
      },
    });
  } catch {
    return NextResponse.json({ error: "Enter a valid order number and checkout email." }, { status: 400 });
  }
}
