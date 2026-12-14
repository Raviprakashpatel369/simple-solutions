"use client";

import { useState } from "react";
import {
  Phone,
  Lock,
  User,
  Mail,
  MapPin,
  Briefcase,
  Home,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type { WarangalZone } from "@/types/database";
import { demoLoginAction, signInAction, signUpAction } from "./actions";

export function LoginForm({
  zones,
  initialTab,
  initialRole,
  nextPath,
  errorMsg,
  noticeMsg,
}: {
  zones: WarangalZone[];
  initialTab: "signin" | "signup";
  initialRole: "customer" | "handyman";
  nextPath: string;
  errorMsg?: string;
  noticeMsg?: string;
}) {
  const [tab, setTab] = useState<"signin" | "signup">(initialTab);
  const [role, setRole] = useState<"customer" | "handyman">(initialRole);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Auth Card */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setTab("signin")}
              className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
                tab === "signin"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Login (లాగిన్)
            </button>
            <button
              type="button"
              onClick={() => setTab("signup")}
              className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition ${
                tab === "signup"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Create Account (కొత్త ఖాతా)
            </button>
          </div>

          {errorMsg && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800 sm:text-sm">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {noticeMsg && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-900 sm:text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{noticeMsg}</span>
            </div>
          )}

          {tab === "signin" ? (
            <form action={signInAction} className="space-y-4">
              <input type="hidden" name="next" value={nextPath} />
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    name="identifier"
                    type="text"
                    required
                    placeholder="e.g. 9876543210 or name@email.com"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    name="password"
                    type="password"
                    required
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
              >
                Login to Simple Solutions
              </button>

              <p className="pt-2 text-center text-xs text-slate-500">
                New in Warangal?{" "}
                <button
                  type="button"
                  onClick={() => setTab("signup")}
                  className="font-semibold text-orange-600 hover:underline"
                >
                  Register as Customer or Handyman
                </button>
              </p>
            </form>
          ) : (
            <form action={signUpAction} className="space-y-4">
              <input type="hidden" name="next" value={nextPath} />
              <input type="hidden" name="role" value={role} />

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Choose Account Type (ఖాతా రకం)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("customer")}
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                      role === "customer"
                        ? "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <Home
                      className={`mb-1.5 h-5 w-5 ${
                        role === "customer" ? "text-orange-600" : "text-slate-500"
                      }`}
                    />
                    <span className="text-sm font-bold text-slate-900">
                      Customer
                    </span>
                    <span className="text-[11px] text-slate-600">
                      Book home repairs • సేవ కావాలి
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole("handyman")}
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                      role === "handyman"
                        ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <Briefcase
                      className={`mb-1.5 h-5 w-5 ${
                        role === "handyman" ? "text-emerald-600" : "text-slate-500"
                      }`}
                    />
                    <span className="text-sm font-bold text-slate-900">
                      Handyman / Pro
                    </span>
                    <span className="text-[11px] text-slate-600">
                      Get local jobs • పని కావాలి
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Full Name (పూర్తి పేరు) *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      name="full_name"
                      type="text"
                      required
                      placeholder="e.g. Kiran Reddy"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    10-Digit Mobile (ఫోన్ నంబర్) *
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      name="phone"
                      type="tel"
                      required
                      maxLength={13}
                      placeholder="e.g. 9876543210"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Your Warangal Area *
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <select
                      name="default_zone"
                      defaultValue="hanamkonda"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    >
                      {zones.map((z) => (
                        <option key={z.slug} value={z.slug}>
                          {z.name} ({z.area_group})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Email (Optional)
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      name="email"
                      type="email"
                      placeholder="Optional email"
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Create Password (min 6 chars) *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    placeholder="Create a simple password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`w-full rounded-xl py-3 text-sm font-semibold text-white shadow-sm transition ${
                  role === "handyman"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-orange-600 hover:bg-orange-700"
                }`}
              >
                {role === "handyman"
                  ? "Register as Warangal Handyman →"
                  : "Create Customer Account →"}
              </button>
            </form>
          )}
        </div>

        {/* Instant 1-Click Demo Personas for MVP Testing */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-sm">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-2.5 py-1 text-[11px] font-semibold text-orange-300">
              <Sparkles className="h-3.5 w-3.5" />
              Instant MVP Test Accounts
            </div>
            <h2 className="text-lg font-bold">
              Test All 3 Warangal Roles in 1 Click
            </h2>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              Pre-seeded accounts in your Supabase database (password:{" "}
              <code className="rounded bg-slate-700 px-1.5 py-0.5 text-orange-200">
                Warangal@123
              </code>
              ) so you can immediately test booking, worker verification, and
              admin dispatch.
            </p>

            <div className="mt-4 space-y-2.5">
              <form action={demoLoginAction}>
                <input type="hidden" name="persona_phone" value="9000000001" />
                <button
                  type="submit"
                  className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-left transition hover:border-orange-400 hover:bg-slate-800"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-orange-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      ADMIN • Warangal HQ
                    </div>
                    <div className="text-xs text-slate-300">
                      Ravi Admin • Phone: 9000000001
                    </div>
                  </div>
                  <span className="rounded-lg bg-orange-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                    Login →
                  </span>
                </button>
              </form>

              <form action={demoLoginAction}>
                <input type="hidden" name="persona_phone" value="9000000002" />
                <button
                  type="submit"
                  className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-left transition hover:border-emerald-400 hover:bg-slate-800"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                      <Briefcase className="h-3.5 w-3.5" />
                      HANDYMAN (Verified Electrician)
                    </div>
                    <div className="text-xs text-slate-300">
                      Ramesh Goud • Hanamkonda • 9000000002
                    </div>
                  </div>
                  <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                    Login →
                  </span>
                </button>
              </form>

              <form action={demoLoginAction}>
                <input type="hidden" name="persona_phone" value="9000000003" />
                <button
                  type="submit"
                  className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-left transition hover:border-amber-400 hover:bg-slate-800"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Briefcase className="h-3.5 w-3.5" />
                      HANDYMAN (Pending Approval)
                    </div>
                    <div className="text-xs text-slate-300">
                      Suresh Kumar • Kazipet Plumber • 9000000003
                    </div>
                  </div>
                  <span className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                    Login →
                  </span>
                </button>
              </form>

              <form action={demoLoginAction}>
                <input type="hidden" name="persona_phone" value="9000000004" />
                <button
                  type="submit"
                  className="flex w-full items-center justify-between rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-left transition hover:border-sky-400 hover:bg-slate-800"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                      <Home className="h-3.5 w-3.5" />
                      CUSTOMER • Subedari
                    </div>
                    <div className="text-xs text-slate-300">
                      Priya Reddy • Phone: 9000000004
                    </div>
                  </div>
                  <span className="rounded-lg bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                    Login →
                  </span>
                </button>
              </form>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-xs text-orange-950">
            <p className="font-bold">Why Mobile + Password for Warangal MVP?</p>
            <p className="mt-1 text-orange-900/80 leading-relaxed">
              Local technicians often don&apos;t use email, and SMS OTP gateways
              cost money + DLT registration. Workers can log in with just their
              10-digit mobile number &amp; password—and your field team can also
              register handymen directly from the Admin HQ!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
