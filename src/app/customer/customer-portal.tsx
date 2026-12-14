"use client";

import { useState } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  Star,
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

function StarReviewForm({
  bookingId,
  handymanId,
}: {
  bookingId: string;
  handymanId: string;
}) {
  const [rating, setRating] = useState(5);

  return (
    <form action={submitReviewAction} className="space-y-2.5">
      <input type="hidden" name="booking_id" value={bookingId} />
      <input type="hidden" name="handyman_id" value={handymanId} />
      <input type="hidden" name="rating" value={rating} />

      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-amber-950">
          Rate Technician:
        </span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setRating(num)}
              className="p-1 active:scale-110 transition"
            >
              <Star
                className={`h-6 w-6 ${
                  num <= rating
                    ? "fill-amber-400 text-amber-500"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <input
        name="comment"
        type="text"
        placeholder="How was the work? (Optional)"
        className="app-input"
      />

      <button
        type="submit"
        className="flex h-11 w-full items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white active:scale-[0.99]"
      >
        Submit {rating}★ Rating
      </button>
    </form>
  );
}

export function CustomerPortal({
  profile,
  categories,
  zones,
  bookings,
  initialTab,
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
  initialTab: "book" | "bookings";
  initialCategorySlug?: string;
  initialZoneSlug?: string;
  todayIso: string;
  errorMsg?: string;
  noticeMsg?: string;
}) {
  const [tab, setTab] = useState<"book" | "bookings">(initialTab);
  const preselectedCategory =
    categories.find((c) => c.slug === initialCategorySlug) ?? categories[0];

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    preselectedCategory?.id ?? ""
  );
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot>("morning_9_12");

  const activeCategory =
    categories.find((c) => c.id === selectedCategoryId) ?? categories[0];

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Greeting Strip */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900">
            Namaste, {profile.full_name?.split(" ")[0] || "Customer"}
          </h1>
          <p className="text-xs text-slate-500">
            Pay Cash / UPI after service completion
          </p>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Verified Pros
        </div>
      </div>

      {/* Mobile Segmented Switcher */}
      <div className="grid grid-cols-2 rounded-xl bg-slate-200/80 p-1">
        <button
          type="button"
          onClick={() => setTab("book")}
          className={`h-10 rounded-lg text-xs font-bold transition ${
            tab === "book"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-600"
          }`}
        >
          + Book Service
        </button>
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`h-10 rounded-lg text-xs font-bold transition ${
            tab === "bookings"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-600"
          }`}
        >
          My Bookings ({bookings.length})
        </button>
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

      {tab === "book" ? (
        <form
          action={createBookingAction}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-4"
        >
          <input type="hidden" name="category_id" value={selectedCategoryId} />
          <input type="hidden" name="preferred_slot" value={selectedSlot} />

          {/* Visual Tap Chips for Service Category */}
          <div>
            <span className="app-label">1. Choose Service (సేవ ఎంచుకోండి) *</span>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const isSelected = cat.id === selectedCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`flex min-w-0 items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? "border-orange-600 bg-orange-50 ring-2 ring-orange-500/20"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? "bg-orange-600 text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <CategoryIcon name={cat.icon_name} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900">
                        {cat.name}
                      </div>
                      <div className="truncate text-[10px] font-semibold text-orange-700">
                        From {formatINR(cat.starting_price)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeCategory && (
              <div className="mt-2.5 flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-2 text-xs text-orange-950">
                <span>
                  Visit Fee:{" "}
                  <strong>{formatINR(activeCategory.visit_charge)}</strong>
                </span>
                <span>
                  Starts At:{" "}
                  <strong>{formatINR(activeCategory.starting_price)}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Issue Inputs */}
          <div>
            <label htmlFor="bk-issue" className="app-label">
              2. What needs fixing? (సమస్య ఏమిటి?) *
            </label>
            <input
              id="bk-issue"
              name="issue_title"
              type="text"
              required
              placeholder="e.g. Fan regulator replacement / Tap leakage"
              className="app-input"
            />
          </div>

          <div>
            <label htmlFor="bk-desc" className="app-label">
              Extra Notes (Optional)
            </label>
            <textarea
              id="bk-desc"
              name="issue_description"
              rows={2}
              placeholder="Any brand/model or spare parts info..."
              className="app-textarea"
            />
          </div>

          {/* Location & Phone */}
          <div>
            <label htmlFor="bk-zone" className="app-label">
              3. Warangal Locality *
            </label>
            <select
              id="bk-zone"
              name="zone_slug"
              defaultValue={
                initialZoneSlug || profile.default_zone || "hanamkonda"
              }
              required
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
            <label htmlFor="bk-addr" className="app-label">
              House / Flat / Street Address *
            </label>
            <input
              id="bk-addr"
              name="address_line"
              type="text"
              required
              defaultValue={profile.default_address}
              placeholder="e.g. H.No 2-5-88, Flat 202, Teachers Colony"
              className="app-input"
            />
          </div>

          <div>
            <label htmlFor="bk-land" className="app-label">
              Nearby Landmark (ల్యాండ్‌మార్క్)
            </label>
            <input
              id="bk-land"
              name="landmark"
              type="text"
              placeholder="e.g. Near Subedari Post Office / Opp NIT Gate"
              className="app-input"
            />
          </div>

          <div>
            <label htmlFor="bk-phone" className="app-label">
              Contact Mobile Number *
            </label>
            <input
              id="bk-phone"
              name="customer_phone"
              type="tel"
              inputMode="numeric"
              required
              defaultValue={profile.phone}
              placeholder="10-digit mobile number"
              className="app-input"
            />
          </div>

          {/* Date & Tappable Time-Slot Chips */}
          <div>
            <label htmlFor="bk-date" className="app-label">
              4. Preferred Date *
            </label>
            <input
              id="bk-date"
              name="preferred_date"
              type="date"
              required
              min={todayIso}
              defaultValue={todayIso}
              className="app-input"
            />
          </div>

          <div>
            <span className="app-label">5. Preferred Time Slot *</span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TIME_SLOT_LABELS) as TimeSlot[]).map((slot) => {
                const active = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`flex min-w-0 flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      active
                        ? "border-orange-600 bg-orange-50 ring-2 ring-orange-500/20"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900">
                      {TIME_SLOT_LABELS[slot].label}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {TIME_SLOT_LABELS[slot].labelTe}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center rounded-xl bg-orange-600 text-sm font-bold text-white shadow-sm active:scale-[0.99] transition"
          >
            Confirm Booking Request →
          </button>
        </form>
      ) : (
        <div className="space-y-3.5">
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <Calendar className="mx-auto h-9 w-9 text-slate-400" />
              <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                No bookings yet
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Book your first Warangal home service in 30 seconds.
              </p>
              <button
                type="button"
                onClick={() => setTab("book")}
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-orange-600 px-4 text-xs font-bold text-white"
              >
                + Book a Service
              </button>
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
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                        <CategoryIcon
                          name={b.category?.icon_name ?? "wrench"}
                          className="h-5 w-5"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                          <span className="font-mono text-orange-600">
                            {b.booking_code}
                          </span>
                          <span>•</span>
                          <span className="truncate">
                            {b.category?.name ?? "Service"}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold leading-snug text-slate-900">
                          {b.issue_title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  {/* 4-Step Progress Bar */}
                  {statusKey !== "cancelled" && (
                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      {[
                        { step: 1, label: "Booked" },
                        { step: 2, label: "Assigned" },
                        { step: 3, label: "Working" },
                        { step: 4, label: "Done" },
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
                            className={`mt-1 text-[10px] font-bold ${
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

                  <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {b.preferred_date} • {slotLabel}
                      </span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                      <span>
                        <strong>{b.zone?.name ?? b.zone_slug}:</strong>{" "}
                        {b.address_line}
                        {b.landmark ? ` (${b.landmark})` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Price Row */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {b.final_price !== null
                        ? "Final Amount"
                        : "Estimated Starting"}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {formatINR(b.final_price ?? b.estimated_price)}
                    </span>
                  </div>

                  {/* Assigned Handyman Call / WhatsApp Bar */}
                  {b.handyman ? (
                    <div className="rounded-xl border border-slate-200 p-3 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="text-slate-500">Technician: </span>
                          <strong className="text-slate-900">
                            {b.handyman.full_name}
                          </strong>
                        </div>
                        {b.handyman.rating_avg ? (
                          <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                            {Number(b.handyman.rating_avg).toFixed(1)}
                          </span>
                        ) : null}
                      </div>

                      {b.handyman.phone && (
                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={`tel:${b.handyman.phone}`}
                            className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 active:bg-slate-50"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Call Pro
                          </a>
                          <a
                            href={buildWhatsAppLink(
                              b.handyman.phone,
                              `Namaste ${b.handyman.full_name}, regarding my Simple Solutions Warangal booking ${b.booking_code} (${b.issue_title}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white active:bg-emerald-700"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                        </div>
                      )}
                    </div>
                  ) : statusKey === "pending" ? (
                    <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                      <span className="text-xs font-medium text-amber-700">
                        Assigning verified Warangal pro...
                      </span>
                      <form action={cancelBookingAction}>
                        <input type="hidden" name="booking_id" value={b.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      </form>
                    </div>
                  ) : null}

                  {/* Completed Rating Section */}
                  {statusKey === "completed" && b.handyman_id && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                      {b.review ? (
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1 font-bold text-amber-950">
                            <span>Rated:</span>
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
                            <span className="truncate max-w-[180px] italic text-slate-600">
                              &ldquo;{b.review.comment}&rdquo;
                            </span>
                          )}
                        </div>
                      ) : (
                        <StarReviewForm
                          bookingId={b.id}
                          handymanId={b.handyman_id}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
