import React from "react";
import { motion } from "framer-motion";
import { Award, Briefcase, ChevronRight, Stethoscope } from "lucide-react";
import Button from "./Button.jsx";
import { resolveMediaUrl } from "../utils/constants.js";
import { cardHover } from "./animations/variants.js";

/**
 * Dark Teal Glassmorphism doctor card with photo/initials avatar and profile CTA.
 */
export default function DoctorCard({ doctor, onViewProfile }) {
  const name = doctor?.full_name || doctor?.name || "Doctor";
  const specialization = doctor?.specialization || "General Medicine";
  const qualification = doctor?.qualification || "Medical Specialist";
  const experienceYears = doctor?.experience_years ?? doctor?.experienceYears;
  const photoUrl = resolveMediaUrl(doctor?.photo_url || doctor?.photoUrl);
  const consultationInfo = doctor?.consultation_info || doctor?.consultationInfo;

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.div
      className="group flex flex-col gap-4 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-5 shadow-glass-sm backdrop-blur-xl transition-all duration-200 hover:border-[#0C969C]/55 hover:bg-[#032F30]/80 hover:shadow-glass sm:flex-row sm:items-center"
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      {/* Avatar */}
      <div className="relative h-16 w-16 flex-shrink-0">
        <div className="h-16 w-16 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#274D60] ring-2 ring-[#6BA3BE]/35 shadow-sm">
          {photoUrl ? (
            <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-lg font-bold text-white">
              {initials}
            </div>
          )}
        </div>
        <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#032F30] bg-emerald-400" />
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-bold text-white transition-colors group-hover:text-[#6BA3BE]">
          {name}
        </h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[#0C969C]">
          <Stethoscope className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{specialization}</span>
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg border border-[#6BA3BE]/20 bg-[#274D60]/40 px-2.5 py-1 text-xs font-medium text-[#D7E5EC]">
            <Award className="h-3 w-3 text-[#6BA3BE]" />
            {qualification}
          </span>
          {experienceYears != null && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#0C969C]/25 bg-[#0A7075]/25 px-2.5 py-1 text-xs font-medium text-[#97C3D6]">
              <Briefcase className="h-3 w-3 text-[#0C969C]" />
              {experienceYears} yrs experience
            </span>
          )}
          {consultationInfo && (
            <span className="text-xs text-[#89AAB9]">{consultationInfo}</span>
          )}
        </div>
      </div>

      {/* CTA */}
      <Button
        variant="primary"
        size="sm"
        onClick={onViewProfile}
        rightIcon={<ChevronRight className="h-4 w-4" />}
        className="shrink-0"
      >
        View profile
      </Button>
    </motion.div>
  );
}
