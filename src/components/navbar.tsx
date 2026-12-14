import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, LogOut } from "lucide-react";
import { getCurrentProfile, getRoleHomePath } from "@/lib/auth";

async function TopBarRight() {
  const { profile } = await getCurrentProfile();

  if (!profile) {
    return (
      <Link
        href="/login"
        className="inline-flex h-9 items-center rounded-full bg-slate-900 px-3.5 text-xs font-bold text-white shadow-2xs active:scale-95 transition"
      >
        Login
      </Link>
    );
  }

  const roleBadge =
    profile.role === "admin"
      ? "bg-slate-900 text-orange-300"
      : profile.role === "handyman"
        ? "bg-emerald-100 text-emerald-900"
        : "bg-orange-100 text-orange-900";

  return (
    <div className="flex items-center gap-1.5">
      <Link
        href={getRoleHomePath(profile.role)}
        className={`inline-flex h-8 items-center rounded-full px-2.5 text-[11px] font-bold capitalize ${roleBadge}`}
      >
        {profile.role === "admin" ? "HQ Admin" : profile.role}
      </Link>
      <form action="/auth/signout" method="post">
        <button
          type="submit"
          title="Sign out"
          aria-label="Sign out"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 active:scale-95"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex items-center justify-between px-4 py-2.5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <Image
            src="/logo.svg"
            alt="Simple Solutions Logo"
            width={36}
            height={36}
            priority
            className="h-9 w-9 shrink-0"
          />
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold tracking-tight text-slate-900">
              Simple Solutions
            </div>
            <p className="flex items-center gap-1 truncate text-[11px] font-medium text-slate-500">
              <MapPin className="h-3 w-3 shrink-0 text-orange-600" />
              <span className="truncate">Warangal • Hanamkonda • Kazipet</span>
            </p>
          </div>
        </Link>

        <Suspense
          fallback={
            <div className="h-8 w-16 animate-pulse rounded-full bg-slate-100" />
          }
        >
          <TopBarRight />
        </Suspense>
      </div>
    </header>
  );
}
