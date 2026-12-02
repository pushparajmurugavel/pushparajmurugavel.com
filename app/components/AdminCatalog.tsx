"use client";
import { useState } from "react";

type Category = { id: string; name: string; slug: string; description: string; sort_order: number };
type Book = { id: string; title: string; slug: string; description: string; price: number | null; status: string; cover_image_url: string | null; category_id: string | null; featured: boolean; published: boolean; sort_order: number };
type Setter = (value: Record<string, unknown> | ((old: Record<string, unknown>) => Record<string, unknown>)) => void;
const blankBook = { title: "", slug: "", description: "", price: "", status: "coming_soon", cover_image_url: "", category_id: "", featured: false, published: true, sort_order: 0 };

export default function AdminCatalog({ books, categories }: { books: Book[]; categories: Category[] }) {
  const [bookRows, setBookRows] = useState(books);
  const [categoryRows, setCategoryRows] = useState(categories);
  const [book, setBook] = useState<Record<string, unknown>>(blankBook);
  const [category, setCategory] = useState<Record<string, unknown>>({ name: "", slug: "", description: "", sort_order: 0 });
  const [notice, setNotice] = useState("");
  const save = async (entity: string, action: string, values: Record<string, unknown>) => {
    setNotice("Saving...");
    const response = await fetch("/api/admin/catalog", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity, action, values }) });
    const data = await response.json();
    if (!response.ok) { setNotice(data.error || "Could not save changes."); return false; }
    setNotice("Saved. Refresh the page to see the updated catalog.");
    return true;
  };
  const input = (label: string, key: string, value: unknown, setter: Setter, type = "text") => <label className="admin-field">{label}<input type={type} value={String(value ?? "")} onChange={(e) => setter((old) => ({ ...old, [key]: e.target.value }))} /></label>;
  return <div className="admin-grid">
    <section className="admin-panel"><h2>Books</h2><form className="admin-form" onSubmit={async (e) => { e.preventDefault(); if (await save("books", "save", book)) { setBook(blankBook); const r = await fetch("/api/admin/catalog-data"); const d = await r.json(); setBookRows(d.books || bookRows); } }}>
      {input("Title", "title", book.title, setBook)}{input("URL slug", "slug", book.slug, setBook)}<label className="admin-field">Description<textarea value={String(book.description || "")} onChange={(e) => setBook((old) => ({ ...old, description: e.target.value }))} /></label>
      {input("Price (INR; blank for unavailable)", "price", book.price, setBook, "number")}{input("Cover image URL", "cover_image_url", book.cover_image_url, setBook)}
      <label className="admin-field">Category<select value={String(book.category_id || "")} onChange={(e) => setBook((old) => ({ ...old, category_id: e.target.value }))}><option value="">No category</option>{categoryRows.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="admin-field">Availability<select value={String(book.status)} onChange={(e) => setBook((old) => ({ ...old, status: e.target.value }))}><option value="available">Available</option><option value="coming_soon">Coming soon</option></select></label>
      <div className="admin-checks"><label><input type="checkbox" checked={Boolean(book.featured)} onChange={(e) => setBook((old) => ({ ...old, featured: e.target.checked }))} /> Featured</label><label><input type="checkbox" checked={Boolean(book.published)} onChange={(e) => setBook((old) => ({ ...old, published: e.target.checked }))} /> Published</label></div><div className="admin-form-actions"><button className="theme-button theme-button-dark">{Boolean(book.id) ? "Save book changes" : "Add book"}</button>{Boolean(book.id) && <button type="button" className="account-signout" onClick={() => setBook(blankBook)}>Cancel edit</button>}</div>
    </form><ul className="admin-record-list">{bookRows.map((b) => <li key={b.id}><span><strong>{b.title}</strong><small>{b.published ? "Published" : "Hidden"} · {b.status.replace("_", " ")}</small></span><button onClick={() => setBook({ ...b, price: b.price == null ? "" : String(b.price), cover_image_url: b.cover_image_url || "", category_id: b.category_id || "" })}>Edit</button><button onClick={async () => { if (await save("books", "delete", { id: b.id })) setBookRows((rows) => rows.filter((row) => row.id !== b.id)); }}>Delete</button></li>)}</ul></section>
    <section className="admin-panel"><h2>Categories</h2><form className="admin-form" onSubmit={async (e) => { e.preventDefault(); if (await save("book_categories", "save", category)) { setCategory({ name: "", slug: "", description: "", sort_order: 0 }); const r = await fetch("/api/admin/catalog-data"); const d = await r.json(); setCategoryRows(d.categories || categoryRows); } }}>
      {input("Name", "name", category.name, setCategory)}{input("URL slug", "slug", category.slug, setCategory)}{input("Description", "description", category.description, setCategory)}<div className="admin-form-actions"><button className="theme-button theme-button-dark">{Boolean(category.id) ? "Save category changes" : "Add category"}</button>{Boolean(category.id) && <button type="button" className="account-signout" onClick={() => setCategory({ name: "", slug: "", description: "", sort_order: 0 })}>Cancel edit</button>}</div>
    </form><ul className="admin-record-list">{categoryRows.map((c) => <li key={c.id}><span><strong>{c.name}</strong><small>/{c.slug}</small></span><button onClick={() => setCategory({ ...c })}>Edit</button><button onClick={async () => { if (await save("book_categories", "delete", { id: c.id })) setCategoryRows((rows) => rows.filter((row) => row.id !== c.id)); }}>Delete</button></li>)}</ul></section>
    {notice && <p className="admin-notice" role="status">{notice}</p>}
  </div>;
}
