"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRoleHomePath } from "@/lib/auth";
import {
  cleanIndianPhone,
  isTenDigitPhone,
  normalizeLoginIdentifier,
  PHONE_AUTH_DOMAIN,
} from "@/lib/constants";

function safeRedirectTarget(nextRaw: string | null, fallback: string): string {
  if (nextRaw && nextRaw.startsWith("/") && !nextRaw.startsWith("//")) {
    return nextRaw;
  }
  return fallback;
}

export async function signInAction(formData: FormData) {
  const identifierRaw = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextRaw = String(formData.get("next") ?? "").trim() || null;

  if (!identifierRaw || !password) {
    redirect("/login?error=Please+enter+your+mobile+number+(or+email)+and+password.");
  }

  const { authEmail, isSyntheticPhoneEmail, phone } =
    normalizeLoginIdentifier(identifierRaw);

  if (isSyntheticPhoneEmail && (!phone || !isTenDigitPhone(phone))) {
    redirect(
      "/login?error=Please+enter+a+valid+10-digit+mobile+number+or+email+address."
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: authEmail,
    password,
  });

  if (error || !data.user) {
    const msg = encodeURIComponent(
      error?.message || "Invalid mobile number/email or password."
    );
    redirect(`/login?error=${msg}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  const target = safeRedirectTarget(nextRaw, getRoleHomePath(profile?.role));
  revalidatePath("/", "layout");
  redirect(target);
}

export async function signUpAction(formData: FormData) {
  const roleRaw = String(formData.get("role") ?? "customer");
  const role = roleRaw === "handyman" ? "handyman" : "customer";
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const emailRaw = String(formData.get("email") ?? "").trim().toLowerCase();
  const defaultZone = String(formData.get("default_zone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextRaw = String(formData.get("next") ?? "").trim() || null;

  const phone = cleanIndianPhone(phoneRaw);

  if (!fullName || fullName.length < 2) {
    redirect(
      `/login?tab=signup&role=${role}&error=Please+enter+your+full+name.`
    );
  }

  if (!isTenDigitPhone(phone)) {
    redirect(
      `/login?tab=signup&role=${role}&error=Please+enter+a+valid+10-digit+Indian+mobile+number.`
    );
  }

  if (password.length < 6) {
    redirect(
      `/login?tab=signup&role=${role}&error=Password+must+be+at+least+6+characters.`
    );
  }

  const authEmail = emailRaw.includes("@")
    ? emailRaw
    : `${phone}@${PHONE_AUTH_DOMAIN}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: authEmail,
    password,
    options: {
      data: {
        role,
        full_name: fullName,
        phone,
        default_zone: defaultZone || "hanamkonda",
      },
    },
  });

  if (error) {
    const msg = encodeURIComponent(error.message);
    redirect(`/login?tab=signup&role=${role}&error=${msg}`);
  }

  // If Supabase project has "Confirm email" enabled, session will be null until confirmed
  if (data.user && !data.session) {
    const notice = encodeURIComponent(
      emailRaw.includes("@")
        ? `Account created! Please check ${emailRaw} to confirm your email, or disable "Confirm email" in Supabase Auth > Providers > Email for instant mobile signups.`
        : `Account created! To allow instant mobile-number signups without email confirmation, toggle OFF "Confirm email" in your Supabase Dashboard (Authentication > Providers > Email), or use a real email address.`
    );
    redirect(`/login?notice=${notice}`);
  }

  const target = safeRedirectTarget(nextRaw, getRoleHomePath(role));
  revalidatePath("/", "layout");
  redirect(target);
}

export async function demoLoginAction(formData: FormData) {
  const personaPhone = String(formData.get("persona_phone") ?? "").trim();
  if (!personaPhone) {
    redirect("/login?error=Unknown+demo+account.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: `${personaPhone}@${PHONE_AUTH_DOMAIN}`,
    password: "Warangal@123",
  });

  if (error || !data.user) {
    const msg = encodeURIComponent(
      error?.message || "Demo login failed. Please check seed data."
    );
    redirect(`/login?error=${msg}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  revalidatePath("/", "layout");
  redirect(getRoleHomePath(profile?.role));
}
