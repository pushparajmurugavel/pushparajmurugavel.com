import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";
import { getCatalog } from "../../../lib/catalog";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return NextResponse.json({ error: "Payment configuration is missing." }, { status: 500 });
    const body = await request.json();
    const items = body.items;
    if (!Array.isArray(items) || !items.length || items.length > 10 || items.some((item) => typeof item?.bookId !== "string" || !Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1 || Number(item.quantity) > 10)) return NextResponse.json({ error: "Invalid cart items." }, { status: 400 });
    const ids = [...new Set(items.map((item) => item.bookId))];
    let catalog: { id: string; title: string; price: number | null; status: string }[];
    const { data, error } = await supabaseAdmin.from("books").select("id,title,price,status").in("id", ids).eq("published", true);
    if (error) catalog = (await getCatalog()).map(({ id, title, price, status }) => ({ id, title, price, status }));
    else catalog = (data || []).map((b) => ({ ...b, price: b.price == null ? null : Number(b.price) }));
    const mapped = items.map((item) => ({ book: catalog.find((b) => b.id === item.bookId), quantity: Number(item.quantity) }));
    if (mapped.some(({ book }) => !book || book.status !== "available" || book.price == null)) return NextResponse.json({ error: "One or more books are unavailable." }, { status: 400 });
    const amountInPaise = mapped.reduce((sum, { book, quantity }) => sum + Math.round(Number(book!.price) * 100) * quantity, 0);
    const order = await new Razorpay({ key_id: keyId, key_secret: keySecret }).orders.create({ amount: amountInPaise, currency: "INR", receipt: `books_${Date.now()}`, notes: { items: JSON.stringify(mapped.map(({ book, quantity }) => ({ title: book!.title, quantity }))) } });
    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId });
  } catch (error) {
    console.error("Razorpay order creation failed:", error);
    return NextResponse.json({ error: "Unable to create payment order." }, { status: 500 });
  }
}
