import React from "react";
import { APPOINTMENT_STATUS } from "../utils/constants";

const STYLES = {
  [APPOINTMENT_STATUS.BOOKED]:
    "bg-amber-50 text-amber-700 border border-amber-200 ring-1 ring-amber-100",
  [APPOINTMENT_STATUS.CONFIRMED]:
    "bg-blue-50 text-blue-700 border border-blue-200 ring-1 ring-blue-100",
  [APPOINTMENT_STATUS.IN_CONSULTATION]:
    "bg-purple-50 text-purple-700 border border-purple-200 ring-1 ring-purple-100",
  [APPOINTMENT_STATUS.COMPLETED]:
    "bg-clinic-50 text-clinic-700 border border-clinic-200 ring-1 ring-clinic-100",
  [APPOINTMENT_STATUS.CANCELLED]:
    "bg-red-50 text-red-700 border border-red-200 ring-1 ring-red-100",
};

const DOTS = {
  [APPOINTMENT_STATUS.BOOKED]: "bg-amber-500",
  [APPOINTMENT_STATUS.CONFIRMED]: "bg-blue-500",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "bg-purple-500",
  [APPOINTMENT_STATUS.COMPLETED]: "bg-clinic-500",
  [APPOINTMENT_STATUS.CANCELLED]: "bg-red-500",
};

const LABELS = {
  [APPOINTMENT_STATUS.BOOKED]: "Booked",
  [APPOINTMENT_STATUS.CONFIRMED]: "Confirmed",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "In consultation",
  [APPOINTMENT_STATUS.COMPLETED]: "Completed",
  [APPOINTMENT_STATUS.CANCELLED]: "Cancelled",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || "bg-slate-100 text-slate-600 border border-slate-200";
  const dotColor = DOTS[status] || "bg-slate-400";
  const label = LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {label}
    </span>
  );
}
