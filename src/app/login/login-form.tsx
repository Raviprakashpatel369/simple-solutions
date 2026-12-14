"use client";

import { useState } from "react";
import {
  Phone,
  Lock,
  User,
  Mail,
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
    <div className="px-4 py-5 space-y-5">
      {/* Main Mobile Auth Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        {/* Segmented Control */}
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab("signin")}
            className={`h-10 rounded-lg text-xs font-bold transition ${
              tab === "signin"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600"
            }`}
          >
            Login (లాగిన్)
          </button>
          <button
            type="button"
            onClick={() => setTab("signup")}
            className={`h-10 rounded-lg text-xs font-bold transition ${
              tab === "signup"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600"
            }`}
          >
            New Account (కొత్త ఖాతా)
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {noticeMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{noticeMsg}</span>
          </div>
        )}

        {tab === "signin" ? (
          <form action={signInAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />

            <div>
              <label htmlFor="signin-id" className="app-label">
                10-Digit Mobile Number or Email
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="signin-id"
                  name="identifier"
                  type="text"
                  inputMode="email"
                  autoComplete="username"
                  required
                  placeholder="9876543210 or email"
                  className="app-input app-input-icon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signin-pw" className="app-label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="signin-pw"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="Enter password"
                  className="app-input app-input-icon"
                />
              </div>
            </div>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-xl bg-orange-600 text-sm font-bold text-white shadow-xs active:scale-[0.99] transition"
            >
              Login to Simple Solutions
            </button>

            <p className="pt-1 text-center text-xs text-slate-500">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => setTab("signup")}
                className="font-bold text-orange-600 underline"
              >
                Create one now
              </button>
            </p>
          </form>
        ) : (
          <form action={signUpAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />
            <input type="hidden" name="role" value={role} />

            <div>
              <span className="app-label">I am registering as (ఖాతా రకం)</span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`flex min-w-0 flex-col items-start rounded-xl border p-3 text-left transition ${
                    role === "customer"
                      ? "border-orange-600 bg-orange-50 ring-2 ring-orange-500/20"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <Home
                    className={`mb-1 h-5 w-5 ${
                      role === "customer" ? "text-orange-600" : "text-slate-400"
                    }`}
                  />
                  <span className="text-sm font-bold text-slate-900">
                    Customer
                  </span>
                  <span className="text-[11px] text-slate-600">
                    Book home services
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("handyman")}
                  className={`flex min-w-0 flex-col items-start rounded-xl border p-3 text-left transition ${
                    role === "handyman"
                      ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/20"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <Briefcase
                    className={`mb-1 h-5 w-5 ${
                      role === "handyman"
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }`}
                  />
                  <span className="text-sm font-bold text-slate-900">
                    Handyman
                  </span>
                  <span className="text-[11px] text-slate-600">
                    Get Warangal jobs
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="su-name" className="app-label">
                Full Name (పూర్తి పేరు) *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="su-name"
                  name="full_name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="e.g. Kiran Reddy"
                  className="app-input app-input-icon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="su-phone" className="app-label">
                10-Digit Mobile Number (ఫోన్ నంబర్) *
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="su-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  maxLength={13}
                  placeholder="e.g. 9876543210"
                  className="app-input app-input-icon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="su-zone" className="app-label">
                Your Warangal Locality *
              </label>
              <select
                id="su-zone"
                name="default_zone"
                defaultValue="hanamkonda"
                className="app-select"
              >
                {zones.map((z) => (
                  <option key={z.slug} value={z.slug}>
                    {z.name} ({z.area_group})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="su-pw" className="app-label">
                Create Password (min 6 characters) *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="su-pw"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  className="app-input app-input-icon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="su-email" className="app-label">
                Email Address (Optional)
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-5 w-5 text-slate-400" />
                <input
                  id="su-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Leave blank for mobile-only login"
                  className="app-input app-input-icon"
                />
              </div>
            </div>

            <button
              type="submit"
              className={`flex h-12 w-full items-center justify-center rounded-xl text-sm font-bold text-white shadow-xs active:scale-[0.99] transition ${
                role === "handyman" ? "bg-emerald-600" : "bg-orange-600"
              }`}
            >
              {role === "handyman"
                ? "Register as Warangal Handyman →"
                : "Create Customer Account →"}
            </button>
          </form>
        )}
      </div>

      {/* Compact 1-Tap Demo Switcher */}
      <div className="rounded-2xl bg-slate-900 p-4 text-white">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-orange-300">
          <Sparkles className="h-3.5 w-3.5" />
          1-Tap Demo Test Logins (MVP Preview)
        </div>
        <p className="mt-1 text-[11px] text-slate-300">
          Tap any role below to test the live Warangal workflow immediately:
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <form action={demoLoginAction}>
            <input type="hidden" name="persona_phone" value="9000000001" />
            <button
              type="submit"
              className="flex w-full flex-col items-start rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-left active:scale-[0.98]"
            >
              <span className="flex items-center gap-1 text-xs font-bold text-orange-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin HQ
              </span>
              <span className="mt-0.5 text-[10px] text-slate-300">
                Ravi • 9000000001
              </span>
            </button>
          </form>

          <form action={demoLoginAction}>
            <input type="hidden" name="persona_phone" value="9000000002" />
            <button
              type="submit"
              className="flex w-full flex-col items-start rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-left active:scale-[0.98]"
            >
              <span className="flex items-center gap-1 text-xs font-bold text-emerald-300">
                <Briefcase className="h-3.5 w-3.5" />
                Verified Pro
              </span>
              <span className="mt-0.5 text-[10px] text-slate-300">
                Ramesh (Electrician)
              </span>
            </button>
          </form>

          <form action={demoLoginAction}>
            <input type="hidden" name="persona_phone" value="9000000003" />
            <button
              type="submit"
              className="flex w-full flex-col items-start rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-left active:scale-[0.98]"
            >
              <span className="flex items-center gap-1 text-xs font-bold text-amber-300">
                <Briefcase className="h-3.5 w-3.5" />
                Pending Pro
              </span>
              <span className="mt-0.5 text-[10px] text-slate-300">
                Suresh (Plumber)
              </span>
            </button>
          </form>

          <form action={demoLoginAction}>
            <input type="hidden" name="persona_phone" value="9000000004" />
            <button
              type="submit"
              className="flex w-full flex-col items-start rounded-xl border border-slate-700 bg-slate-800 p-2.5 text-left active:scale-[0.98]"
            >
              <span className="flex items-center gap-1 text-xs font-bold text-sky-300">
                <Home className="h-3.5 w-3.5" />
                Customer
              </span>
              <span className="mt-0.5 text-[10px] text-slate-300">
                Priya • Subedari
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
