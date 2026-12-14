"use client";

import { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  Upload,
  Star,
  AlertCircle,
  IndianRupee,
  FileCheck,
  UserCheck,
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
  initialTab: "jobs" | "profile";
  errorMsg?: string;
  noticeMsg?: string;
}) {
  const needsOnboarding =
    handyman.skill_slugs.length === 0 || handyman.service_zones.length === 0;

  const [tab, setTab] = useState<"jobs" | "profile">(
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
      setUploadMsg("Uploading ID proof securely...");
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
      setUploadMsg("ID document uploaded! Click 'Save Onboarding Profile' below.");
    } finally {
      setUploading(false);
    }
  }

  const totalEarnings = myJobs
    .filter((j) => j.status === "completed")
    .reduce((acc, j) => acc + Number(j.final_price ?? j.estimated_price ?? 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Worker Banner */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">
                {profile.full_name || "Warangal Technician"}
              </h1>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold ${verificationMeta.badgeClass}`}
              >
                {verificationMeta.label}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Mobile: <strong>{profile.phone || "Not set"}</strong> •{" "}
              {handyman.experience_years} yrs exp •{" "}
              {handyman.service_zones.length} Warangal zones selected
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <form action={toggleAvailabilityAction}>
              <input
                type="hidden"
                name="next_available"
                value={handyman.is_available ? "false" : "true"}
              />
              <button
                type="submit"
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                  handyman.is_available
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                    : "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    handyman.is_available ? "bg-emerald-500" : "bg-slate-400"
                  }`}
                />
                {handyman.is_available
                  ? "ONLINE (Ready for Jobs)"
                  : "OFFLINE (On Break)"}
              </button>
            </form>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">
              Completed Jobs
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              {handyman.completed_jobs_count}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">
              Customer Rating
            </p>
            <p className="mt-1 flex items-center gap-1 text-lg font-extrabold text-slate-900">
              <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
              {Number(handyman.rating_avg) > 0
                ? `${Number(handyman.rating_avg).toFixed(1)} (${handyman.rating_count})`
                : "New"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase text-slate-500">
              Completed Value
            </p>
            <p className="mt-1 flex items-center text-lg font-extrabold text-emerald-700">
              {formatINR(totalEarnings)}
            </p>
          </div>
        </div>

        {/* Admin Feedback Banner if pending or rejected */}
        {!isVerified && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            <p className="font-bold">
              {needsOnboarding
                ? "Step 1: Complete your Skills, Warangal Zones & ID details below so Admin can verify your account."
                : "Your profile is submitted! Once Warangal Admin approves your account, you can claim open customer jobs."}
            </p>
            {handyman.admin_notes && (
              <p className="mt-1 font-medium text-rose-800">
                Admin Note: {handyman.admin_notes}
              </p>
            )}
          </div>
        )}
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
      <div className="mb-6 flex gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("jobs")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            tab === "jobs"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <Briefcase className="h-4 w-4" />
          Jobs &amp; Open Requests ({myJobs.length + openJobs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("profile")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
            tab === "profile"
              ? "bg-slate-900 text-white"
              : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Skills, Zones &amp; ID Verification
        </button>
      </div>

      {tab === "profile" ? (
        <form
          action={saveHandymanOnboardingAction}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Handyman Onboarding &amp; KYC Details
            </h2>
            <p className="text-xs text-slate-600">
              మీ నైపుణ్యాలు మరియు పని చేయగల వరంగల్ ప్రాంతాలను ఎంచుకోండి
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

          {/* Skills Selection */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
              1. Select Your Skills (మీ పనులు) *
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {categories.map((cat) => {
                const active = selectedSkills.includes(cat.slug);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleSkill(cat.slug)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/20"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-sm font-bold text-slate-900">
                      {cat.name}
                    </span>
                    <span className="text-[11px] text-emerald-700">
                      {cat.name_te}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Warangal Zones Selection */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-700">
              2. Warangal Zones You Serve (పని చేసే ప్రాంతాలు) *
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {zones.map((zone) => {
                const active = selectedZones.includes(zone.slug);
                return (
                  <button
                    key={zone.slug}
                    type="button"
                    onClick={() => toggleZone(zone.slug)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? "border-orange-500 bg-orange-50 font-bold text-orange-950"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{zone.name}</span>
                    {active && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-orange-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contact, Experience & UPI */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Full Name *
              </label>
              <input
                name="full_name"
                type="text"
                required
                defaultValue={profile.full_name}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Primary Mobile *
              </label>
              <input
                name="phone"
                type="tel"
                required
                defaultValue={profile.phone}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                WhatsApp Number
              </label>
              <input
                name="whatsapp_number"
                type="tel"
                defaultValue={handyman.whatsapp_number || profile.phone}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Experience (Years)
              </label>
              <input
                name="experience_years"
                type="number"
                min={0}
                max={60}
                defaultValue={handyman.experience_years}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                UPI ID (PhonePe / GPay)
              </label>
              <input
                name="upi_id"
                type="text"
                placeholder="e.g. 9876543210@ybl"
                defaultValue={handyman.upi_id}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Govt ID Type
              </label>
              <select
                name="govt_id_type"
                defaultValue={handyman.govt_id_type || "aadhaar"}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
              >
                {Object.entries(GOVT_ID_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Last 4 Digits of ID *
              </label>
              <input
                name="govt_id_last4"
                type="text"
                maxLength={4}
                placeholder="e.g. 4829"
                defaultValue={handyman.govt_id_last4}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Private ID Document Upload to Supabase Storage */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase text-slate-700">
                  Upload ID Proof Photo / PDF (Private Admin-Only Bucket)
                </p>
                <p className="text-xs text-slate-500">
                  JPG, PNG, WEBP, or PDF up to 5 MB. Stored securely in private
                  Supabase Storage.
                </p>
                {uploadMsg && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    {uploadMsg}
                  </p>
                )}
                {signedDocUrl && (
                  <a
                    href={signedDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
                  >
                    <FileCheck className="h-3.5 w-3.5" />
                    View Currently Uploaded ID Document
                  </a>
                )}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-100">
                <Upload className="h-4 w-4 text-orange-600" />
                {uploading ? "Uploading..." : "Choose ID Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleIdUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Short Work Summary / Tools You Carry
            </label>
            <textarea
              name="bio"
              rows={2}
              defaultValue={handyman.bio}
              placeholder="e.g. 8 years house wiring, inverter setup, ceiling fan & MCB fault repair..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            Save Onboarding Profile
          </button>
        </form>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Assigned Jobs Column */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              My Assigned Jobs ({myJobs.length})
            </h2>

            {myJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                No active jobs assigned yet.{" "}
                {isVerified
                  ? "Claim an open request from the right panel!"
                  : "Once Admin verifies your profile, jobs will appear here."}
              </div>
            ) : (
              myJobs.map((job) => {
                const statusKey = (job.status as BookingStatus) || "assigned";
                const statusMeta =
                  BOOKING_STATUS_META[statusKey] ??
                  BOOKING_STATUS_META.assigned;

                return (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-500">
                          {job.booking_code} • {job.category?.name}
                        </span>
                        <h3 className="text-base font-bold text-slate-900">
                          {job.issue_title}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    {job.issue_description && (
                      <p className="mt-2 text-xs text-slate-600">
                        {job.issue_description}
                      </p>
                    )}

                    <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        <MapPin className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                        <span>
                          {job.zone?.name ?? job.zone_slug}: {job.address_line}
                          {job.landmark ? ` (Near ${job.landmark})` : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {job.preferred_date} •{" "}
                          {TIME_SLOT_LABELS[job.preferred_slot as TimeSlot]
                            ?.label ?? job.preferred_slot}
                        </span>
                      </div>
                    </div>

                    {/* Customer Contact Bar */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <div className="text-xs">
                        Customer:{" "}
                        <strong className="text-slate-900">
                          {job.customer_name}
                        </strong>{" "}
                        ({job.customer_phone})
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${job.customer_phone}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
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
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Status Progression Controls */}
                    {statusKey === "assigned" && (
                      <form action={updateJobProgressAction} className="mt-4">
                        <input type="hidden" name="booking_id" value={job.id} />
                        <input
                          type="hidden"
                          name="next_status"
                          value="accepted"
                        />
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          Confirm &amp; Accept Assigned Job →
                        </button>
                      </form>
                    )}

                    {statusKey === "accepted" && (
                      <form action={updateJobProgressAction} className="mt-4">
                        <input type="hidden" name="booking_id" value={job.id} />
                        <input
                          type="hidden"
                          name="next_status"
                          value="in_progress"
                        />
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white hover:bg-purple-700"
                        >
                          Arrived at Location — Start Work →
                        </button>
                      </form>
                    )}

                    {statusKey === "in_progress" && (
                      <form
                        action={updateJobProgressAction}
                        className="mt-4 space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5"
                      >
                        <input type="hidden" name="booking_id" value={job.id} />
                        <input
                          type="hidden"
                          name="next_status"
                          value="completed"
                        />
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-slate-700">
                              Final Amount Collected (₹)
                            </label>
                            <div className="relative">
                              <IndianRupee className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                              <input
                                name="final_price"
                                type="number"
                                min={0}
                                required
                                defaultValue={job.estimated_price}
                                className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-2.5 text-xs font-bold"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-bold text-slate-700">
                              Payment Status
                            </label>
                            <select
                              name="payment_status"
                              defaultValue="paid"
                              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                            >
                              <option value="paid">
                                Paid (Cash / UPI Received)
                              </option>
                              <option value="unpaid">Pending Payment</option>
                            </select>
                          </div>
                        </div>
                        <input
                          name="handyman_notes"
                          type="text"
                          placeholder="Work summary (e.g. Replaced regulator & checked MCB load)"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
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

          {/* Open Unassigned Bookings Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Open Requests in Warangal ({openJobs.length})
              </h2>
              {isVerified && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Access
                </span>
              )}
            </div>

            {!isVerified ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-xs text-amber-950 leading-relaxed">
                <strong>Verification Pending:</strong> Open customer leads become
                visible as soon as Warangal Admin verifies your ID and skills.
              </div>
            ) : openJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                No unassigned requests right now. Stay ONLINE to catch new
                bookings!
              </div>
            ) : (
              openJobs.map((job) => {
                const matchesZone = handyman.service_zones.includes(
                  job.zone_slug
                );
                const matchesSkill =
                  job.category && handyman.skill_slugs.includes(job.category.slug);

                return (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-bold text-orange-600">
                          {job.booking_code} • {job.category?.name}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">
                          {job.issue_title}
                        </h3>
                      </div>
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800">
                        Est. {formatINR(job.estimated_price)}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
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
                          Matches Your Skill
                        </span>
                      )}
                    </div>

                    <form action={claimOpenBookingAction} className="mt-3">
                      <input type="hidden" name="booking_id" value={job.id} />
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-slate-900 py-2 text-xs font-bold text-white transition hover:bg-orange-600"
                      >
                        Claim &amp; Accept This Job →
                      </button>
                    </form>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
