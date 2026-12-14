"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { cleanIndianPhone } from "@/lib/constants";

export async function saveHandymanOnboardingAction(formData: FormData) {
  const { userId, profile } = await getCurrentProfile();
  if (!userId || !profile) {
    redirect("/login?next=/handyman");
  }

  if (profile.role !== "handyman" && profile.role !== "admin") {
    redirect("/customer");
  }

  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = cleanIndianPhone(String(formData.get("phone") ?? ""));
  const whatsapp = cleanIndianPhone(
    String(formData.get("whatsapp_number") ?? phone)
  );
  const experienceYears = Math.max(
    0,
    Math.min(60, Number(formData.get("experience_years") ?? 0))
  );
  const bio = String(formData.get("bio") ?? "").trim();
  const upiId = String(formData.get("upi_id") ?? "").trim();
  const govtIdType = String(formData.get("govt_id_type") ?? "aadhaar").trim();
  const govtIdLast4 = String(formData.get("govt_id_last4") ?? "")
    .replace(/\D/g, "")
    .slice(-4);
  const idDocumentPath =
    String(formData.get("id_document_path") ?? "").trim() || null;

  const skillSlugs = formData
    .getAll("skill_slugs")
    .map((v) => String(v).trim())
    .filter(Boolean);
  const serviceZones = formData
    .getAll("service_zones")
    .map((v) => String(v).trim())
    .filter(Boolean);

  if (skillSlugs.length === 0) {
    redirect("/handyman?tab=profile&error=Please+select+at+least+one+service+skill.");
  }

  if (serviceZones.length === 0) {
    redirect(
      "/handyman?tab=profile&error=Please+select+at+least+one+Warangal+zone+where+you+can+work."
    );
  }

  const supabase = await createClient();

  const { data: primaryCat } = await supabase
    .from("service_categories")
    .select("id")
    .eq("slug", skillSlugs[0])
    .maybeSingle();

  await supabase
    .from("profiles")
    .update({
      full_name: fullName || profile.full_name,
      phone: phone || profile.phone,
      default_zone: serviceZones[0],
    })
    .eq("id", userId);

  const updatePayload: {
    user_id: string;
    bio: string;
    experience_years: number;
    primary_category_id: string | null;
    skill_slugs: string[];
    service_zones: string[];
    govt_id_type: string;
    govt_id_last4: string;
    upi_id: string;
    whatsapp_number: string;
    id_document_path?: string;
  } = {
    user_id: userId,
    bio,
    experience_years: experienceYears,
    primary_category_id: primaryCat?.id ?? null,
    skill_slugs: skillSlugs,
    service_zones: serviceZones,
    govt_id_type: govtIdType,
    govt_id_last4: govtIdLast4,
    upi_id: upiId,
    whatsapp_number: whatsapp || phone,
  };

  if (idDocumentPath) {
    updatePayload.id_document_path = idDocumentPath;
  }

  const { error } = await supabase
    .from("handyman_profiles")
    .upsert(updatePayload, { onConflict: "user_id" });

  if (error) {
    redirect(`/handyman?tab=profile&error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/handyman");
  revalidatePath("/admin");
  redirect(
    "/handyman?notice=Worker+profile+saved!+Admin+will+review+any+pending+verification+details."
  );
}

export async function toggleAvailabilityAction(formData: FormData) {
  const { userId } = await getCurrentProfile();
  if (!userId) {
    redirect("/login");
  }

  const nextAvailable = formData.get("next_available") === "true";
  const supabase = await createClient();

  const { error } = await supabase
    .from("handyman_profiles")
    .update({ is_available: nextAvailable })
    .eq("user_id", userId);

  if (error) {
    redirect(`/handyman?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/handyman");
  revalidatePath("/admin");
  redirect(
    `/handyman?notice=${
      nextAvailable
        ? "You+are+now+ONLINE+for+Warangal+jobs!"
        : "You+are+now+marked+OFFLINE."
    }`
  );
}

export async function claimOpenBookingAction(formData: FormData) {
  const { userId } = await getCurrentProfile();
  if (!userId) {
    redirect("/login");
  }

  const bookingId = String(formData.get("booking_id") ?? "").trim();
  if (!bookingId) {
    redirect("/handyman?error=Missing+booking+ID.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("bookings")
    .update({
      handyman_id: userId,
      status: "accepted",
    })
    .eq("id", bookingId)
    .eq("status", "pending")
    .is("handyman_id", null);

  if (error) {
    redirect(`/handyman?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/handyman");
  revalidatePath("/customer");
  revalidatePath("/admin");
  redirect("/handyman?notice=Job+claimed!+Call+or+WhatsApp+the+customer+to+confirm+arrival.");
}

export async function updateJobProgressAction(formData: FormData) {
  const { userId } = await getCurrentProfile();
  if (!userId) {
    redirect("/login");
  }

  const bookingId = String(formData.get("booking_id") ?? "").trim();
  const nextStatus = String(formData.get("next_status") ?? "").trim();
  const finalPriceRaw = String(formData.get("final_price") ?? "").trim();
  const paymentStatus = String(formData.get("payment_status") ?? "unpaid").trim();
  const handymanNotes = String(formData.get("handyman_notes") ?? "").trim();

  if (
    !bookingId ||
    !["accepted", "in_progress", "completed"].includes(nextStatus)
  ) {
    redirect("/handyman?error=Invalid+job+status+transition.");
  }

  const updateData: {
    status: string;
    handyman_notes?: string;
    final_price?: number;
    payment_status?: string;
  } = {
    status: nextStatus,
  };

  if (handymanNotes) {
    updateData.handyman_notes = handymanNotes;
  }

  if (finalPriceRaw !== "") {
    const parsed = Number(finalPriceRaw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      updateData.final_price = parsed;
    }
  }

  if (nextStatus === "completed") {
    updateData.payment_status = paymentStatus === "paid" ? "paid" : "unpaid";
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("bookings")
    .update(updateData)
    .eq("id", bookingId)
    .eq("handyman_id", userId);

  if (error) {
    redirect(`/handyman?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/handyman");
  revalidatePath("/customer");
  revalidatePath("/admin");
  redirect(
    `/handyman?notice=Job+updated+to+${encodeURIComponent(
      nextStatus.replace("_", " ")
    )}!`
  );
}
