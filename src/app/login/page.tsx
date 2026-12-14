import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getRoleHomePath } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { profile } = await getCurrentProfile();
  const params = await searchParams;

  const nextPath = typeof params.next === "string" ? params.next : "";
  if (profile) {
    if (nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")) {
      redirect(nextPath);
    }
    redirect(getRoleHomePath(profile.role));
  }

  const supabase = await createClient();
  const { data: zones } = await supabase
    .from("warangal_zones")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  const initialTab = params.tab === "signup" ? "signup" : "signin";
  const initialRole = params.role === "handyman" ? "handyman" : "customer";
  const errorMsg = typeof params.error === "string" ? params.error : undefined;
  const noticeMsg = typeof params.notice === "string" ? params.notice : undefined;

  return (
    <LoginForm
      key={`${initialTab}-${initialRole}`}
      zones={zones ?? []}
      initialTab={initialTab}
      initialRole={initialRole}
      nextPath={nextPath}
      errorMsg={errorMsg}
      noticeMsg={noticeMsg}
    />
  );
}
