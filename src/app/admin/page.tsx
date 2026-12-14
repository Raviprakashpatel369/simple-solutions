import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import {
  AdminPortal,
  type AdminBookingItem,
  type AdminHandymanItem,
} from "./admin-portal";

export const instant = false;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { userId, profile } = await getCurrentProfile();
  if (!userId || !profile) {
    redirect("/login?next=/admin");
  }

  if (profile.role !== "admin") {
    redirect(profile.role === "handyman" ? "/handyman" : "/customer");
  }

  const params = await searchParams;
  const supabase = await createClient();

  const [
    { data: categories },
    { data: zones },
    { data: allProfiles },
    { data: handymanRows },
    { data: bookingRows },
  ] = await Promise.all([
    supabase
      .from("service_categories")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("warangal_zones")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("handyman_profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const profileMap = new Map((allProfiles ?? []).map((p) => [p.id, p]));
  const catMap = new Map((categories ?? []).map((c) => [c.id, c]));
  const zoneMap = new Map((zones ?? []).map((z) => [z.slug, z]));

  const handymen: AdminHandymanItem[] = await Promise.all(
    (handymanRows ?? []).map(async (hw) => {
      let signedDocUrl: string | null = null;
      if (hw.id_document_path) {
        const { data } = await supabase.storage
          .from("handyman-docs")
          .createSignedUrl(hw.id_document_path, 3600);
        signedDocUrl = data?.signedUrl ?? null;
      }
      return {
        ...hw,
        profile: profileMap.get(hw.user_id) ?? null,
        signedDocUrl,
      };
    })
  );

  const bookings: AdminBookingItem[] = (bookingRows ?? []).map((b) => ({
    ...b,
    category: catMap.get(b.category_id) ?? null,
    zone: zoneMap.get(b.zone_slug) ?? null,
    customer: profileMap.get(b.customer_id) ?? null,
    handyman: b.handyman_id ? (profileMap.get(b.handyman_id) ?? null) : null,
  }));

  const customerCount = (allProfiles ?? []).filter(
    (p) => p.role === "customer"
  ).length;

  const tabParam = params.tab;
  const initialTab: "bookings" | "handymen" | "onboard" | "catalog" =
    tabParam === "handymen" || tabParam === "onboard" || tabParam === "catalog"
      ? tabParam
      : "bookings";

  return (
    <AdminPortal
      key={initialTab}
      adminProfile={profile}
      handymen={handymen}
      bookings={bookings}
      categories={categories ?? []}
      zones={zones ?? []}
      customerCount={customerCount}
      initialTab={initialTab}
      errorMsg={typeof params.error === "string" ? params.error : undefined}
      noticeMsg={typeof params.notice === "string" ? params.notice : undefined}
    />
  );
}
