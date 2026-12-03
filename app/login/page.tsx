import Link from "next/link";
import { signIn } from "../auth/actions";
import { getProfile } from "../../lib/auth";
import { redirect } from "next/navigation";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const query = await searchParams;
  const profile = await getProfile();
  if (profile) redirect(profile.role === "admin" ? "/admin" : "/dashboard");
  return (
    <main className="account-page">
      <section className="account-card">
        <p className="eyebrow eyebrow-blue">Reader Account</p>
        <h1>Reader sign in</h1>
        <p>Sign in to reach your reader dashboard and account details.</p>
        {query.error && <p className="form-notice" role="alert">{query.error}</p>}
        {query.message && <p className="form-notice" role="status">{query.message}</p>}
        <form action={signIn}>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <button className="theme-button theme-button-dark">Sign in</button>
        </form>
        <p>New here? <Link href="/register">Create a reader account</Link></p>
        <p className="account-track-link">Already placed an order? <Link href="/track-order">Track your order</Link></p>
      </section>
    </main>
  );
}
