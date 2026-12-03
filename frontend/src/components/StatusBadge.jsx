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
};

const DOTS = {
  [APPOINTMENT_STATUS.BOOKED]: "bg-amber-400",
  [APPOINTMENT_STATUS.CONFIRMED]: "bg-[#0C969C]",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "bg-[#6BA3BE]",
  [APPOINTMENT_STATUS.COMPLETED]: "bg-emerald-400",
  [APPOINTMENT_STATUS.CANCELLED]: "bg-rose-400",
};

const LABELS = {
  [APPOINTMENT_STATUS.BOOKED]: "Booked",
  [APPOINTMENT_STATUS.CONFIRMED]: "Confirmed",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "In consultation",
  [APPOINTMENT_STATUS.COMPLETED]: "Completed",
  [APPOINTMENT_STATUS.CANCELLED]: "Cancelled",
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
