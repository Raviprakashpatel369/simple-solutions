import { createClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/types/database";

export function getRoleHomePath(role?: string | null): string {
  if (role === "admin") return "/admin";
  if (role === "handyman") return "/handyman";
  return "/customer";
}

export async function getCurrentProfile(): Promise<{
  userId: string | null;
  email: string | null;
  profile: Profile | null;
}> {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  const email = typeof claims?.email === "string" ? claims.email : null;

  if (!userId) {
    return { userId: null, email: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  return {
    userId,
    email,
    profile: profile ?? null,
  };
}

export function asUserRole(role?: string | null): UserRole {
  if (role === "admin" || role === "handyman") return role;
  return "customer";
}
