import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabaseServer";

export type Profile = { id: string; email: string | null; display_name: string | null; role: "user" | "admin" };

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const { data } = await supabase.from("profiles").select("id,email,display_name,role").eq("id", user.id).maybeSingle();
  return data as Profile | null;
}

export async function requireUser() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role === "admin") redirect("/admin");
  return profile;
}

export async function requireAdmin() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}
