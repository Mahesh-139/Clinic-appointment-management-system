export const ROLES = {
  PATIENT: "patient",
  DOCTOR: "doctor",
  ADMIN: "admin",
};

export const DOCTOR_APPROVAL_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

export const ENQUIRY_STATUS = {
  NEW: "new",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
};

export const BUG_CATEGORIES = [
  { value: "login", label: "Login" },
  { value: "appointment_booking", label: "Appointment Booking" },
  { value: "profile", label: "Profile" },
  { value: "ui", label: "UI" },
  { value: "technical", label: "Technical" },
  { value: "other", label: "Other" },
];

export const BUG_STATUS = {
  SUBMITTED: "submitted",
  UNDER_REVIEW: "under_review",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  REJECTED: "rejected",
  CLOSED: "closed",
};

export const BUG_STATUS_OPTIONS = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
  { value: "closed", label: "Closed" },
];

// Appointment lifecycle. CANCELLED is a separate terminal state reachable
// from BOOKED or CONFIRMED (not from COMPLETED).
export const APPOINTMENT_STATUS = {
  BOOKED: "booked",
  CONFIRMED: "confirmed",
  IN_CONSULTATION: "in_consultation",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

export const NOTIFICATION_TYPES = {
  APPOINTMENT_CONFIRMATION: "appointment_confirmation",
  APPOINTMENT_CANCELLATION: "appointment_cancellation",
  APPOINTMENT_RESCHEDULED: "appointment_rescheduled",
  APPOINTMENT_REMINDER: "appointment_reminder",
  FOLLOW_UP_REMINDER: "follow_up_reminder",
};

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

/**
 * Returns today's date in YYYY-MM-DD using the user's LOCAL calendar date
 * (never UTC, which shifts backward to the previous day/month around midnight).
 */
export function getLocalTodayIso(referenceDate = new Date()) {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const day = String(referenceDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Resolves stored upload paths (/uploads/...) against relative proxy or explicit API origin.
 */
export function resolveMediaUrl(url) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("blob:")) {
    return url;
  }
  const base = import.meta.env.VITE_API_BASE_URL;
  if (base && (base.startsWith("http://") || base.startsWith("https://"))) {
    return `${base.replace(/\/+$/, "")}${url}`;
  }
  return url;
}
