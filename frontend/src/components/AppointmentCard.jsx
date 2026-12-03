import React from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, User, ChevronRight } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";
import { APPOINTMENT_STATUS } from "../utils/constants.js";
import { cardHover } from "./animations/variants.js";

const ACCENT_BAR = {
  [APPOINTMENT_STATUS.BOOKED]: "border-l-amber-400",
  [APPOINTMENT_STATUS.CONFIRMED]: "border-l-[#0C969C]",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "border-l-[#6BA3BE]",
  [APPOINTMENT_STATUS.COMPLETED]: "border-l-emerald-400",
  [APPOINTMENT_STATUS.CANCELLED]: "border-l-rose-400",
};

/**
 * Dark Teal Glassmorphism appointment card with status-colored left indicator.
 */
export default function AppointmentCard({ appointment, onClick }) {
  const { status } = appointment || {};
  const counterpartName =
    appointment?.counterpart_name || appointment?.counterpartName || "Appointment";
  const reasonForVisit = appointment?.reason_for_visit || appointment?.reasonForVisit;
  const date =
    appointment?.appointment_date ||
    appointment?.appointmentDate ||
    appointment?.date ||
    "Date TBD";
  const time =
    String(
      appointment?.appointment_time || appointment?.appointmentTime || appointment?.time || ""
    ).slice(0, 5) || "Time TBD";

  const accentBorder = ACCENT_BAR[status] || "border-l-[#0C969C]";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="group w-full text-left"
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      <div
        className={`flex flex-col gap-3 rounded-2xl border border-[#6BA3BE]/25 border-l-4 ${accentBorder} bg-[#032F30]/65 p-5 shadow-glass-sm backdrop-blur-xl transition-all duration-200 group-hover:border-[#0C969C]/55 group-hover:bg-[#032F30]/80 group-hover:shadow-glass sm:flex-row sm:items-center sm:justify-between`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3.5">
          {/* Avatar */}
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-[#6BA3BE]/25 bg-[#274D60]/45 text-[#6BA3BE]">
            <User className="h-5 w-5" strokeWidth={1.75} />
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white transition-colors group-hover:text-[#6BA3BE]">
              {counterpartName}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3.5 gap-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#B8CDD7]">
                <Calendar className="h-3.5 w-3.5 text-[#0C969C]" />
                {date}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#B8CDD7]">
                <Clock className="h-3.5 w-3.5 text-[#6BA3BE]" />
                {time}
              </span>
            </div>
            {reasonForVisit && (
              <p className="mt-1.5 truncate text-xs text-[#89AAB9]">{reasonForVisit}</p>
            )}
          </div>
        </div>

        {/* Status + Arrow */}
        <div className="flex flex-shrink-0 items-center justify-between gap-2.5 sm:justify-end">
          <StatusBadge status={status} />
          <ChevronRight className="h-4 w-4 text-[#89AAB9] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white" />
        </div>
      </div>
    </motion.button>
  );
}
