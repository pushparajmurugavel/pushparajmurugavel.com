import Link from "next/link";
import { requireAdmin } from "../../../lib/auth";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

const PAGE_SIZE = 50;

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function AdminReadersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const query = await searchParams;
  const requestedPage = Number.parseInt(query.page || "1", 10);
  const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
  const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: PAGE_SIZE });

  const users = data?.users || [];
  const { data: profiles } = users.length
    ? await supabaseAdmin
        .from("profiles")
        .select("id,display_name,role,created_at")
        .in("id", users.map((user) => user.id))
    : { data: [] };
  const profileById = new Map((profiles || []).map((profile) => [profile.id, profile]));

  return (
    <main className="admin-page">
      <header className="admin-heading">
        <div>
          <p className="eyebrow eyebrow-blue">Administrator</p>
          <h1>Reader accounts</h1>
          <p>Account details and email confirmation status from your website.</p>
        </div>
        <div className="admin-actions">
          <Link className="account-signout" href="/admin">Catalog dashboard</Link>
        </div>
      </header>

      {error ? (
        <section className="admin-panel readers-panel" role="alert">
          <p className="admin-notice">Reader accounts could not be loaded. Check that the server side Supabase secret key is configured and valid.</p>
        </section>
      ) : users.length === 0 && page === 1 ? (
        <section className="admin-panel readers-panel">
          <h2>No reader accounts yet</h2>
          <p>New registrations will appear here after they are created.</p>
        </section>
      ) : (
        <section className="admin-panel readers-panel">
          <div className="readers-table-heading">
            <div>
              <h2>Accounts</h2>
              <p>Showing page {page} · {users.length} account{users.length === 1 ? "" : "s"}</p>
            </div>
            <p>Email confirmation is required only when enabled in Supabase.</p>
          </div>
          <div className="readers-table-wrap">
            <table className="readers-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Registered</th>
                  <th>Email status</th>
                  <th>Last sign in</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const profile = profileById.get(user.id);
                  const displayName = profile?.display_name || user.user_metadata?.display_name || "Reader";
                  const confirmed = Boolean(user.email_confirmed_at || user.confirmed_at);
                  return (
                    <tr key={user.id}>
                      <td data-label="Name">{displayName}</td>
                      <td data-label="Email">{user.email || "—"}</td>
                      <td data-label="Role"><span className={`reader-role ${profile?.role === "admin" ? "reader-role-admin" : ""}`}>{profile?.role || "user"}</span></td>
                      <td data-label="Registered">{formatDate(user.created_at)}</td>
                      <td data-label="Email status"><span className={`reader-status ${confirmed ? "reader-status-confirmed" : "reader-status-pending"}`}>{confirmed ? "Confirmed" : "Pending"}</span></td>
                      <td data-label="Last sign in">{formatDate(user.last_sign_in_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <nav className="readers-pagination" aria-label="Reader account pages">
            {page > 1 ? <Link className="account-signout" href={`/admin/readers?page=${page - 1}`}>Previous</Link> : <span />}
            {users.length === PAGE_SIZE ? <Link className="account-signout" href={`/admin/readers?page=${page + 1}`}>Next</Link> : null}
          </nav>
        </section>
      )}
    </main>
  );
}
