"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Users,
  CalendarClock,
  IndianRupee,
  MessageCircle,
  Phone,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  FileText,
  Settings,
  MapPin,
  Star,
} from "lucide-react";
import type {
  Booking,
  BookingStatus,
  HandymanProfile,
  Profile,
  ServiceCategory,
  TimeSlot,
  VerificationStatus,
  WarangalZone,
} from "@/types/database";
import {
  BOOKING_STATUS_META,
  GOVT_ID_LABELS,
  TIME_SLOT_LABELS,
  VERIFICATION_STATUS_META,
  buildWhatsAppLink,
  formatINR,
} from "@/lib/constants";
import {
  addWarangalZoneAction,
  dispatchBookingAction,
  manualRegisterHandymanAction,
  reviewHandymanAction,
  updateCategoryRateAction,
} from "./actions";

export type AdminHandymanItem = HandymanProfile & {
  profile: Profile | null;
  signedDocUrl: string | null;
};

export type AdminBookingItem = Booking & {
  category: ServiceCategory | null;
  zone: WarangalZone | null;
  customer: Profile | null;
  handyman: Profile | null;
};

export function AdminPortal({
  adminProfile,
  handymen,
  bookings,
  categories,
  zones,
  customerCount,
  initialTab,
  errorMsg,
  noticeMsg,
}: {
  adminProfile: Profile;
  handymen: AdminHandymanItem[];
  bookings: AdminBookingItem[];
  categories: ServiceCategory[];
  zones: WarangalZone[];
  customerCount: number;
  initialTab: "bookings" | "handymen" | "catalog";
  errorMsg?: string;
  noticeMsg?: string;
}) {
  const [tab, setTab] = useState<"bookings" | "handymen" | "catalog">(
    initialTab
  );
  const [bookingFilter, setBookingFilter] = useState<string>("all");

  const pendingWorkers = handymen.filter(
    (h) => h.verification_status === "pending"
  );
  const verifiedWorkers = handymen.filter(
    (h) => h.verification_status === "verified"
  );
  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const completedRevenue = bookings
    .filter((b) => b.status === "completed")
    .reduce((sum, b) => sum + Number(b.final_price ?? b.estimated_price ?? 0), 0);

  const filteredBookings =
    bookingFilter === "all"
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top HQ Banner */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold text-orange-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            WARANGAL OPERATIONS HQ
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
            Simple Solutions Admin Control Center
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Logged in as {adminProfile.full_name} • Verify technicians, onboard
            field workers &amp; dispatch Tricity bookings
          </p>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setTab("handymen")}
          className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-left transition hover:bg-amber-100/70"
        >
          <p className="text-xs font-bold uppercase text-amber-900">
            Pending Worker KYC
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-950">
            {pendingWorkers.length}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-800">
            {verifiedWorkers.length} verified pros active
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("bookings");
            setBookingFilter("pending");
          }}
          className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-left transition hover:bg-orange-100/70"
        >
          <p className="text-xs font-bold uppercase text-orange-900">
            Needs Dispatch
          </p>
          <p className="mt-1 text-2xl font-extrabold text-orange-950">
            {pendingBookings.length}
          </p>
          <p className="mt-0.5 text-[11px] text-orange-800">
            {bookings.length} total bookings
          </p>
        </button>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase text-slate-500">
            Warangal Customers
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {customerCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Across {zones.length} Tricity zones
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs font-bold uppercase text-emerald-900">
            Completed GMV
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-950">
            {formatINR(completedRevenue)}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-800">
            Cash &amp; Direct UPI
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {noticeMsg && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{noticeMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            tab === "bookings"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <CalendarClock className="h-4 w-4" />
          Bookings &amp; Dispatch ({bookings.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("handymen")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            tab === "handymen"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Users className="h-4 w-4" />
          Handymen &amp; Field Onboarding ({handymen.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("catalog")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            tab === "catalog"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Settings className="h-4 w-4" />
          Rate Card &amp; Warangal Zones
        </button>
      </div>

      {/* TAB 1: BOOKINGS & DISPATCH */}
      {tab === "bookings" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {["all", "pending", "assigned", "accepted", "in_progress", "completed", "cancelled"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setBookingFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    bookingFilter === st
                      ? "bg-orange-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              )
            )}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No bookings matching this filter.
            </div>
          ) : (
            filteredBookings.map((b) => {
              const statusKey = (b.status as BookingStatus) || "pending";
              const statusMeta =
                BOOKING_STATUS_META[statusKey] ?? BOOKING_STATUS_META.pending;

              return (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-orange-600">
                          {b.booking_code}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
                          {b.category?.name ?? "Service"}
                        </span>
                        <span className="text-xs text-slate-500">
                          📍 {b.zone?.name ?? b.zone_slug}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {b.issue_title}
                      </h3>
                      {b.issue_description && (
                        <p className="mt-0.5 text-xs text-slate-600">
                          {b.issue_description}
                        </p>
                      )}
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 sm:grid-cols-3">
                    <div>
                      <span className="text-slate-500">Customer:</span>{" "}
                      <strong>{b.customer?.full_name ?? "Customer"}</strong> (
                      <a
                        href={`tel:${b.customer_phone}`}
                        className="font-semibold text-orange-600 hover:underline"
                      >
                        {b.customer_phone}
                      </a>
                      )
                    </div>
                    <div>
                      <span className="text-slate-500">Slot:</span>{" "}
                      <strong>
                        {b.preferred_date} •{" "}
                        {TIME_SLOT_LABELS[b.preferred_slot as TimeSlot]?.label ??
                          b.preferred_slot}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Address:</span>{" "}
                      <strong>
                        {b.address_line}
                        {b.landmark ? ` (${b.landmark})` : ""}
                      </strong>
                    </div>
                  </div>

                  {/* Admin Dispatch Form */}
                  <form
                    action={dispatchBookingAction}
                    className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-12 sm:items-end"
                  >
                    <input type="hidden" name="booking_id" value={b.id} />

                    <div className="sm:col-span-4">
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Assign Verified Handyman
                      </label>
                      <select
                        name="handyman_id"
                        defaultValue={b.handyman_id ?? ""}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                      >
                        <option value="">-- Unassigned --</option>
                        {verifiedWorkers.map((hw) => {
                          const matchesZone = hw.service_zones.includes(
                            b.zone_slug
                          );
                          const matchesSkill =
                            b.category &&
                            hw.skill_slugs.includes(b.category.slug);
                          const tag = [
                            matchesSkill ? "★Skill" : "",
                            matchesZone ? "📍Zone" : "",
                            hw.is_available ? "Online" : "Offline",
                          ]
                            .filter(Boolean)
                            .join(" ");

                          return (
                            <option key={hw.user_id} value={hw.user_id}>
                              {hw.profile?.full_name ?? "Worker"} ({tag})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Status
                      </label>
                      <select
                        name="status"
                        defaultValue={b.status}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                      >
                        <option value="pending">Pending</option>
                        <option value="assigned">Assigned</option>
                        <option value="accepted">Accepted</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-bold uppercase text-slate-600">
                        Final ₹
                      </label>
                      <input
                        name="final_price"
                        type="number"
                        min={0}
                        placeholder={String(b.estimated_price)}
                        defaultValue={b.final_price ?? ""}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                      />
                    </div>

                    <div className="sm:col-span-3 flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-orange-600 transition"
                      >
                        Save Dispatch
                      </button>

                      {b.handyman?.phone && (
                        <a
                          href={buildWhatsAppLink(
                            b.handyman.phone,
                            `🔧 *Simple Solutions Warangal Job Alert*\nBooking: *${b.booking_code}*\nService: ${b.category?.name}\nIssue: ${b.issue_title}\nArea: ${b.zone?.name ?? b.zone_slug}\nAddress: ${b.address_line} ${b.landmark ? `(Near ${b.landmark})` : ""}\nCustomer: ${b.customer?.full_name ?? "Customer"} (${b.customer_phone})\nSlot: ${b.preferred_date} (${TIME_SLOT_LABELS[b.preferred_slot as TimeSlot]?.label ?? b.preferred_slot})`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Send Job Details on WhatsApp to Handyman"
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WA
                        </a>
                      )}
                    </div>
                  </form>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: HANDYMEN APPROVALS & MANUAL FIELD ONBOARDING */}
      {tab === "handymen" && (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Manual Field Onboarding Form */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-800">
                <UserPlus className="h-5 w-5" />
                <h2 className="text-base font-bold text-slate-900">
                  Register Handyman Manually
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                For field onboarding over phone/in-person. Creates a verified
                worker account immediately.
              </p>

              <form
                action={manualRegisterHandymanAction}
                className="mt-4 space-y-3"
              >
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Technician Full Name *
                  </label>
                  <input
                    name="full_name"
                    type="text"
                    required
                    placeholder="e.g. Raju Yadav"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    required
                    placeholder="e.g. 9849012345"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Primary Skill *
                    </label>
                    <select
                      name="primary_skill"
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    >
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Base Zone *
                    </label>
                    <select
                      name="primary_zone"
                      className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                    >
                      {zones.map((z) => (
                        <option key={z.slug} value={z.slug}>
                          {z.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Exp (Years)
                    </label>
                    <input
                      name="experience_years"
                      type="number"
                      min={0}
                      defaultValue={4}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Aadhaar Last 4
                    </label>
                    <input
                      name="govt_id_last4"
                      type="text"
                      maxLength={4}
                      placeholder="1234"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Temporary Login Password
                  </label>
                  <input
                    name="temp_password"
                    type="text"
                    defaultValue="Warangal@123"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Create &amp; Auto-Verify Handyman →
                </button>
              </form>
            </div>
          </div>

          {/* Right: Handyman Applications & Directory */}
          <div className="lg:col-span-8 space-y-4">
            {handymen.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No handymen registered yet.
              </div>
            ) : (
              handymen.map((hw) => {
                const vKey =
                  (hw.verification_status as VerificationStatus) || "pending";
                const vMeta =
                  VERIFICATION_STATUS_META[vKey] ??
                  VERIFICATION_STATUS_META.pending;

                return (
                  <div
                    key={hw.user_id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            {hw.profile?.full_name ?? "Technician"}
                          </h3>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${vMeta.badgeClass}`}
                          >
                            {vMeta.label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Phone:{" "}
                          <strong>{hw.profile?.phone || hw.whatsapp_number}</strong>{" "}
                          • {hw.experience_years} yrs exp •{" "}
                          {hw.completed_jobs_count} jobs •{" "}
                          <span className="inline-flex items-center gap-0.5 font-semibold text-amber-700">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                            {Number(hw.rating_avg) > 0
                              ? Number(hw.rating_avg).toFixed(1)
                              : "New"}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {hw.profile?.phone && (
                          <>
                            <a
                              href={`tel:${hw.profile.phone}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              Call
                            </a>
                            <a
                              href={buildWhatsAppLink(
                                hw.whatsapp_number || hw.profile.phone,
                                `Namaste ${hw.profile.full_name}, this is Simple Solutions Warangal Admin team regarding your technician profile.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              WhatsApp
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    {hw.bio && (
                      <p className="mt-2 text-xs text-slate-600">{hw.bio}</p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
                      {hw.skill_slugs.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-md bg-orange-50 px-2 py-0.5 font-semibold text-orange-800 border border-orange-200"
                        >
                          🔧 {sk}
                        </span>
                      ))}
                      {hw.service_zones.map((zn) => (
                        <span
                          key={zn}
                          className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700"
                        >
                          📍 {zn}
                        </span>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">
                      <span>
                        KYC:{" "}
                        <strong>
                          {GOVT_ID_LABELS[hw.govt_id_type] ?? hw.govt_id_type}
                        </strong>{" "}
                        {hw.govt_id_last4
                          ? `(ending •••• ${hw.govt_id_last4})`
                          : "(No digits entered)"}
                        {hw.upi_id ? ` • UPI: ${hw.upi_id}` : ""}
                      </span>

                      {hw.signedDocUrl ? (
                        <a
                          href={hw.signedDocUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-orange-600 hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Inspect Uploaded ID Proof ↗
                        </a>
                      ) : (
                        <span className="text-slate-400">
                          No ID file uploaded
                        </span>
                      )}
                    </div>

                    {/* Verification Action Controls */}
                    <form
                      action={reviewHandymanAction}
                      className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
                    >
                      <input
                        type="hidden"
                        name="handyman_user_id"
                        value={hw.user_id}
                      />
                      <input
                        name="admin_notes"
                        type="text"
                        defaultValue={hw.admin_notes}
                        placeholder="Verification note (optional)..."
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="submit"
                          name="decision"
                          value="verified"
                          className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          ✓ Verify
                        </button>
                        <button
                          type="submit"
                          name="decision"
                          value="rejected"
                          className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
                        >
                          Request Changes
                        </button>
                        {vKey === "verified" && (
                          <button
                            type="submit"
                            name="decision"
                            value="suspended"
                            className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                          >
                            Pause
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: RATE CARD & WARANGAL ZONES */}
      {tab === "catalog" && (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              Service Categories &amp; Warangal Rate Card
            </h2>
            {categories.map((cat) => (
              <form
                key={cat.id}
                action={updateCategoryRateAction}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <input type="hidden" name="category_id" value={cat.id} />
                <div className="min-w-[180px]">
                  <p className="text-sm font-bold text-slate-900">
                    {cat.name}{" "}
                    <span className="text-xs font-normal text-orange-700">
                      ({cat.name_te})
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500">{cat.slug}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500">
                      Visit Fee (₹)
                    </label>
                    <div className="relative">
                      <IndianRupee className="pointer-events-none absolute left-2 top-2 h-3 w-3 text-slate-400" />
                      <input
                        name="visit_charge"
                        type="number"
                        min={0}
                        defaultValue={cat.visit_charge}
                        className="w-24 rounded-lg border border-slate-300 py-1 pl-6 pr-2 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500">
                      Starts At (₹)
                    </label>
                    <div className="relative">
                      <IndianRupee className="pointer-events-none absolute left-2 top-2 h-3 w-3 text-slate-400" />
                      <input
                        name="starting_price"
                        type="number"
                        min={0}
                        defaultValue={cat.starting_price}
                        className="w-24 rounded-lg border border-slate-300 py-1 pl-6 pr-2 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500">
                      Status
                    </label>
                    <select
                      name="is_active"
                      defaultValue={cat.is_active ? "true" : "false"}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold"
                    >
                      <option value="true">Active</option>
                      <option value="false">Hidden</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="mt-3.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-600"
                  >
                    Update
                  </button>
                </div>
              </form>
            ))}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-orange-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Add New Warangal Locality
                </h2>
              </div>

              <form action={addWarangalZoneAction} className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Locality Name (English) *
                  </label>
                  <input
                    name="name"
                    type="text"
                    required
                    placeholder="e.g. Mulugu Road & Paidipally"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Telugu Label (Optional)
                  </label>
                  <input
                    name="name_te"
                    type="text"
                    placeholder="e.g. ములుగు రోడ్"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tricity Cluster
                  </label>
                  <select
                    name="area_group"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="Hanamkonda">Hanamkonda</option>
                    <option value="Warangal">Warangal</option>
                    <option value="Kazipet">Kazipet</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-orange-600 py-2.5 text-xs font-bold text-white hover:bg-orange-700"
                >
                  Add Locality Zone
                </button>
              </form>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="mb-2 text-xs font-bold text-slate-700">
                  Active Zones ({zones.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {zones.map((z) => (
                    <span
                      key={z.slug}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {z.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
