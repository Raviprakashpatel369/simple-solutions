import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import type { HandymanProfile } from "@/types/database";
import {
  HandymanPortal,
  type EnrichedWorkerBooking,
} from "./handyman-portal";

export const instant = false;

export default async function HandymanPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { userId, profile } = await getCurrentProfile();
  if (!userId || !profile) {
    redirect("/login?next=/handyman");
  }

  if (profile.role === "customer") {
    redirect("/customer");
  }

  const params = await searchParams;
  const supabase = await createClient();

  const [
    { data: categories },
    { data: zones },
    { data: existingHandyman },
    { data: assignedBookings },
    { data: pendingOpenBookings },
  ] = await Promise.all([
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
      .from("handyman_profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("bookings")
      .select("*")
      .eq("handyman_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("bookings")
      .select("*")
      .eq("status", "pending")
      .is("handyman_id", null)
      .order("created_at", { ascending: false }),
  ]);

  const handyman: HandymanProfile = existingHandyman ?? {
    user_id: userId,
    bio: "",
    experience_years: 0,
    primary_category_id: null,
    skill_slugs: [],
    service_zones: profile.default_zone ? [profile.default_zone] : [],
    verification_status: "pending",
    is_available: true,
    govt_id_type: "aadhaar",
    govt_id_last4: "",
    id_document_path: null,
    upi_id: "",
    whatsapp_number: profile.phone,
    admin_notes: "",
    rating_avg: 0,
    rating_count: 0,
    completed_jobs_count: 0,
    verified_at: null,
    verified_by: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  let signedDocUrl: string | null = null;
  if (handyman.id_document_path) {
    const { data: signed } = await supabase.storage
      .from("handyman-docs")
      .createSignedUrl(handyman.id_document_path, 3600);
    signedDocUrl = signed?.signedUrl ?? null;
  }

  const allBookings = [
    ...(assignedBookings ?? []),
    ...(pendingOpenBookings ?? []),
  ];
  const customerIds = Array.from(
    new Set(allBookings.map((b) => b.customer_id))
  );

  const { data: customerProfiles } =
    customerIds.length > 0
      ? await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", customerIds)
      : { data: [] };

  const custNameMap = new Map(
    (customerProfiles ?? []).map((c) => [c.id, c.full_name || "Customer"])
  );
  const catMap = new Map((categories ?? []).map((c) => [c.id, c]));
  const zoneMap = new Map((zones ?? []).map((z) => [z.slug, z]));

  const enrich = (list: typeof allBookings): EnrichedWorkerBooking[] =>
    list.map((b) => ({
      ...b,
      category: catMap.get(b.category_id) ?? null,
      zone: zoneMap.get(b.zone_slug) ?? null,
      customer_name: custNameMap.get(b.customer_id) ?? "Warangal Customer",
    }));

  const tabParam = params.tab;
  const resolvedTab: "jobs" | "open" | "profile" =
    tabParam === "profile"
      ? "profile"
      : tabParam === "open"
        ? "open"
        : "jobs";

  return (
    <HandymanPortal
      key={resolvedTab}
      profile={profile}
      handyman={handyman}
      categories={categories ?? []}
      zones={zones ?? []}
      myJobs={enrich(assignedBookings ?? [])}
      openJobs={enrich(pendingOpenBookings ?? [])}
      signedDocUrl={signedDocUrl}
      initialTab={resolvedTab}
      errorMsg={typeof params.error === "string" ? params.error : undefined}
      noticeMsg={typeof params.notice === "string" ? params.notice : undefined}
    />
  );
}
