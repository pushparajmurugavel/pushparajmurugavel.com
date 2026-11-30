import { NextResponse } from "next/server";
import { getProfile } from "../../../../lib/auth";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

export async function POST(request: Request) {
  const profile = await getProfile();
  if (!profile) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (profile.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  try {
    const body = await request.json();
    const { entity, action, values } = body as { entity: string; action: string; values: Record<string, unknown> };
    if (!values || (entity !== "books" && entity !== "book_categories")) return NextResponse.json({ error: "Invalid catalog record." }, { status: 400 });
    if (action === "delete") {
      if (typeof values.id !== "string") return NextResponse.json({ error: "Record ID required." }, { status: 400 });
      const { error } = await supabaseAdmin.from(entity as "books" | "book_categories").delete().eq("id", values.id);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }
    if (entity === "books") {
      const title = String(values.title || "").trim();
      const slug = String(values.slug || "").trim().toLowerCase();
      const price = values.price === "" || values.price == null ? null : Number(values.price);
      const status = values.status === "available" ? "available" : "coming_soon";
      if (!title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || (price !== null && (!Number.isFinite(price) || price < 0)) || (status === "available" && (!price || price <= 0))) return NextResponse.json({ error: "Enter a title, valid URL slug, and a positive price for available books." }, { status: 400 });
      const record = { title, slug, description: String(values.description || ""), price, status, cover_image_url: values.cover_image_url ? String(values.cover_image_url) : null, category_id: values.category_id ? String(values.category_id) : null, featured: values.featured === true, published: values.published !== false, sort_order: Number(values.sort_order) || 0, updated_at: new Date().toISOString() };
      const query = typeof values.id === "string" ? supabaseAdmin.from("books").update(record).eq("id", values.id) : supabaseAdmin.from("books").insert(record);
      const { error } = await query;
      if (error) throw error;
    } else {
      const name = String(values.name || "").trim();
      const slug = String(values.slug || "").trim().toLowerCase();
      if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return NextResponse.json({ error: "Enter a category name and valid URL slug." }, { status: 400 });
      const record = { name, slug, description: String(values.description || ""), sort_order: Number(values.sort_order) || 0 };
      const query = typeof values.id === "string" ? supabaseAdmin.from("book_categories").update(record).eq("id", values.id) : supabaseAdmin.from("book_categories").insert(record);
      const { error } = await query;
      if (error) throw error;
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin catalog update failed", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Catalog update failed." }, { status: 400 });
  }
}
