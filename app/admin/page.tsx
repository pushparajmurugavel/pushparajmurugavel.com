import { requireAdmin } from "../../lib/auth";
import { supabaseAdmin } from "../../lib/supabaseAdmin";
import AdminCatalog from "../components/AdminCatalog";
import { signOut } from "../auth/actions";
import Link from "next/link";

export default async function AdminPage() {
  await requireAdmin();
  const [{ data: books }, { data: categories }] = await Promise.all([
    supabaseAdmin.from("books").select("*").order("sort_order").order("created_at"),
    supabaseAdmin.from("book_categories").select("*").order("sort_order"),
  ]);
  return <main className="admin-page"><header className="admin-heading"><div><p className="eyebrow eyebrow-blue">Administrator</p><h1>Catalog Dashboard</h1><p>Manage the books and categories shown in your storefront.</p></div><div className="admin-actions"><Link className="account-signout" href="/admin/readers">Reader accounts</Link><Link className="account-signout" href="/admin/recover-payment">Recover a paid order</Link><form action={signOut}><button className="account-signout">Sign out</button></form></div></header><AdminCatalog books={books || []} categories={categories || []} /></main>;
}
