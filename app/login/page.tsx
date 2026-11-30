import Link from "next/link";
import { signIn } from "../auth/actions";
import { getProfile } from "../../lib/auth";
import { redirect } from "next/navigation";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const query = await searchParams;
  const profile = await getProfile();
  if (profile) redirect(profile.role === "admin" ? "/admin" : "/dashboard");
  return <main className="account-page"><section className="account-card"><p className="eyebrow eyebrow-blue">Welcome Back</p><h1>Sign in</h1><p>Access your reader account or administrator dashboard.</p>{query.error && <p className="form-notice">{query.error}</p>}{query.message && <p className="form-notice">{query.message}</p>}<form action={signIn}><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><button className="theme-button theme-button-dark">Sign in</button></form><p>New here? <Link href="/register">Create a reader account</Link></p></section></main>;
}
