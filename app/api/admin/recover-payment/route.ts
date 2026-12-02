import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getProfile } from "../../../../lib/auth";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

export const runtime = "nodejs";

type NoteItem = { title?: unknown; quantity?: unknown };

function parseItems(value: unknown): NoteItem[] {
  if (typeof value !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed as NoteItem[] : [];
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  const profile = await getProfile();
  if (!profile) return NextResponse.json({ message: "Sign in as an administrator." }, { status: 401 });
  if (profile.role !== "admin") return NextResponse.json({ message: "Administrator access is required." }, { status: 403 });

  let stage = "reading recovery request";
  try {
    const { paymentId, orderId, customerName } = await request.json();
    if (
      typeof paymentId !== "string" || !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
      typeof orderId !== "string" || !/^order_[A-Za-z0-9]+$/.test(orderId) ||
      typeof customerName !== "string" || customerName.trim().length < 2 || customerName.trim().length > 120
    ) {
      return NextResponse.json({ message: "Enter the payment ID, order ID, and customer name." }, { status: 400 });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return NextResponse.json({ message: "Payment configuration is missing." }, { status: 500 });

    stage = "verifying payment with Razorpay";
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const [payment, paymentOrder] = await Promise.all([
      razorpay.payments.fetch(paymentId),
      razorpay.orders.fetch(orderId),
    ]);

    if (payment.id !== paymentId || payment.order_id !== orderId || paymentOrder.id !== orderId) {
      return NextResponse.json({ message: "The payment and order IDs do not match." }, { status: 400 });
    }
    if (payment.status !== "captured" || payment.currency !== "INR" || paymentOrder.currency !== "INR" || payment.amount !== paymentOrder.amount) {
      return NextResponse.json({ message: "Razorpay does not show a matching captured INR payment." }, { status: 400 });
    }

    const paymentNotes = (payment.notes || {}) as Record<string, unknown>;
    const orderNotes = (paymentOrder.notes || {}) as Record<string, unknown>;
    const notedItems = parseItems(paymentNotes.items).length ? parseItems(paymentNotes.items) : parseItems(orderNotes.items);
    if (!notedItems.length || notedItems.length > 10) {
      return NextResponse.json({ message: "The payment does not contain a valid book list. Contact support; do not pay again." }, { status: 422 });
    }

    stage = "checking existing order in Supabase";
    const { data: existingOrder, error: lookupError } = await supabaseAdmin
      .from("orders")
      .select("order_number,payment_status")
      .eq("razorpay_order_id", orderId)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existingOrder) {
      if (existingOrder.payment_status === "paid") {
        return NextResponse.json({ success: true, message: "This payment already has a saved order.", orderNumber: existingOrder.order_number });
      }
      const { error } = await supabaseAdmin.from("orders").update({ razorpay_payment_id: paymentId, payment_status: "paid", status: "pending" }).eq("razorpay_order_id", orderId);
      if (error) throw error;
      return NextResponse.json({ success: true, message: "The existing order is now marked as paid.", orderNumber: existingOrder.order_number });
    }

    const titles = [...new Set(notedItems.map((item) => typeof item.title === "string" ? item.title.trim() : "").filter(Boolean))];
    if (!titles.length || titles.length !== notedItems.length) return NextResponse.json({ message: "The payment's book list is incomplete." }, { status: 422 });
    stage = "matching the paid book to the catalog";
    const { data: books, error: booksError } = await supabaseAdmin
      .from("books")
      .select("id,title,price,status,published")
      .in("title", titles)
      .eq("published", true);
    if (booksError) throw booksError;

    const resolved = notedItems.map((item) => {
      const book = books?.find((entry) => entry.title === item.title);
      const quantity = Number(item.quantity);
      return { book, quantity };
    });
    if (resolved.some(({ book, quantity }) => !book || book.status !== "available" || !Number.isInteger(quantity) || quantity < 1 || quantity > 10)) {
      return NextResponse.json({ message: "The paid book is not in the current catalog. Contact support; do not pay again." }, { status: 422 });
    }

    const amount = Number(payment.amount) / 100;
    const computedSubtotal = resolved.reduce((sum, { book, quantity }) => sum + Number(book!.price) * quantity, 0);
    if (resolved.some(({ book }) => book?.price == null) || Math.round(computedSubtotal * 100) !== Number(payment.amount)) {
      return NextResponse.json({ message: "The current catalog price does not match this captured payment. Contact support; do not pay again." }, { status: 409 });
    }

    const shippingAddress = typeof paymentNotes.shipping_address === "string" ? paymentNotes.shipping_address.trim() : "";
    const city = typeof paymentNotes.city === "string" ? paymentNotes.city.trim() : "";
    const state = typeof paymentNotes.state === "string" ? paymentNotes.state.trim() : "";
    const pincode = typeof paymentNotes.pincode === "string" ? paymentNotes.pincode.trim() : "";
    const country = typeof paymentNotes.country === "string" ? paymentNotes.country.trim() : "";
    const email = typeof payment.email === "string" ? payment.email.trim() : "";
    const phone = typeof payment.contact === "string" ? payment.contact.trim() : "";
    if ([shippingAddress, city, state, pincode, country, email, phone].some((value) => !value)) {
      return NextResponse.json({ message: "The payment is captured, but its delivery/contact notes are incomplete. Contact support; do not pay again." }, { status: 422 });
    }

    const items = resolved.map(({ book, quantity }) => ({
      book_id: book!.id,
      book_title: book!.title,
      quantity,
      price: Number(book!.price),
    }));
    const orderNumber = `PM-${Date.now()}`;
    stage = "saving the order in Supabase";
    const { error: insertError } = await supabaseAdmin.from("orders").insert({
      order_number: orderNumber,
      customer_name: customerName.trim(),
      customer_email: email.trim(),
      customer_phone: phone.trim(),
      shipping_address: shippingAddress,
      shipping_city: city,
      shipping_state: state,
      shipping_pincode: pincode,
      shipping_country: country,
      items,
      subtotal: amount,
      shipping_cost: 0,
      total: amount,
      status: "pending",
      payment_status: "paid",
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
    });
    if (insertError) throw insertError;

    return NextResponse.json({ success: true, message: "Captured payment saved as an order.", orderNumber });
  } catch (error) {
    const failure = error as { message?: string; code?: string; details?: string; hint?: string };
    console.error("Admin payment recovery failed:", { stage, code: failure.code, message: failure.message, details: failure.details, hint: failure.hint });
    const detail = [failure.code, failure.message].filter(Boolean).join(": ");
    return NextResponse.json({ message: `Could not complete recovery while ${stage}${detail ? ` (${detail})` : ""}. No new payment was made.` }, { status: 500 });
  }
}
