import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminRole = "owner" | "editor";

/**
 * Returns a Supabase client for a signed-in admin and their role, or redirects: to the login page,
 * or to the code page when the admin has two-step sign-in and this session has not given the code.
 * Owners can do everything; editors can add and change content but not delete it or change a
 * couple's package (the database enforces the same rules).
 */
export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/admin/login");
  // Read from the session's token, no network call.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") redirect("/admin/mfa");
  // Readable only by admins (row level security), so no row means not an admin.
  const { data: admin } = await supabase.from("admin_users").select("role").eq("user_id", userData.user.id).maybeSingle();
  if (!admin) redirect("/admin/login?error=forbidden");
  const role: AdminRole = admin.role === "owner" ? "owner" : "editor";
  return { supabase, user: userData.user, role };
}
