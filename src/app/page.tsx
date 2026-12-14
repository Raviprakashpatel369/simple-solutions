import Link from "next/link";
import {
  MapPin,
  ShieldCheck,
  IndianRupee,
  Clock,
  Briefcase,
  ArrowRight,
  Star,
  CheckCircle2,
  PhoneCall,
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
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-orange-50/90 via-amber-50/30 to-white">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-orange-800 shadow-2xs">
                <MapPin className="h-3.5 w-3.5 text-orange-600" />
                Built for Warangal, Hanamkonda &amp; Kazipet • మన వరంగల్ సేవలు
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12]">
                Trusted Local Technicians at Your Doorstep in{" "}
                <span className="text-orange-600">Warangal</span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                ID-verified electricians, plumbers, AC mechanics, and carpenters
                across Tricity. Transparent{" "}
                <span className="font-semibold text-slate-900">
                  ₹99 visit charge
                </span>
                , zero hidden middleman fees, and pay by Cash or UPI after the
                work is done.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={
                    profile?.role === "handyman"
                      ? "/handyman"
                      : profile?.role === "admin"
                        ? "/admin"
                        : "/customer"
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
                >
                  Book a Service Now
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href={
                    profile?.role === "handyman"
                      ? "/handyman"
                      : "/login?tab=signup&role=handyman"
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-100"
                >
                  <Briefcase className="h-4 w-4 text-emerald-700" />
                  Join as Warangal Handyman (పని కోసం చేరండి)
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-200/80 pt-6 sm:max-w-lg">
                <div>
                  <div className="flex items-center gap-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    100%
                  </div>
                  <p className="text-xs text-slate-500">
                    ID-Verified Local Pros
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                    <IndianRupee className="h-5 w-5 text-orange-600" />
                    99
                  </div>
                  <p className="text-xs text-slate-500">
                    Standard Inspection Visit
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1 text-lg font-extrabold text-slate-900 sm:text-xl">
                    <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
                    {Math.max(verifiedCount ?? 1, 1)}+ Active
                  </div>
                  <p className="text-xs text-slate-500">
                    Across {zoneList.length} Tricity Zones
                  </p>
                </div>
              </div>
            </div>

            {/* Right Quick Trust & Onboarding Box */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  Hiring Skilled Workers in Warangal!
                </span>
                <h2 className="mt-3 text-xl font-bold text-slate-900">
                  Are you an Electrician, Plumber, Carpenter, or AC Technician?
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  వరంగల్, హనుమకొండ, కాజీపేట ప్రాంతాల్లో నేరుగా కస్టమర్ల నుండి
                  పనులు పొందండి. జీరో జాయినింగ్ ఫీజు!
                </p>

                <ul className="mt-4 space-y-2.5 text-xs text-slate-700 sm:text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    2-minute registration with your 10-digit mobile number
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    Choose only the local areas you want to work in
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    Direct Cash or UPI payment from customer after job
                  </li>
                </ul>

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href="/login?tab=signup&role=handyman"
                    className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Register as Handyman →
                  </Link>
                  <Link
                    href="/login"
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Worker Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Categories Grid */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Book Home Services (ఇంటి సేవలు)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Tap any category to book a verified technician in your Warangal
              locality
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Clock className="h-4 w-4 text-orange-600" />
            Same-day slots from 9 AM to 6 PM
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {serviceList.map((cat) => {
            const bookHref = profile
              ? `/customer?category=${cat.slug}`
              : `/login?next=${encodeURIComponent(`/customer?category=${cat.slug}`)}`;

            return (
              <Link
                key={cat.id}
                href={bookHref}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600 transition group-hover:bg-orange-600 group-hover:text-white">
                      <CategoryIcon name={cat.icon_name} className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      Visit {formatINR(cat.visit_charge)}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-orange-600">
                    {cat.name}
                  </h3>
                  {cat.name_te && (
                    <p className="text-xs font-medium text-orange-700">
                      {cat.name_te}
                    </p>
                  )}
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-500">
                    Starts at{" "}
                    <strong className="text-slate-900">
                      {formatINR(cat.starting_price)}
                    </strong>
                  </span>
                  <span className="font-semibold text-orange-600 group-hover:translate-x-0.5 transition">
                    Book →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Warangal Hyper-Local Coverage Zones */}
      <section className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Active Neighbourhoods Across Warangal Tricity
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                No complex GPS pins needed—just pick your familiar local zone &amp;
                landmark when booking.
              </p>
            </div>
            <Link
              href="/customer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:underline"
            >
              <PhoneCall className="h-4 w-4" />
              Request in your area →
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {zoneList.map((zone) => (
              <Link
                key={zone.slug}
                href={
                  profile
                    ? `/customer?zone=${zone.slug}`
                    : `/login?next=${encodeURIComponent(`/customer?zone=${zone.slug}`)}`
                }
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition hover:border-orange-300 hover:bg-orange-50"
              >
                <MapPin className="h-3.5 w-3.5 text-orange-600" />
                <span className="font-semibold">{zone.name}</span>
                {zone.name_te && (
                  <span className="text-slate-500">({zone.name_te})</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
