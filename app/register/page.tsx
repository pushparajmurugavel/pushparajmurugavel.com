import Link from "next/link";
import { signUp } from "../auth/actions";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return <main className="account-page"><section className="account-card"><p className="eyebrow eyebrow-blue">Join the Community</p><h1>Create account</h1><p>Reader accounts can manage their profile and view reader features.</p>{query.error && <p className="form-notice">{query.error}</p>}<form action={signUp}><label>Your name<input name="displayName" autoComplete="name" required /></label><label>Email<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label><button className="theme-button theme-button-dark">Create account</button></form><p>Already registered? <Link href="/login">Sign in</Link></p></section></main>;
}
