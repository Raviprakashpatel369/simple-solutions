"use client";

import { useState } from "react";
import {
  ShieldCheck,
  MessageCircle,
  Phone,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  FileText,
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
  initialTab: "bookings" | "handymen" | "onboard" | "catalog";
  errorMsg?: string;
  noticeMsg?: string;
}) {
  const [tab, setTab] = useState<"bookings" | "handymen" | "onboard" | "catalog">(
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
    <div className="px-4 py-4 space-y-4">
      {/* Compact HQ Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold text-orange-300">
            <ShieldCheck className="h-3 w-3" />
            WARANGAL HQ
          </div>
          <h1 className="mt-1 text-lg font-extrabold text-slate-900">
            Admin Operations
          </h1>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {adminProfile.full_name?.split(" ")[0]}
        </span>
      </div>

      {/* 2x2 Mobile KPI Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setTab("handymen")}
          className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-left active:scale-[0.98]"
        >
          <p className="text-[10px] font-bold uppercase text-amber-900">
            Pending KYC
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-amber-950">
            {pendingWorkers.length}
          </p>
          <p className="text-[10px] text-amber-800">
            {verifiedWorkers.length} verified pros
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab("bookings");
            setBookingFilter("pending");
          }}
          className="rounded-2xl border border-orange-200 bg-orange-50/80 p-3 text-left active:scale-[0.98]"
        >
          <p className="text-[10px] font-bold uppercase text-orange-900">
            Unassigned Jobs
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-orange-950">
            {pendingBookings.length}
          </p>
          <p className="text-[10px] text-orange-800">
            {bookings.length} total bookings
          </p>
        </button>

        <div className="rounded-2xl border border-slate-200 bg-white p-3">
          <p className="text-[10px] font-bold uppercase text-slate-500">
            Customers
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-slate-900">
            {customerCount}
          </p>
          <p className="text-[10px] text-slate-500">{zones.length} areas</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3">
          <p className="text-[10px] font-bold uppercase text-emerald-900">
            Completed GMV
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-emerald-950">
            {formatINR(completedRevenue)}
          </p>
          <p className="text-[10px] text-emerald-800">Cash / UPI</p>
        </div>
      </div>

      {/* 4-Tab Mobile Segmented Bar */}
      <div className="grid grid-cols-4 rounded-xl bg-slate-200/80 p-1 text-center">
        {(
          [
            { id: "bookings", label: "Dispatch" },
            { id: "handymen", label: "Workers" },
            { id: "onboard", label: "+ Add Pro" },
            { id: "catalog", label: "Rates" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-9 rounded-lg text-[11px] font-bold transition ${
              tab === item.id
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {noticeMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{noticeMsg}</span>
        </div>
      )}

      {/* TAB 1: DISPATCH BOOKINGS */}
      {tab === "bookings" && (
        <div className="space-y-3.5">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {[
              "all",
              "pending",
              "assigned",
              "accepted",
              "in_progress",
              "completed",
              "cancelled",
            ].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setBookingFilter(st)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold capitalize transition ${
                  bookingFilter === st
                    ? "bg-orange-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600"
                }`}
              >
                {st.replace("_", " ")}
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              No bookings in this status.
            </div>
          ) : (
            filteredBookings.map((b) => {
              const statusKey = (b.status as BookingStatus) || "pending";
              const statusMeta =
                BOOKING_STATUS_META[statusKey] ?? BOOKING_STATUS_META.pending;

              return (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <span className="font-mono text-orange-600">
                          {b.booking_code}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="truncate text-slate-700">
                          {b.category?.name}
                        </span>
                      </div>
                      <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                        {b.issue_title}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                    <div>
                      <strong>{b.customer?.full_name ?? "Customer"}</strong> •{" "}
                      <a
                        href={`tel:${b.customer_phone}`}
                        className="font-bold text-orange-600 underline"
                      >
                        {b.customer_phone}
                      </a>
                    </div>
                    <div>
                      📍 <strong>{b.zone?.name ?? b.zone_slug}:</strong>{" "}
                      {b.address_line}
                      {b.landmark ? ` (${b.landmark})` : ""}
                    </div>
                    <div>
                      🗓 {b.preferred_date} •{" "}
                      {TIME_SLOT_LABELS[b.preferred_slot as TimeSlot]?.label ??
                        b.preferred_slot}
                    </div>
                  </div>

                  {/* Clean Stacked Mobile Dispatch Form */}
                  <form
                    action={dispatchBookingAction}
                    className="space-y-3 border-t border-slate-100 pt-3"
                  >
                    <input type="hidden" name="booking_id" value={b.id} />

                    <div>
                      <label className="app-label">
                        Assign Verified Handyman
                      </label>
                      <select
                        name="handyman_id"
                        defaultValue={b.handyman_id ?? ""}
                        className="app-select"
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

                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="min-w-0">
                        <label className="app-label">Status</label>
                        <select
                          name="status"
                          defaultValue={b.status}
                          className="app-select"
                        >
                          <option value="pending">Pending</option>
                          <option value="assigned">Assigned</option>
                          <option value="accepted">Accepted</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div className="min-w-0">
                        <label className="app-label">Final Bill (₹)</label>
                        <input
                          name="final_price"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          placeholder={String(b.estimated_price)}
                          defaultValue={b.final_price ?? ""}
                          className="app-input"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex h-11 flex-1 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white active:bg-orange-600"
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
                          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white"
                        >
                          <MessageCircle className="h-4 w-4" />
                          WhatsApp Pro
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

      {/* TAB 2: WORKERS DIRECTORY & KYC APPROVALS */}
      {tab === "handymen" && (
        <div className="space-y-3.5">
          {handymen.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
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
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-900">
                        {hw.profile?.full_name ?? "Technician"}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {hw.profile?.phone || hw.whatsapp_number} •{" "}
                        {hw.experience_years} yrs •{" "}
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-700">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                          {Number(hw.rating_avg) > 0
                            ? Number(hw.rating_avg).toFixed(1)
                            : "New"}
                        </span>
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${vMeta.badgeClass}`}
                    >
                      {vMeta.label}
                    </span>
                  </div>

                  {hw.bio && (
                    <p className="text-xs text-slate-600">{hw.bio}</p>
                  )}

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {hw.skill_slugs.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 font-semibold text-orange-800"
                      >
                        🔧 {sk}
                      </span>
                    ))}
                    {hw.service_zones.map((zn) => (
                      <span
                        key={zn}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700"
                      >
                        📍 {zn}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700 space-y-1">
                    <div>
                      KYC:{" "}
                      <strong>
                        {GOVT_ID_LABELS[hw.govt_id_type] ?? hw.govt_id_type}
                      </strong>{" "}
                      {hw.govt_id_last4
                        ? `(•••• ${hw.govt_id_last4})`
                        : "(No digits)"}
                    </div>
                    {hw.signedDocUrl ? (
                      <a
                        href={hw.signedDocUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-orange-600 underline"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Uploaded ID Document ↗
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        No ID file uploaded yet
                      </span>
                    )}
                  </div>

                  {hw.profile?.phone && (
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`tel:${hw.profile.phone}`}
                        className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call
                      </a>
                      <a
                        href={buildWhatsAppLink(
                          hw.whatsapp_number || hw.profile.phone,
                          `Namaste ${hw.profile.full_name}, this is Simple Solutions Warangal Admin team.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  )}

                  <form action={reviewHandymanAction} className="space-y-2.5">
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
                      className="app-input"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="submit"
                        name="decision"
                        value="verified"
                        className="flex h-11 items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white"
                      >
                        ✓ Approve &amp; Verify
                      </button>
                      <button
                        type="submit"
                        name="decision"
                        value="rejected"
                        className="flex h-11 items-center justify-center rounded-xl border border-rose-300 bg-rose-50 text-xs font-bold text-rose-800"
                      >
                        Request Changes
                      </button>
                    </div>
                  </form>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: FIELD MANUAL WORKER ONBOARDING */}
      {tab === "onboard" && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-emerald-600" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Register Handyman Manually
              </h2>
              <p className="text-xs text-slate-500">
                Onboard field technicians over phone or in person
              </p>
            </div>
          </div>

          <form action={manualRegisterHandymanAction} className="space-y-4">
            <div>
              <label className="app-label">Technician Full Name *</label>
              <input
                name="full_name"
                type="text"
                required
                placeholder="e.g. Raju Yadav"
                className="app-input"
              />
            </div>

            <div>
              <label className="app-label">10-Digit Mobile Number *</label>
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                required
                placeholder="e.g. 9849012345"
                className="app-input"
              />
            </div>

            <div>
              <label className="app-label">Primary Skill *</label>
              <select name="primary_skill" className="app-select">
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} ({c.name_te})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="app-label">Primary Warangal Area *</label>
              <select name="primary_zone" className="app-select">
                {zones.map((z) => (
                  <option key={z.slug} value={z.slug}>
                    {z.name} ({z.area_group})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="app-label">Exp (Years)</label>
                <input
                  name="experience_years"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  defaultValue={4}
                  className="app-input"
                />
              </div>
              <div className="min-w-0">
                <label className="app-label">Aadhaar Last 4</label>
                <input
                  name="govt_id_last4"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="1234"
                  className="app-input"
                />
              </div>
            </div>

            <div>
              <label className="app-label">Temporary Login Password</label>
              <input
                name="temp_password"
                type="text"
                defaultValue="Warangal@123"
                className="app-input font-mono"
              />
            </div>

            <button
              type="submit"
              className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-xs"
            >
              Create &amp; Auto-Verify Handyman →
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: RATE CARD & WARANGAL ZONES */}
      {tab === "catalog" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-orange-600" />
              <h2 className="text-sm font-extrabold text-slate-900">
                Add New Warangal Locality ({zones.length} active)
              </h2>
            </div>

            <form action={addWarangalZoneAction} className="space-y-3">
              <div>
                <label className="app-label">Locality Name (English) *</label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Mulugu Road & Paidipally"
                  className="app-input"
                />
              </div>
              <div>
                <label className="app-label">Telugu Name (Optional)</label>
                <input
                  name="name_te"
                  type="text"
                  placeholder="e.g. ములుగు రోడ్"
                  className="app-input"
                />
              </div>
              <div>
                <label className="app-label">Tricity Cluster</label>
                <select name="area_group" className="app-select">
                  <option value="Hanamkonda">Hanamkonda</option>
                  <option value="Warangal">Warangal</option>
                  <option value="Kazipet">Kazipet</option>
                </select>
              </div>
              <button
                type="submit"
                className="flex h-11 w-full items-center justify-center rounded-xl bg-orange-600 text-xs font-bold text-white"
              >
                + Add Warangal Locality
              </button>
            </form>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              Service Rate Card (Visit &amp; Starting ₹)
            </h2>
            {categories.map((cat) => (
              <form
                key={cat.id}
                action={updateCategoryRateAction}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
              >
                <input type="hidden" name="category_id" value={cat.id} />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {cat.name}
                    </p>
                    <p className="text-xs text-orange-700">{cat.name_te}</p>
                  </div>
                  <select
                    name="is_active"
                    defaultValue={cat.is_active ? "true" : "false"}
                    className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold"
                  >
                    <option value="true">Active</option>
                    <option value="false">Hidden</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="min-w-0">
                    <label className="app-label">Visit Fee (₹)</label>
                    <input
                      name="visit_charge"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      defaultValue={cat.visit_charge}
                      className="app-input"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="app-label">Starts At (₹)</label>
                    <input
                      name="starting_price"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      defaultValue={cat.starting_price}
                      className="app-input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex h-10 w-full items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white"
                >
                  Update {cat.name} Pricing
                </button>
              </form>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
