import { Suspense } from "react";
import Link from "next/link";
import {
  Wrench,
  MapPin,
  ShieldAlert,
  Briefcase,
  CalendarCheck,
  LogOut,
  UserPlus,
  Home,
} from "lucide-react";
import { getCurrentProfile, getRoleHomePath } from "@/lib/auth";

async function NavbarUserActions() {
  const { profile } = await getCurrentProfile();
  const dashboardHref = getRoleHomePath(profile?.role);

  if (!profile) {
    return (
      <>
        <Link
          href="/login?tab=signup&role=handyman"
          className="hidden items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 sm:inline-flex"
        >
          <Briefcase className="h-3.5 w-3.5" />
          Join as Handyman
        </Link>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:text-sm"
        >
          <UserPlus className="h-4 w-4" />
          Login / Sign Up
        </Link>
      </>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={dashboardHref}
        className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-700 sm:text-sm"
      >
        {profile.role === "admin" ? (
          <>
            <ShieldAlert className="h-4 w-4" />
            <span>Admin HQ</span>
          </>
        ) : profile.role === "handyman" ? (
          <>
            <Briefcase className="h-4 w-4" />
            <span>Worker Portal</span>
          </>
        ) : (
          <>
            <CalendarCheck className="h-4 w-4" />
            <span>My Bookings</span>
          </>
        )}
      </Link>

      <div className="hidden flex-col items-end px-1 text-right lg:flex">
        <span className="text-xs font-semibold leading-tight text-slate-900">
          {profile.full_name || "User"}
        </span>
        <span className="text-[11px] capitalize text-slate-500">
          {profile.role} • {profile.phone || "Warangal"}
        </span>
      </div>

      <form action="/auth/signout" method="post">
        <button
          type="submit"
          title="Sign out"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </form>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 text-white shadow-sm transition group-hover:scale-105">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  Simple Solutions
                </span>
                <span className="hidden rounded-full border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700 sm:inline-block">
                  Warangal
                </span>
              </div>
              <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <MapPin className="h-3 w-3 text-orange-600" />
                Hanamkonda • Kazipet • Warangal
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
          >
            <Home className="h-4 w-4" />
            Services
          </Link>

          <Suspense
            fallback={
              <div className="h-9 w-28 animate-pulse rounded-xl bg-slate-100" />
            }
          >
            <NavbarUserActions />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
