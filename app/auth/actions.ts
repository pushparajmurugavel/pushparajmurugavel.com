"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createSupabaseServerClient } from "../../lib/supabaseServer";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError || !profile) {
    redirect(`/login?error=${encodeURIComponent("Your account profile is missing. Run the Supabase schema setup, then try again.")}`);
  }
  redirect(profile?.role === "admin" ? "/admin" : "/dashboard");
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const displayName = String(formData.get("displayName") || "").trim();
  if (password.length < 8) redirect("/register?error=Password%20must%20be%20at%20least%208%20characters.");
  const supabase = await createSupabaseServerClient();
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || `${protocol}://${host}`;
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { display_name: displayName }, emailRedirectTo: `${siteUrl}/auth/callback` } });
  if (error) redirect(`/register?error=${encodeURIComponent(error.message)}`);

  // Supabase returns a session immediately when email confirmation is disabled.
  // In that case the new reader can go directly to their dashboard.
  if (data.session && data.user) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();
    if (!profileError && profile) redirect(profile.role === "admin" ? "/admin" : "/dashboard");
    redirect(`/login?error=${encodeURIComponent("Your account was created, but its profile is missing. Please contact the site administrator.")}`);
  }

  redirect("/login?message=Account%20created.%20Check%20your%20email%20(including%20spam)%20to%20confirm%20it,%20then%20sign%20in.");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}
