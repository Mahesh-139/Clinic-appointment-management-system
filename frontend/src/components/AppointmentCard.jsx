import React from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, User, ChevronRight } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";
import { cardHover } from "./animations/variants.js";

/**
 * Premium appointment card with icon details and hover animation.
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
  const time = String(
    appointment?.appointment_time || appointment?.appointmentTime || appointment?.time || ""
  ).slice(0, 5) || "Time TBD";

  return (
    <motion.button
      onClick={onClick}
      className="group w-full text-left"
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-l-4 border-l-clinic-400 hover:border-l-clinic-600 transition-colors duration-200">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Avatar */}
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-clinic-50 border border-clinic-100">
            <User className="h-5 w-5 text-clinic-600" strokeWidth={1.5} />
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{counterpartName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="h-3 w-3 text-slate-400" />
                {date}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3 w-3 text-slate-400" />
                {time}
              </span>
            </div>
            {reasonForVisit && (
              <p className="mt-1 truncate text-xs text-slate-400">{reasonForVisit}</p>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="flex flex-shrink-0 items-center gap-2">
          <StatusBadge status={status} />
          <ChevronRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-slate-500" />
        </div>
      </div>
    </motion.button>
  );
}
