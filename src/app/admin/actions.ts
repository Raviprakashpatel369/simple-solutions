"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createEphemeralClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import {
  cleanIndianPhone,
  isTenDigitPhone,
  PHONE_AUTH_DOMAIN,
} from "@/lib/constants";

async function requireAdmin() {
  const { userId, profile } = await getCurrentProfile();
  if (!userId || !profile) {
    redirect("/login?next=/admin");
  }
  if (profile.role !== "admin") {
    redirect(profile.role === "handyman" ? "/handyman" : "/customer");
  }
  return { adminId: userId, adminProfile: profile };
}

export async function reviewHandymanAction(formData: FormData) {
  const { adminId } = await requireAdmin();

  const handymanUserId = String(formData.get("handyman_user_id") ?? "").trim();
  const decision = String(formData.get("decision") ?? "").trim();
  const adminNotes = String(formData.get("admin_notes") ?? "").trim();

  if (
    !handymanUserId ||
    !["verified", "rejected", "suspended", "pending"].includes(decision)
  ) {
    redirect("/admin?tab=handymen&error=Invalid+verification+decision.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("handyman_profiles")
    .update({
      verification_status: decision,
      admin_notes: adminNotes,
      verified_at: decision === "verified" ? new Date().toISOString() : null,
      verified_by: decision === "verified" ? adminId : null,
    })
    .eq("user_id", handymanUserId);

  if (error) {
    redirect(`/admin?tab=handymen&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin");
  revalidatePath("/handyman");
  revalidatePath("/");
  redirect(
    `/admin?tab=handymen&notice=Handyman+status+updated+to+${encodeURIComponent(
      decision.toUpperCase()
    )}.`
  );
}

export async function manualRegisterHandymanAction(formData: FormData) {
  const { adminId } = await requireAdmin();

  const fullName = String(formData.get("full_name") ?? "").trim();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const tempPassword =
    String(formData.get("temp_password") ?? "").trim() || "Warangal@123";
  const primarySkill = String(formData.get("primary_skill") ?? "").trim();
  const primaryZone = String(formData.get("primary_zone") ?? "").trim();
  const experienceYears = Math.max(
    0,
    Math.min(60, Number(formData.get("experience_years") ?? 2))
  );
  const govtIdType = String(formData.get("govt_id_type") ?? "aadhaar").trim();
  const govtIdLast4 = String(formData.get("govt_id_last4") ?? "")
    .replace(/\D/g, "")
    .slice(-4);

  const phone = cleanIndianPhone(phoneRaw);

  if (!fullName || !isTenDigitPhone(phone) || !primarySkill || !primaryZone) {
    redirect(
      "/admin?tab=handymen&error=Please+provide+valid+worker+name,+10-digit+phone,+skill,+and+zone."
    );
  }

  if (tempPassword.length < 6) {
    redirect(
      "/admin?tab=handymen&error=Temporary+password+must+be+at+least+6+characters."
    );
  }

  // Create Auth user via memory-only client so Admin's own cookie session stays untouched
  const ephemeral = createEphemeralClient();
  const authEmail = `${phone}@${PHONE_AUTH_DOMAIN}`;

  const { data: signUpData, error: signUpError } = await ephemeral.auth.signUp({
    email: authEmail,
    password: tempPassword,
    options: {
      data: {
        role: "handyman",
        full_name: fullName,
        phone,
        default_zone: primaryZone,
      },
    },
  });

  if (signUpError || !signUpData.user) {
    redirect(
      `/admin?tab=handymen&error=${encodeURIComponent(
        signUpError?.message || "Could not create handyman login."
      )}`
    );
  }

  const newWorkerId = signUpData.user.id;
  const supabase = await createClient();

  const { data: cat } = await supabase
    .from("service_categories")
    .select("id")
    .eq("slug", primarySkill)
    .maybeSingle();

  const { error: upsertErr } = await supabase.from("handyman_profiles").upsert(
    {
      user_id: newWorkerId,
      primary_category_id: cat?.id ?? null,
      skill_slugs: [primarySkill],
      service_zones: [primaryZone],
      experience_years: experienceYears,
      govt_id_type: govtIdType,
      govt_id_last4: govtIdLast4,
      whatsapp_number: phone,
      verification_status: "verified",
      is_available: true,
      verified_at: new Date().toISOString(),
      verified_by: adminId,
      admin_notes: "Onboarded & verified directly by Warangal Admin field team",
    },
    { onConflict: "user_id" }
  );

  if (upsertErr) {
    redirect(
      `/admin?tab=handymen&error=${encodeURIComponent(upsertErr.message)}`
    );
  }

  revalidatePath("/admin");
  revalidatePath("/");
  redirect(
    `/admin?tab=handymen&notice=${encodeURIComponent(
      `Onboarded & verified ${fullName} (${phone})! Login mobile: ${phone} | Password: ${tempPassword}`
    )}`
  );
}

export async function dispatchBookingAction(formData: FormData) {
  await requireAdmin();

  const bookingId = String(formData.get("booking_id") ?? "").trim();
  const handymanIdRaw = String(formData.get("handyman_id") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "").trim();
  const finalPriceRaw = String(formData.get("final_price") ?? "").trim();
  const adminNotes = String(formData.get("admin_notes") ?? "").trim();

  if (!bookingId) {
    redirect("/admin?tab=bookings&error=Missing+booking+ID.");
  }

  const handymanId = handymanIdRaw || null;
  let nextStatus = statusRaw || "pending";
  if (handymanId && nextStatus === "pending") {
    nextStatus = "assigned";
  }

  const updatePayload: {
    handyman_id: string | null;
    status: string;
    admin_notes: string;
    final_price?: number | null;
  } = {
    handyman_id: handymanId,
    status: nextStatus,
    admin_notes: adminNotes,
  };

  if (finalPriceRaw !== "") {
    const parsed = Number(finalPriceRaw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      updatePayload.final_price = parsed;
    }
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("bookings")
    .update(updatePayload)
    .eq("id", bookingId);

  if (error) {
    redirect(`/admin?tab=bookings&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin");
  revalidatePath("/handyman");
  revalidatePath("/customer");
  redirect("/admin?tab=bookings&notice=Booking+dispatch+updated!");
}

export async function updateCategoryRateAction(formData: FormData) {
  await requireAdmin();

  const categoryId = String(formData.get("category_id") ?? "").trim();
  const visitCharge = Number(formData.get("visit_charge") ?? 99);
  const startingPrice = Number(formData.get("starting_price") ?? 149);
  const isActive = formData.get("is_active") === "true";

  if (!categoryId || visitCharge < 0 || startingPrice < 0) {
    redirect("/admin?tab=catalog&error=Invalid+category+pricing.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("service_categories")
    .update({
      visit_charge: visitCharge,
      starting_price: startingPrice,
      is_active: isActive,
    })
    .eq("id", categoryId);

  if (error) {
    redirect(`/admin?tab=catalog&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin");
  revalidatePath("/customer");
  revalidatePath("/");
  redirect("/admin?tab=catalog&notice=Service+rate+card+updated!");
}

export async function addWarangalZoneAction(formData: FormData) {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const nameTe = String(formData.get("name_te") ?? "").trim();
  const areaGroup =
    String(formData.get("area_group") ?? "Warangal").trim() || "Warangal";

  if (!name) {
    redirect("/admin?tab=catalog&error=Zone+name+is+required.");
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const supabase = await createClient();
  const { error } = await supabase.from("warangal_zones").upsert(
    {
      slug,
      name,
      name_te: nameTe,
      area_group: areaGroup,
      is_active: true,
      sort_order: 50,
    },
    { onConflict: "slug" }
  );

  if (error) {
    redirect(`/admin?tab=catalog&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/admin");
  revalidatePath("/");
  redirect(`/admin?tab=catalog&notice=Added+Warangal+zone:+${encodeURIComponent(name)}!`);
}
