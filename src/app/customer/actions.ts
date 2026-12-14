"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { cleanIndianPhone, isTenDigitPhone } from "@/lib/constants";

export async function createBookingAction(formData: FormData) {
  const { userId } = await getCurrentProfile();
  if (!userId) {
    redirect("/login?next=/customer");
  }

  const categoryId = String(formData.get("category_id") ?? "").trim();
  const zoneSlug = String(formData.get("zone_slug") ?? "").trim();
  const addressLine = String(formData.get("address_line") ?? "").trim();
  const landmark = String(formData.get("landmark") ?? "").trim();
  const phoneRaw = String(formData.get("customer_phone") ?? "").trim();
  const preferredDate = String(formData.get("preferred_date") ?? "").trim();
  const preferredSlot = String(formData.get("preferred_slot") ?? "").trim();
  const issueTitle = String(formData.get("issue_title") ?? "").trim();
  const issueDescription = String(formData.get("issue_description") ?? "").trim();

  const customerPhone = cleanIndianPhone(phoneRaw);

  if (!categoryId || !zoneSlug || !addressLine || !preferredDate || !issueTitle) {
    redirect(
      "/customer?error=Please+fill+in+service,+zone,+address,+date,+and+issue+summary."
    );
  }

  if (!isTenDigitPhone(customerPhone)) {
    redirect(
      "/customer?error=Please+enter+a+valid+10-digit+contact+mobile+number."
    );
  }

  const supabase = await createClient();
  const { data: cat } = await supabase
    .from("service_categories")
    .select("starting_price, visit_charge")
    .eq("id", categoryId)
    .maybeSingle();

  const estimatedPrice = cat?.starting_price ?? cat?.visit_charge ?? 149;

  const { error } = await supabase.from("bookings").insert({
    customer_id: userId,
    category_id: categoryId,
    zone_slug: zoneSlug,
    address_line: addressLine,
    landmark,
    customer_phone: customerPhone,
    preferred_date: preferredDate,
    preferred_slot: preferredSlot || "morning_9_12",
    issue_title: issueTitle,
    issue_description: issueDescription,
    estimated_price: estimatedPrice,
  });

  if (error) {
    redirect(`/customer?error=${encodeURIComponent(error.message)}`);
  }

  // Save default address/zone on customer profile for faster repeat bookings
  await supabase
    .from("profiles")
    .update({
      default_zone: zoneSlug,
      default_address: addressLine,
      phone: customerPhone,
    })
    .eq("id", userId);

  revalidatePath("/customer");
  revalidatePath("/handyman");
  revalidatePath("/admin");
  redirect("/customer?tab=bookings&notice=Booking+placed!+Our+Warangal+team+or+a+verified+pro+will+confirm+shortly.");
}

export async function cancelBookingAction(formData: FormData) {
  const { userId } = await getCurrentProfile();
  if (!userId) {
    redirect("/login");
  }

  const bookingId = String(formData.get("booking_id") ?? "").trim();
  const reason =
    String(formData.get("cancelled_reason") ?? "").trim() ||
    "Cancelled by customer";

  if (!bookingId) {
    redirect("/customer?error=Missing+booking+ID.");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("bookings")
    .update({
      status: "cancelled",
      cancelled_reason: reason,
    })
    .eq("id", bookingId)
    .eq("customer_id", userId);

  if (error) {
    redirect(`/customer?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/customer");
  revalidatePath("/handyman");
  revalidatePath("/admin");
  redirect("/customer?notice=Booking+cancelled.");
}

export async function submitReviewAction(formData: FormData) {
  const { userId } = await getCurrentProfile();
  if (!userId) {
    redirect("/login");
  }

  const bookingId = String(formData.get("booking_id") ?? "").trim();
  const handymanId = String(formData.get("handyman_id") ?? "").trim();
  const rating = Number(formData.get("rating") ?? 5);
  const comment = String(formData.get("comment") ?? "").trim();

  if (!bookingId || !handymanId || rating < 1 || rating > 5) {
    redirect("/customer?error=Invalid+rating+submission.");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("booking_reviews").upsert(
    {
      booking_id: bookingId,
      customer_id: userId,
      handyman_id: handymanId,
      rating,
      comment,
    },
    { onConflict: "booking_id" }
  );

  if (error) {
    redirect(`/customer?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/customer");
  revalidatePath("/handyman");
  revalidatePath("/admin");
  redirect("/customer?notice=Thank+you+for+rating+your+Warangal+technician!");
}
