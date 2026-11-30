import { NextResponse } from "next/server";
import { getProfile } from "../../../../lib/auth";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

export async function GET() {
  const profile = await getProfile();
  if (!profile) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (profile.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const [{ data: books }, { data: categories }] = await Promise.all([supabaseAdmin.from("books").select("*").order("sort_order"), supabaseAdmin.from("book_categories").select("*").order("sort_order")]);
  return NextResponse.json({ books: books || [], categories: categories || [] });
}
