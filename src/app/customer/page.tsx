import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import {
  CustomerPortal,
  type EnrichedCustomerBooking,
} from "./customer-portal";

export const instant = false;

export default async function CustomerPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { userId, profile } = await getCurrentProfile();
  if (!userId || !profile) {
    redirect("/login?next=/customer");
  }

  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { data: zones }, { data: rawBookings }] =
    await Promise.all([
      supabase
        .from("service_categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("warangal_zones")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("bookings")
        .select("*")
        .eq("customer_id", userId)
        .order("created_at", { ascending: false }),
    ]);

  const bookingsList = rawBookings ?? [];
  const handymanIds = Array.from(
    new Set(
      bookingsList
        .map((b) => b.handyman_id)
        .filter((id): id is string => Boolean(id))
    )
  );
  const bookingIds = bookingsList.map((b) => b.id);

  const [handymanProfilesRes, handymanStatsRes, reviewsRes] = await Promise.all([
    handymanIds.length > 0
      ? supabase
          .from("profiles")
          .select("id, full_name, phone")
          .in("id", handymanIds)
      : Promise.resolve({ data: [] }),
    handymanIds.length > 0
      ? supabase
          .from("handyman_profiles")
          .select("user_id, rating_avg")
          .in("user_id", handymanIds)
      : Promise.resolve({ data: [] }),
    bookingIds.length > 0
      ? supabase
          .from("booking_reviews")
          .select("*")
          .in("booking_id", bookingIds)
      : Promise.resolve({ data: [] }),
  ]);

  const catMap = new Map((categories ?? []).map((c) => [c.id, c]));
  const zoneMap = new Map((zones ?? []).map((z) => [z.slug, z]));
  const ratingMap = new Map(
    (handymanStatsRes.data ?? []).map((h) => [h.user_id, h.rating_avg])
  );
  const handymanMap = new Map(
    (handymanProfilesRes.data ?? []).map((h) => [
      h.id,
      {
        full_name: h.full_name,
        phone: h.phone,
        rating_avg: ratingMap.get(h.id),
      },
    ])
  );
  const reviewMap = new Map(
    (reviewsRes.data ?? []).map((r) => [r.booking_id, r])
  );

  const enrichedBookings: EnrichedCustomerBooking[] = bookingsList.map((b) => ({
    ...b,
    category: catMap.get(b.category_id) ?? null,
    zone: zoneMap.get(b.zone_slug) ?? null,
    handyman: b.handyman_id ? (handymanMap.get(b.handyman_id) ?? null) : null,
    review: reviewMap.get(b.id) ?? null,
  }));

  const todayIso = new Date().toISOString().split("T")[0];
  const hasBookingPrefill =
    typeof params.category === "string" || typeof params.zone === "string";
  const initialTab =
    params.tab === "bookings"
      ? "bookings"
      : params.tab === "book" || hasBookingPrefill || enrichedBookings.length === 0
        ? "book"
        : "bookings";

  return (
    <CustomerPortal
      key={`${initialTab}-${typeof params.category === "string" ? params.category : ""}-${typeof params.zone === "string" ? params.zone : ""}`}
      profile={profile}
      categories={categories ?? []}
      zones={zones ?? []}
      bookings={enrichedBookings}
      initialTab={initialTab}
      initialCategorySlug={
        typeof params.category === "string" ? params.category : undefined
      }
      initialZoneSlug={typeof params.zone === "string" ? params.zone : undefined}
      todayIso={todayIso}
      errorMsg={typeof params.error === "string" ? params.error : undefined}
      noticeMsg={typeof params.notice === "string" ? params.notice : undefined}
    />
  );
}
