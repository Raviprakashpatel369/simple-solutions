"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  Upload,
  Star,
  AlertCircle,
  FileCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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
  claimOpenBookingAction,
  saveHandymanOnboardingAction,
  toggleAvailabilityAction,
  updateJobProgressAction,
} from "./actions";

export type EnrichedWorkerBooking = Booking & {
  category: ServiceCategory | null;
  zone: WarangalZone | null;
  customer_name: string;
};

export function HandymanPortal({
  profile,
  handyman,
  categories,
  zones,
  myJobs,
  openJobs,
  signedDocUrl,
  initialTab,
  errorMsg,
  noticeMsg,
}: {
  profile: Profile;
  handyman: HandymanProfile;
  categories: ServiceCategory[];
  zones: WarangalZone[];
  myJobs: EnrichedWorkerBooking[];
  openJobs: EnrichedWorkerBooking[];
  signedDocUrl: string | null;
  initialTab: "jobs" | "open" | "profile";
  errorMsg?: string;
  noticeMsg?: string;
}) {
  const needsOnboarding =
    handyman.skill_slugs.length === 0 || handyman.service_zones.length === 0;

  const [tab, setTab] = useState<"jobs" | "open" | "profile">(
    needsOnboarding ? "profile" : initialTab
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    handyman.skill_slugs
  );
  const [selectedZones, setSelectedZones] = useState<string[]>(
    handyman.service_zones
  );
  const [uploadedDocPath, setUploadedDocPath] = useState<string>(
    handyman.id_document_path ?? ""
  );
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  const verificationKey =
    (handyman.verification_status as VerificationStatus) || "pending";
  const verificationMeta =
    VERIFICATION_STATUS_META[verificationKey] ??
    VERIFICATION_STATUS_META.pending;

  const isVerified = verificationKey === "verified";

  function toggleSkill(slug: string) {
    setSelectedSkills((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleZone(slug: string) {
    setSelectedZones((prev) =>
      prev.includes(slug) ? prev.filter((z) => z !== slug) : [...prev, slug]
    );
  }

  async function handleIdUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadMsg("File must be under 5 MB.");
      return;
    }

    try {
      setUploading(true);
      setUploadMsg("Uploading ID proof...");
      const supabase = createClient();
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const filePath = `${profile.id}/govt-id-${Date.now()}.${ext}`;

      const { error } = await supabase.storage
        .from("handyman-docs")
        .upload(filePath, file, { upsert: true });

      if (error) {
        setUploadMsg(`Upload failed: ${error.message}`);
        return;
      }

      setUploadedDocPath(filePath);
      setUploadMsg("Uploaded! Tap 'Save Onboarding Profile' below.");
    } finally {
      setUploading(false);
    }
  }

  const totalEarnings = myJobs
    .filter((j) => j.status === "completed")
    .reduce((acc, j) => acc + Number(j.final_price ?? j.estimated_price ?? 0), 0);

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Compact Worker Status Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold text-slate-900">
              {profile.full_name || "Warangal Technician"}
            </h1>
            <span
              className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${verificationMeta.badgeClass}`}
            >
              {verificationMeta.label}
            </span>
          </div>

          <form action={toggleAvailabilityAction}>
            <input
              type="hidden"
              name="next_available"
              value={handyman.is_available ? "false" : "true"}
            />
            <button
              type="submit"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold active:scale-95 transition ${
                handyman.is_available
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-slate-300 bg-slate-100 text-slate-600"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  handyman.is_available ? "bg-emerald-500" : "bg-slate-400"
                }`}
              />
              {handyman.is_available ? "ONLINE" : "OFFLINE"}
            </button>
          </form>
        </div>

        {/* 3 Compact Stat Tiles */}
        <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
          <div className="rounded-xl bg-slate-50 p-2">
            <p className="text-[10px] font-bold uppercase text-slate-500">
              Done
            </p>
            <p className="text-sm font-extrabold text-slate-900">
              {handyman.completed_jobs_count}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2">
            <p className="text-[10px] font-bold uppercase text-slate-500">
              Rating
            </p>
            <p className="flex items-center justify-center gap-0.5 text-sm font-extrabold text-slate-900">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
              {Number(handyman.rating_avg) > 0
                ? Number(handyman.rating_avg).toFixed(1)
                : "New"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-2">
            <p className="text-[10px] font-bold uppercase text-slate-500">
              Earned
            </p>
            <p className="text-sm font-extrabold text-emerald-700">
              {formatINR(totalEarnings)}
            </p>
          </div>
        </div>

        {!isVerified && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-950">
            <p className="font-bold">
              {needsOnboarding
                ? "Complete your Skills, Zones & ID below so Admin can verify you."
                : "Profile submitted! Admin verification unlocks open Warangal leads."}
            </p>
            {handyman.admin_notes && (
              <p className="mt-1 font-semibold text-rose-800">
                Note: {handyman.admin_notes}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 3-Tab Mobile Switcher */}
      <div className="grid grid-cols-3 rounded-xl bg-slate-200/80 p-1">
        <button
          type="button"
          onClick={() => setTab("jobs")}
          className={`h-10 rounded-lg text-xs font-bold transition ${
            tab === "jobs"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-600"
          }`}
        >
          My Jobs ({myJobs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("open")}
          className={`h-10 rounded-lg text-xs font-bold transition ${
            tab === "open"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-600"
          }`}
        >
          Open ({openJobs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`h-10 rounded-lg text-xs font-bold transition ${
            tab === "profile"
              ? "bg-white text-slate-900 shadow-2xs"
              : "text-slate-600"
          }`}
        >
          KYC &amp; Skills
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

      {/* TAB: MY ASSIGNED JOBS */}
      {tab === "jobs" && (
        <div className="space-y-3.5">
          {myJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              No assigned jobs right now.{" "}
              {isVerified && (
                <button
                  type="button"
                  onClick={() => setTab("open")}
                  className="mt-2 block w-full font-bold text-emerald-700 underline"
                >
                  Check Open Warangal Requests →
                </button>
              )}
            </div>
          ) : (
            myJobs.map((job) => {
              const statusKey = (job.status as BookingStatus) || "assigned";
              const statusMeta =
                BOOKING_STATUS_META[statusKey] ?? BOOKING_STATUS_META.assigned;

              return (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] font-bold text-orange-600">
                        {job.booking_code} • {job.category?.name}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">
                        {job.issue_title}
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  {job.issue_description && (
                    <p className="text-xs text-slate-600">
                      {job.issue_description}
                    </p>
                  )}

                  <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                    <div className="flex items-start gap-1.5 font-semibold text-slate-900">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-600" />
                      <span>
                        {job.zone?.name ?? job.zone_slug}: {job.address_line}
                        {job.landmark ? ` (Near ${job.landmark})` : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>
                        {job.preferred_date} •{" "}
                        {TIME_SLOT_LABELS[job.preferred_slot as TimeSlot]
                          ?.label ?? job.preferred_slot}
                      </span>
                    </div>
                  </div>

                  {/* Customer Contact Actions */}
                  <div className="space-y-2 border-t border-slate-100 pt-2.5">
                    <div className="text-xs text-slate-600">
                      Customer:{" "}
                      <strong className="text-slate-900">
                        {job.customer_name}
                      </strong>{" "}
                      ({job.customer_phone})
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`tel:${job.customer_phone}`}
                        className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call
                      </a>
                      <a
                        href={buildWhatsAppLink(
                          job.customer_phone,
                          `Namaste ${job.customer_name}, I am ${profile.full_name} from Simple Solutions Warangal for booking ${job.booking_code} (${job.issue_title}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  </div>

                  {/* Job Step Buttons */}
                  {statusKey === "assigned" && (
                    <form action={updateJobProgressAction}>
                      <input type="hidden" name="booking_id" value={job.id} />
                      <input type="hidden" name="next_status" value="accepted" />
                      <button
                        type="submit"
                        className="flex h-11 w-full items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white"
                      >
                        Confirm &amp; Accept Job →
                      </button>
                    </form>
                  )}

                  {statusKey === "accepted" && (
                    <form action={updateJobProgressAction}>
                      <input type="hidden" name="booking_id" value={job.id} />
                      <input
                        type="hidden"
                        name="next_status"
                        value="in_progress"
                      />
                      <button
                        type="submit"
                        className="flex h-11 w-full items-center justify-center rounded-xl bg-purple-600 text-xs font-bold text-white"
                      >
                        Arrived — Start Work →
                      </button>
                    </form>
                  )}

                  {statusKey === "in_progress" && (
                    <form
                      action={updateJobProgressAction}
                      className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3"
                    >
                      <input type="hidden" name="booking_id" value={job.id} />
                      <input type="hidden" name="next_status" value="completed" />

                      <div>
                        <label className="app-label">
                          Final Amount Collected (₹)
                        </label>
                        <input
                          name="final_price"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          required
                          defaultValue={job.estimated_price}
                          className="app-input"
                        />
                      </div>

                      <div>
                        <label className="app-label">Payment Status</label>
                        <select
                          name="payment_status"
                          defaultValue="paid"
                          className="app-select"
                        >
                          <option value="paid">
                            Paid (Cash / UPI Received)
                          </option>
                          <option value="unpaid">Pending Payment</option>
                        </select>
                      </div>

                      <div>
                        <label className="app-label">
                          Work Summary (Optional)
                        </label>
                        <input
                          name="handyman_notes"
                          type="text"
                          placeholder="e.g. Replaced fan regulator"
                          className="app-input"
                        />
                      </div>

                      <button
                        type="submit"
                        className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white"
                      >
                        Mark Job Completed ✓
                      </button>
                    </form>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB: OPEN UNASSIGNED LEADS */}
      {tab === "open" && (
        <div className="space-y-3">
          {!isVerified ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-950 leading-relaxed">
              <strong>Verification Pending:</strong> Open Warangal leads unlock
              as soon as Admin verifies your skills and ID proof.
            </div>
          ) : openJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              No unassigned requests right now. Stay ONLINE for new leads!
            </div>
          ) : (
            openJobs.map((job) => {
              const matchesZone = handyman.service_zones.includes(job.zone_slug);
              const matchesSkill =
                job.category && handyman.skill_slugs.includes(job.category.slug);

              return (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] font-bold text-orange-600">
                        {job.booking_code} • {job.category?.name}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">
                        {job.issue_title}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800">
                      Est. {formatINR(job.estimated_price)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span
                      className={`rounded-md px-2 py-0.5 font-semibold ${
                        matchesZone
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      📍 {job.zone?.name ?? job.zone_slug}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                      🗓 {job.preferred_date}
                    </span>
                    {matchesSkill && (
                      <span className="rounded-md bg-orange-100 px-2 py-0.5 font-semibold text-orange-800">
                        Matches Skill
                      </span>
                    )}
                  </div>

                  <form action={claimOpenBookingAction}>
                    <input type="hidden" name="booking_id" value={job.id} />
                    <button
                      type="submit"
                      className="flex h-11 w-full items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white active:bg-orange-600"
                    >
                      Claim &amp; Accept Job →
                    </button>
                  </form>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB: KYC & SKILLS ONBOARDING FORM */}
      {tab === "profile" && (
        <form
          action={saveHandymanOnboardingAction}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-4"
        >
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Technician Skills &amp; KYC
            </h2>
            <p className="text-xs text-slate-500">
              మీ నైపుణ్యాలు మరియు పని చేసే ప్రాంతాలు
            </p>
          </div>

          <input
            type="hidden"
            name="id_document_path"
            value={uploadedDocPath}
          />
          {selectedSkills.map((s) => (
            <input key={s} type="hidden" name="skill_slugs" value={s} />
          ))}
          {selectedZones.map((z) => (
            <input key={z} type="hidden" name="service_zones" value={z} />
          ))}

          {/* 1. Skills */}
          <div>
            <span className="app-label">1. Tap Your Skills (మీ పనులు) *</span>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => {
                const active = selectedSkills.includes(cat.slug);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleSkill(cat.slug)}
                    className={`flex min-w-0 flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      active
                        ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/20"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <span className="truncate w-full text-xs font-bold text-slate-900">
                      {cat.name}
                    </span>
                    <span className="truncate w-full text-[10px] text-emerald-700">
                      {cat.name_te}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Warangal Zones */}
          <div>
            <span className="app-label">
              2. Warangal Areas You Cover (ప్రాంతాలు) *
            </span>
            <div className="grid grid-cols-2 gap-2">
              {zones.map((zone) => {
                const active = selectedZones.includes(zone.slug);
                return (
                  <button
                    key={zone.slug}
                    type="button"
                    onClick={() => toggleZone(zone.slug)}
                    className={`flex min-w-0 items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                      active
                        ? "border-orange-500 bg-orange-50 font-bold text-orange-950"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <span className="truncate">{zone.name}</span>
                    {active && (
                      <CheckCircle2 className="ml-1 h-3.5 w-3.5 shrink-0 text-orange-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Stacked Full-Width Touch Inputs */}
          <div>
            <label className="app-label">Full Name *</label>
            <input
              name="full_name"
              type="text"
              required
              defaultValue={profile.full_name}
              className="app-input"
            />
          </div>

          <div>
            <label className="app-label">Primary Mobile Number *</label>
            <input
              name="phone"
              type="tel"
              inputMode="numeric"
              required
              defaultValue={profile.phone}
              className="app-input"
            />
          </div>

          <div>
            <label className="app-label">WhatsApp Number</label>
            <input
              name="whatsapp_number"
              type="tel"
              inputMode="numeric"
              defaultValue={handyman.whatsapp_number || profile.phone}
              className="app-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label className="app-label">Experience (Yrs)</label>
              <input
                name="experience_years"
                type="number"
                inputMode="numeric"
                min={0}
                max={60}
                defaultValue={handyman.experience_years}
                className="app-input"
              />
            </div>

            <div className="min-w-0">
              <label className="app-label">ID Last 4 Digits *</label>
              <input
                name="govt_id_last4"
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="4829"
                defaultValue={handyman.govt_id_last4}
                className="app-input"
              />
            </div>
          </div>

          <div>
            <label className="app-label">Government ID Type</label>
            <select
              name="govt_id_type"
              defaultValue={handyman.govt_id_type || "aadhaar"}
              className="app-select"
            >
              {Object.entries(GOVT_ID_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="app-label">UPI ID (PhonePe / GPay)</label>
            <input
              name="upi_id"
              type="text"
              placeholder="e.g. 9876543210@ybl"
              defaultValue={handyman.upi_id}
              className="app-input"
            />
          </div>

          {/* ID Photo Upload */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
            <div>
              <p className="text-xs font-bold text-slate-800">
                Upload Govt ID Photo / PDF
              </p>
              <p className="text-[11px] text-slate-500">
                Private Admin-only verification storage (max 5 MB)
              </p>
            </div>

            {uploadMsg && (
              <p className="text-xs font-semibold text-emerald-700">
                {uploadMsg}
              </p>
            )}

            {signedDocUrl && (
              <a
                href={signedDocUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 underline"
              >
                <FileCheck className="h-3.5 w-3.5" />
                View Uploaded ID Document
              </a>
            )}

            <label className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800 active:bg-slate-100">
              <Upload className="h-4 w-4 text-orange-600" />
              {uploading ? "Uploading..." : "Choose Camera / Gallery Photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={handleIdUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="app-label">Work Bio &amp; Tools</label>
            <textarea
              name="bio"
              rows={2}
              defaultValue={handyman.bio}
              placeholder="e.g. House wiring, MCB, ceiling fan & inverter repair..."
              className="app-textarea"
            />
          </div>

          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white shadow-sm active:scale-[0.99]"
          >
            Save Onboarding Profile
          </button>
        </form>
      )}
    </div>
  );
}
