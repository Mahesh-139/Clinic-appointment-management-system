import React from "react";
import { motion } from "framer-motion";
import { Award, Briefcase, ChevronRight, Stethoscope } from "lucide-react";
import Button from "./Button.jsx";
import { cardHover } from "./animations/variants.js";

/**
 * Premium doctor card with photo, specialization, and hover effect.
 */
export default function DoctorCard({ doctor, onViewProfile }) {
  const name = doctor?.full_name || doctor?.name || "Doctor";
  const specialization = doctor?.specialization || "General Medicine";
  const qualification = doctor?.qualification || "Medical Specialist";
  const experienceYears = doctor?.experience_years ?? doctor?.experienceYears;
  const photoUrl = doctor?.photo_url || doctor?.photoUrl;
  const consultationInfo = doctor?.consultation_info || doctor?.consultationInfo;

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <motion.div
      className="card flex flex-col gap-4 sm:flex-row sm:items-center group"
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      {/* Avatar */}
      <div className="relative h-16 w-16 flex-shrink-0">
        <div className="h-16 w-16 overflow-hidden rounded-2xl bg-gradient-to-br from-clinic-100 to-clinic-200 ring-2 ring-clinic-100">
          {photoUrl ? (
            <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-lg font-bold text-clinic-700">
              {initials}
            </div>
          )}
        </div>
        {/* Online indicator */}
        <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-white bg-emerald-400" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900 group-hover:text-clinic-700 transition-colors">
              {name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm font-medium text-clinic-600">
              <Stethoscope className="h-3.5 w-3.5" />
              {specialization}
            </p>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Award className="h-3 w-3 text-slate-400" />
            {qualification}
          </span>
          {experienceYears != null && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Briefcase className="h-3 w-3 text-slate-400" />
              {experienceYears} yrs experience
            </span>
          )}
          {consultationInfo && (
            <span className="text-xs text-slate-400">{consultationInfo}</span>
          )}
        </div>
      </div>

      {/* CTA */}
      <Button
        variant="secondary"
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
