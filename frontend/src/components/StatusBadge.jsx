import React from "react";
import { APPOINTMENT_STATUS } from "../utils/constants";

const STYLES = {
  [APPOINTMENT_STATUS.BOOKED]:
    "bg-amber-500/15 text-amber-200 border border-amber-400/35",
  [APPOINTMENT_STATUS.CONFIRMED]:
    "bg-[#0C969C]/20 text-[#97C3D6] border border-[#0C969C]/45",
  [APPOINTMENT_STATUS.IN_CONSULTATION]:
    "bg-[#6BA3BE]/20 text-[#E4F0F5] border border-[#6BA3BE]/45",
  [APPOINTMENT_STATUS.COMPLETED]:
    "bg-emerald-500/15 text-emerald-200 border border-emerald-400/35",
  [APPOINTMENT_STATUS.CANCELLED]:
    "bg-rose-500/15 text-rose-200 border border-rose-400/35",
  pending: "bg-amber-500/15 text-amber-200 border border-amber-400/35",
  approved: "bg-emerald-500/15 text-emerald-200 border border-emerald-400/35",
  rejected: "bg-rose-500/15 text-rose-200 border border-rose-400/35",
  new: "bg-amber-500/15 text-amber-200 border border-amber-400/35",
  submitted: "bg-amber-500/15 text-amber-200 border border-amber-400/35",
  under_review: "bg-[#6BA3BE]/20 text-[#E4F0F5] border border-[#6BA3BE]/45",
  in_progress: "bg-[#0C969C]/20 text-[#97C3D6] border border-[#0C969C]/45",
  resolved: "bg-emerald-500/15 text-emerald-200 border border-emerald-400/35",
  closed: "bg-[#274D60]/45 text-[#B8CDD7] border border-[#6BA3BE]/35",
};

const DOTS = {
  [APPOINTMENT_STATUS.BOOKED]: "bg-amber-400",
  [APPOINTMENT_STATUS.CONFIRMED]: "bg-[#0C969C]",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "bg-[#6BA3BE]",
  [APPOINTMENT_STATUS.COMPLETED]: "bg-emerald-400",
  [APPOINTMENT_STATUS.CANCELLED]: "bg-rose-400",
  pending: "bg-amber-400",
  approved: "bg-emerald-400",
  rejected: "bg-rose-400",
  new: "bg-amber-400",
  submitted: "bg-amber-400",
  under_review: "bg-[#6BA3BE]",
  in_progress: "bg-[#0C969C]",
  resolved: "bg-emerald-400",
  closed: "bg-[#89AAB9]",
};

const LABELS = {
  [APPOINTMENT_STATUS.BOOKED]: "Booked",
  [APPOINTMENT_STATUS.CONFIRMED]: "Confirmed",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "In consultation",
  [APPOINTMENT_STATUS.COMPLETED]: "Completed",
  [APPOINTMENT_STATUS.CANCELLED]: "Cancelled",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  new: "New",
  submitted: "Submitted",
  under_review: "Under Review",
  in_progress: "In Progress",
  resolved: "Resolved",
  closed: "Closed",
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || "bg-[#274D60]/40 text-[#D7E5EC] border border-[#6BA3BE]/30";
  const dotColor = DOTS[status] || "bg-[#6BA3BE]";
  const label = LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      {label}
    </span>
  );
}
