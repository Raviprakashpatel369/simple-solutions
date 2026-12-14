"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  Star,
  PlusCircle,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ShieldCheck,
} from "lucide-react";
import type {
  Booking,
  BookingReview,
  BookingStatus,
  Profile,
  ServiceCategory,
  TimeSlot,
  WarangalZone,
} from "@/types/database";
import { CategoryIcon } from "@/components/category-icon";
import {
  BOOKING_STATUS_META,
  TIME_SLOT_LABELS,
  buildWhatsAppLink,
  formatINR,
} from "@/lib/constants";
import {
  cancelBookingAction,
  createBookingAction,
  submitReviewAction,
} from "./actions";

export type EnrichedCustomerBooking = Booking & {
  category: ServiceCategory | null;
  zone: WarangalZone | null;
  handyman: {
    full_name: string;
    phone: string;
    rating_avg?: number;
  } | null;
  review: BookingReview | null;
};

export function CustomerPortal({
  profile,
  categories,
  zones,
  bookings,
  initialCategorySlug,
  initialZoneSlug,
  todayIso,
  errorMsg,
  noticeMsg,
}: {
  profile: Profile;
  categories: ServiceCategory[];
  zones: WarangalZone[];
  bookings: EnrichedCustomerBooking[];
  initialCategorySlug?: string;
  initialZoneSlug?: string;
  todayIso: string;
  errorMsg?: string;
  noticeMsg?: string;
}) {
  const preselectedCategory =
    categories.find((c) => c.slug === initialCategorySlug) ?? categories[0];

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    preselectedCategory?.id ?? ""
  );

  const activeCategory =
    categories.find((c) => c.id === selectedCategoryId) ?? categories[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Namaste, {profile.full_name || "Customer"}
          </h1>
          <p className="text-sm text-slate-600">
            Book a verified Warangal handyman or track your active requests
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-900">
          <ShieldCheck className="h-4 w-4 text-orange-600" />
          Pay Cash / UPI Only After Inspection or Service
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

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Book a Service Form */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-orange-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Book a Service (కొత్త బుకింగ్)
              </h2>
            </div>

            <form action={createBookingAction} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Service Category *
                </label>
                <select
                  name="category_id"
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.name_te}) — Starts{" "}
                      {formatINR(cat.starting_price)}
                    </option>
                  ))}
                </select>
                {activeCategory && (
                  <div className="mt-2 flex items-center justify-between rounded-xl bg-orange-50/80 px-3 py-2 text-xs text-orange-950 border border-orange-100">
                    <span>
                      Visit / Inspection:{" "}
                      <strong>{formatINR(activeCategory.visit_charge)}</strong>
                    </span>
                    <span>
                      Typical Job:{" "}
                      <strong>
                        {formatINR(activeCategory.starting_price)}+
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  What needs fixing? (సమస్య ఏమిటి?) *
                </label>
                <input
                  name="issue_title"
                  type="text"
                  required
                  placeholder="e.g. Ceiling fan not spinning / Kitchen tap leaking"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Additional Details (Optional)
                </label>
                <textarea
                  name="issue_description"
                  rows={2}
                  placeholder="Share brand/model or if spare parts are needed..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Warangal Zone *
                  </label>
                  <select
                    name="zone_slug"
                    defaultValue={
                      initialZoneSlug || profile.default_zone || "hanamkonda"
                    }
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  >
                    {zones.map((z) => (
                      <option key={z.slug} value={z.slug}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Contact Mobile *
                  </label>
                  <input
                    name="customer_phone"
                    type="tel"
                    required
                    defaultValue={profile.phone}
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  House / Flat / Street Address *
                </label>
                <input
                  name="address_line"
                  type="text"
                  required
                  defaultValue={profile.default_address}
                  placeholder="e.g. H.No 2-5-88, Flat 202, Teachers Colony"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Nearby Landmark (ల్యాండ్‌మార్క్)
                </label>
                <input
                  name="landmark"
                  type="text"
                  placeholder="e.g. Near Subedari Post Office / Opp NIT Gate"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Preferred Date *
                  </label>
                  <input
                    name="preferred_date"
                    type="date"
                    required
                    min={todayIso}
                    defaultValue={todayIso}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Preferred Time Slot *
                  </label>
                  <select
                    name="preferred_slot"
                    defaultValue="morning_9_12"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                  >
                    {(Object.keys(TIME_SLOT_LABELS) as TimeSlot[]).map((slot) => (
                      <option key={slot} value={slot}>
                        {TIME_SLOT_LABELS[slot].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
              >
                Confirm Booking Request →
              </button>
            </form>
          </div>
        </div>

        {/* Right: Active & Past Bookings */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              My Bookings ({bookings.length})
            </h2>
          </div>

          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Calendar className="mx-auto h-10 w-10 text-slate-400" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                No bookings yet
              </h3>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Use the form on the left to request your first home service in
                Warangal.
              </p>
            </div>
          ) : (
            bookings.map((b) => {
              const statusKey = (b.status as BookingStatus) || "pending";
              const statusMeta =
                BOOKING_STATUS_META[statusKey] ?? BOOKING_STATUS_META.pending;
              const slotLabel =
                TIME_SLOT_LABELS[b.preferred_slot as TimeSlot]?.label ??
                b.preferred_slot;

              return (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                        <CategoryIcon
                          name={b.category?.icon_name ?? "wrench"}
                          className="h-5 w-5"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-500">
                            {b.booking_code}
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            {b.category?.name ?? "Home Service"}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">
                          {b.issue_title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  {b.issue_description && (
                    <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                      {b.issue_description}
                    </p>
                  )}

                  {/* Step Progress Bar */}
                  {statusKey !== "cancelled" && (
                    <div className="mt-4 grid grid-cols-4 gap-1.5">
                      {[
                        { step: 1, label: "Requested" },
                        { step: 2, label: "Assigned" },
                        { step: 3, label: "In Progress" },
                        { step: 4, label: "Completed" },
                      ].map((s) => (
                        <div key={s.step}>
                          <div
                            className={`h-1.5 rounded-full ${
                              statusMeta.step >= s.step
                                ? "bg-emerald-500"
                                : "bg-slate-200"
                            }`}
                          />
                          <p
                            className={`mt-1 text-[10px] font-semibold ${
                              statusMeta.step >= s.step
                                ? "text-slate-800"
                                : "text-slate-400"
                            }`}
                          >
                            {s.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 grid gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 sm:grid-cols-2">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>{b.preferred_date}</span>
                      <span>•</span>
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{slotLabel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                      <span className="truncate">
                        {b.zone?.name ?? b.zone_slug} — {b.address_line}
                        {b.landmark ? ` (${b.landmark})` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Price & Assigned Handyman Info */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <div className="text-xs text-slate-600">
                      {b.final_price !== null ? (
                        <span>
                          Final Bill:{" "}
                          <strong className="text-sm text-slate-900">
                            {formatINR(b.final_price)}
                          </strong>{" "}
                          ({b.payment_status === "paid" ? "Paid" : "Pay via Cash/UPI"})
                        </span>
                      ) : (
                        <span>
                          Estimated Starting:{" "}
                          <strong className="text-slate-900">
                            {formatINR(b.estimated_price)}
                          </strong>
                        </span>
                      )}
                    </div>

                    {b.handyman ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="text-right text-xs">
                          <span className="font-bold text-slate-900">
                            {b.handyman.full_name}
                          </span>
                          {b.handyman.rating_avg ? (
                            <span className="ml-1.5 inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                              {Number(b.handyman.rating_avg).toFixed(1)}
                            </span>
                          ) : null}
                        </div>

                        {b.handyman.phone && (
                          <>
                            <a
                              href={`tel:${b.handyman.phone}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Phone className="h-3.5 w-3.5 text-slate-600" />
                              Call
                            </a>
                            <a
                              href={buildWhatsAppLink(
                                b.handyman.phone,
                                `Namaste ${b.handyman.full_name}, regarding my Simple Solutions Warangal booking ${b.booking_code} (${b.issue_title}).`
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
                    ) : statusKey === "pending" ? (
                      <span className="text-xs font-medium text-amber-700">
                        Matching a verified Warangal handyman...
                      </span>
                    ) : null}
                  </div>

                  {/* Cancel Option while Pending */}
                  {statusKey === "pending" && (
                    <div className="mt-3 flex justify-end">
                      <form action={cancelBookingAction}>
                        <input type="hidden" name="booking_id" value={b.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel Request
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Rating Form once Completed */}
                  {statusKey === "completed" && b.handyman_id && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                      {b.review ? (
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1 font-bold text-amber-900">
                            <span>Your Rating:</span>
                            {Array.from({ length: b.review.rating }).map(
                              (_, idx) => (
                                <Star
                                  key={idx}
                                  className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                                />
                              )
                            )}
                          </div>
                          {b.review.comment && (
                            <span className="italic text-slate-600">
                              &ldquo;{b.review.comment}&rdquo;
                            </span>
                          )}
                        </div>
                      ) : (
                        <form
                          action={submitReviewAction}
                          className="flex flex-col gap-2 sm:flex-row sm:items-center"
                        >
                          <input type="hidden" name="booking_id" value={b.id} />
                          <input
                            type="hidden"
                            name="handyman_id"
                            value={b.handyman_id}
                          />
                          <select
                            name="rating"
                            defaultValue="5"
                            className="rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                          >
                            <option value="5">★★★★★ (5 - Excellent)</option>
                            <option value="4">★★★★☆ (4 - Good)</option>
                            <option value="3">★★★☆☆ (3 - Okay)</option>
                            <option value="2">★★☆☆☆ (2 - Poor)</option>
                            <option value="1">★☆☆☆☆ (1 - Bad)</option>
                          </select>
                          <input
                            name="comment"
                            type="text"
                            placeholder="Share feedback on the technician's work..."
                            className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          >
                            Submit Rating
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
