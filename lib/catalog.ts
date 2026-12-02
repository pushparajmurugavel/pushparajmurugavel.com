import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";

export type CatalogBook = { id: string; title: string; slug: string; category: string; description: string; status: "available" | "coming_soon"; price: number | null; featured: boolean; cover_image_url: string | null };
const fallback: CatalogBook[] = [
  { id: "the-miles-between-us", slug: "where-the-miles-melt-away", title: "Where the Miles Melt Away", category: "Featured Book", description: "A story of love, distance, friendship, memories and the journeys that change us.", status: "available", price: 399, featured: true, cover_image_url: "/images/book-covers/where-the-miles-melt-away-front.png" },
  { id: "upcoming-book", slug: "upcoming-book", title: "Upcoming Book", category: "Coming Soon", description: "Another story is taking shape, waiting to find its way into the world.", status: "coming_soon", price: null, featured: false, cover_image_url: null },
  { id: "more-stories", slug: "more-stories", title: "More Stories", category: "Future Releases", description: "New pages, new places and new stories to discover in the future.", status: "coming_soon", price: null, featured: false, cover_image_url: null },
];

export async function getCatalog(): Promise<CatalogBook[]> {
  try {
    const { data, error } = await supabaseAdmin.from("books").select("id,slug,title,description,price,status,featured,cover_image_url,book_categories(name)").eq("published", true).order("sort_order").order("created_at");
    if (error) return fallback;
    if (!data) return [];
    return data.map((row: any) => ({ id: row.id, slug: row.slug, title: row.title, category: row.book_categories?.name || "Book", description: row.description || "", status: row.status, price: row.price == null ? null : Number(row.price), featured: row.featured, cover_image_url: row.cover_image_url || (row.slug === "where-the-miles-melt-away" ? "/images/book-covers/where-the-miles-melt-away-front.png" : null) }));
  } catch { return fallback; }
}
