import type { BookingStatus, TimeSlot, VerificationStatus } from "@/types/database";

export const PHONE_AUTH_DOMAIN = "warangal.simplesolutions.in";

export function cleanIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function isTenDigitPhone(raw: string): boolean {
  const cleaned = cleanIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(cleaned);
}

/**
 * Converts either a 10-digit Indian phone number or an email address
 * into a Supabase Auth email identifier for zero-cost password login.
 */
export function normalizeLoginIdentifier(input: string): {
  authEmail: string;
  phone: string | null;
  isSyntheticPhoneEmail: boolean;
} {
  const trimmed = input.trim().toLowerCase();
  if (trimmed.includes("@")) {
    return {
      authEmail: trimmed,
      phone: trimmed.endsWith(`@${PHONE_AUTH_DOMAIN}`)
        ? trimmed.split("@")[0]
        : null,
      isSyntheticPhoneEmail: trimmed.endsWith(`@${PHONE_AUTH_DOMAIN}`),
    };
  }

  const phone = cleanIndianPhone(trimmed);
  return {
    authEmail: `${phone}@${PHONE_AUTH_DOMAIN}`,
    phone,
    isSyntheticPhoneEmail: true,
  };
}

export function formatINR(amount: number | string | null | undefined): string {
  const num = typeof amount === "string" ? parseFloat(amount) : (amount ?? 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(num) ? num : 0);
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const cleaned = cleanIndianPhone(phone);
  const fullPhone = cleaned.length === 10 ? `91${cleaned}` : cleaned;
  return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
}

export const TIME_SLOT_LABELS: Record<TimeSlot, { label: string; labelTe: string }> = {
  urgent_asap: {
    label: "Urgent / Today ASAP",
    labelTe: "అత్యవసరం (ఈరోజే)",
  },
  morning_9_12: {
    label: "Morning (9 AM – 12 PM)",
    labelTe: "ఉదయం 9 – 12",
  },
  afternoon_12_3: {
    label: "Afternoon (12 PM – 3 PM)",
    labelTe: "మధ్యాహ్నం 12 – 3",
  },
  evening_3_6: {
    label: "Evening (3 PM – 6 PM)",
    labelTe: "సాయంత్రం 3 – 6",
  },
};

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string; step: number }
> = {
  pending: {
    label: "Awaiting Handyman",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
    step: 1,
  },
  assigned: {
    label: "Assigned by Admin",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-200",
    step: 2,
  },
  accepted: {
    label: "Handyman Confirmed",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-200",
    step: 2,
  },
  in_progress: {
    label: "Work in Progress",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-200",
    step: 3,
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200",
    step: 4,
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    step: 0,
  },
};

export const VERIFICATION_STATUS_META: Record<
  VerificationStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending Admin Verification",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
  },
  verified: {
    label: "Verified Warangal Pro",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
  rejected: {
    label: "Changes Requested",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
  },
  suspended: {
    label: "Account Paused",
    badgeClass: "bg-slate-200 text-slate-800 border-slate-300",
  },
};

export const GOVT_ID_LABELS: Record<string, string> = {
  aadhaar: "Aadhaar Card",
  voter_id: "Voter ID (EPIC)",
  driving_license: "Driving Licence",
  pan: "PAN Card",
};
