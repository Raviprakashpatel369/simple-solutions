import { Suspense } from "react";
import Link from "next/link";
import {
  Home,
  PlusCircle,
  CalendarCheck,
  Briefcase,
  UserCheck,
  ShieldAlert,
  Users,
  Settings,
  User,
} from "lucide-react";
import { getCurrentProfile } from "@/lib/auth";

async function BottomNavItems() {
  const { profile } = await getCurrentProfile();

  if (!profile) {
    return (
      <div className="grid grid-cols-4 h-16">
        <Link
          href="/"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <Home className="h-5 w-5 text-orange-600" />
          <span>Services</span>
        </Link>
        <Link
          href="/login?next=/customer"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <PlusCircle className="h-5 w-5 text-slate-500" />
          <span>Book</span>
        </Link>
        <Link
          href="/login?tab=signup&role=handyman"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-emerald-600 active:scale-95"
        >
          <Briefcase className="h-5 w-5 text-emerald-600" />
          <span>Join as Pro</span>
        </Link>
        <Link
          href="/login"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <User className="h-5 w-5 text-slate-500" />
          <span>Account</span>
        </Link>
      </div>
    );
  }

  if (profile.role === "admin") {
    return (
      <div className="grid grid-cols-4 h-16">
        <Link
          href="/admin?tab=bookings"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <ShieldAlert className="h-5 w-5 text-orange-600" />
          <span>Dispatch</span>
        </Link>
        <Link
          href="/admin?tab=handymen"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <Users className="h-5 w-5 text-slate-600" />
          <span>Workers</span>
        </Link>
        <Link
          href="/admin?tab=catalog"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <Settings className="h-5 w-5 text-slate-600" />
          <span>Rates</span>
        </Link>
        <Link
          href="/"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <Home className="h-5 w-5 text-slate-600" />
          <span>Storefront</span>
        </Link>
      </div>
    );
  }

  if (profile.role === "handyman") {
    return (
      <div className="grid grid-cols-4 h-16">
        <Link
          href="/handyman?tab=jobs"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-emerald-600 active:scale-95"
        >
          <Briefcase className="h-5 w-5 text-emerald-600" />
          <span>My Jobs</span>
        </Link>
        <Link
          href="/handyman?tab=open"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-emerald-600 active:scale-95"
        >
          <PlusCircle className="h-5 w-5 text-slate-600" />
          <span>Open Leads</span>
        </Link>
        <Link
          href="/handyman?tab=profile"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-emerald-600 active:scale-95"
        >
          <UserCheck className="h-5 w-5 text-slate-600" />
          <span>KYC &amp; Skills</span>
        </Link>
        <Link
          href="/"
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
        >
          <Home className="h-5 w-5 text-slate-600" />
          <span>Home</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 h-16">
      <Link
        href="/"
        className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
      >
        <Home className="h-5 w-5 text-slate-600" />
        <span>Services</span>
      </Link>
      <Link
        href="/customer?tab=book"
        className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
      >
        <PlusCircle className="h-5 w-5 text-orange-600" />
        <span>Book Now</span>
      </Link>
      <Link
        href="/customer?tab=bookings"
        className="flex flex-col items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-orange-600 active:scale-95"
      >
        <CalendarCheck className="h-5 w-5 text-slate-600" />
        <span>My Bookings</span>
      </Link>
    </div>
  );
}

export function BottomNav() {
  return (
    <nav className="sticky bottom-0 z-40 mt-auto border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <Suspense fallback={<div className="h-16 bg-white" />}>
        <BottomNavItems />
      </Suspense>
    </nav>
  );
}
