import Link from "next/link";
import {
  MapPin,
  ShieldCheck,
  Briefcase,
  ArrowRight,
  Star,
  Clock,
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { CategoryIcon } from "@/components/category-icon";
import { formatINR } from "@/lib/constants";

export const instant = false;

export default async function HomePage() {
  const supabase = await createClient();
  const { profile } = await getCurrentProfile();

  const [{ data: categories }, { data: zones }, { count: verifiedCount }] =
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
        .from("handyman_profiles")
        .select("*", { count: "exact", head: true })
        .eq("verification_status", "verified"),
    ]);

  const serviceList = categories ?? [];
  const zoneList = zones ?? [];

  return (
    <div className="px-4 pt-4 pb-6 space-y-6">
      {/* Mobile App Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 p-5 text-white shadow-md">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-orange-200 backdrop-blur-xs">
          <MapPin className="h-3 w-3 text-orange-400" />
          మన వరంగల్ ఇంటి సేవలు • Tricity
        </div>

        <h1 className="mt-3 text-xl font-extrabold leading-snug tracking-tight">
          Verified Local Technicians at Your Doorstep
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
          Transparent <strong className="text-white">₹99 visit fee</strong>. Pay
          directly via Cash or UPI only after inspection or work.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={
              profile?.role === "handyman"
                ? "/handyman"
                : profile?.role === "admin"
                  ? "/admin"
                  : "/customer?tab=book"
            }
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3 text-xs font-bold text-white shadow-xs active:scale-[0.98] transition"
          >
            <span>Book Service</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            href={
              profile?.role === "handyman"
                ? "/handyman"
                : "/login?tab=signup&role=handyman"
            }
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold text-emerald-200 active:scale-[0.98] transition"
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Join as Pro</span>
          </Link>
        </div>

        {/* Compact Trust Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3.5 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-white">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              ID KYC
            </div>
            <p className="text-[10px] text-slate-400">Verified Pros</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-white">
              <Clock className="h-3.5 w-3.5 text-orange-400" />
              9AM–6PM
            </div>
            <p className="text-[10px] text-slate-400">Same-Day Slots</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-xs font-extrabold text-white">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {Math.max(verifiedCount ?? 1, 1)}+ Pros
            </div>
            <p className="text-[10px] text-slate-400">{zoneList.length} Areas</p>
          </div>
        </div>
      </section>

      {/* 2-Column Mobile Service Grid (Urban Company style) */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Home Services (ఇంటి సేవలు)
            </h2>
            <p className="text-xs text-slate-500">
              Tap a service to book in 30 seconds
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {serviceList.map((cat) => {
            const bookHref = profile
              ? `/customer?tab=book&category=${cat.slug}`
              : `/login?next=${encodeURIComponent(`/customer?tab=book&category=${cat.slug}`)}`;

            return (
              <Link
                key={cat.id}
                href={bookHref}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs active:scale-[0.98] transition hover:border-orange-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                      <CategoryIcon name={cat.icon_name} className="h-5 w-5" />
                    </div>
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      Visit {formatINR(cat.visit_charge)}
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-bold leading-tight text-slate-900">
                    {cat.name}
                  </h3>
                  {cat.name_te && (
                    <p className="mt-0.5 text-[11px] font-semibold text-orange-700">
                      {cat.name_te}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                  <span className="text-slate-500">
                    From{" "}
                    <strong className="text-slate-900">
                      {formatINR(cat.starting_price)}
                    </strong>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-orange-600" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Horizontal / Wrap Warangal Neighbourhood Pills */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            Serving {zoneList.length} Warangal Localities
          </h2>
          <span className="text-[11px] font-semibold text-orange-600">
            Tap your area
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {zoneList.map((zone) => (
            <Link
              key={zone.slug}
              href={
                profile
                  ? `/customer?tab=book&zone=${zone.slug}`
                  : `/login?next=${encodeURIComponent(`/customer?tab=book&zone=${zone.slug}`)}`
              }
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 active:bg-orange-50 active:border-orange-300"
            >
              <MapPin className="h-3 w-3 text-orange-600 shrink-0" />
              <span>{zone.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Compact Worker Onboarding Card */}
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              For Technicians • పని కోసం
            </span>
            <h2 className="mt-2 text-sm font-extrabold text-slate-900">
              Electrician, Plumber, Carpenter or AC Mechanic in Warangal?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              వరంగల్, హనుమకొండ, కాజీపేటలో నేరుగా కస్టమర్ పనులు పొందండి. ₹0
              జాయినింగ్ ఫీజు!
            </p>
          </div>
        </div>

        <Link
          href="/login?tab=signup&role=handyman"
          className="mt-3.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-2xs active:scale-[0.98] transition"
        >
          <Briefcase className="h-4 w-4" />
          Register as Warangal Handyman →
        </Link>
      </section>
    </div>
  );
}
