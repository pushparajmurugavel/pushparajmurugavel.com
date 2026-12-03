import Link from "next/link";
import { requireUser } from "../../lib/auth";
import { signOut } from "../auth/actions";

export default async function UserDashboard() {
  const profile = await requireUser();
  return (
    <main className="account-page">
      <section className="account-card">
        <p className="eyebrow eyebrow-blue">Reader Dashboard</p>
        <h1>Hello{profile.display_name ? `, ${profile.display_name}` : ""}</h1>
        <p>You are signed in as {profile.email}. Explore the collection and keep your favorite stories close.</p>
        <div className="account-actions">
          <Link className="theme-button theme-button-dark" href="/books">Explore books</Link>
          <Link className="theme-button theme-button-outline" href="/cart">View cart</Link>
          <Link className="theme-button theme-button-outline" href="/track-order">Track an order</Link>
          <form action={signOut}><button className="account-signout">Sign out</button></form>
        </div>
      </section>
    </main>
  );
}
