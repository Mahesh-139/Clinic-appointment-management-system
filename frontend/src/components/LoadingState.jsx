import React from "react";
import { motion } from "framer-motion";
import { HeartPulse } from "lucide-react";

/**
 * Dark teal frosted glass loading indicator.
 * variant: "spinner" | "page"
 */
export default function LoadingState({ label = "Loading...", variant = "spinner" }) {
  if (variant === "page") {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 px-4">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#6BA3BE]/25 bg-[#032F30]/75 px-10 py-8 shadow-glass backdrop-blur-xl">
          <div className="relative h-14 w-14">
            <div className="absolute inset-0 rounded-full border-4 border-[#274D60]" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#0C969C] border-r-[#6BA3BE]" />
            <div className="absolute inset-2 flex items-center justify-center rounded-full bg-[#031716]/80 text-[#0C969C]">
              <HeartPulse className="h-5 w-5" />
            </div>
          </div>
          <p className="text-sm font-semibold text-[#E4F0F5]">{label}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="flex items-center gap-3 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/70 px-6 py-4 shadow-glass-sm backdrop-blur-xl">
        <div className="relative h-6 w-6">
          <div className="absolute inset-0 rounded-full border-2 border-[#274D60]" />
          <div
            className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#0C969C]"
            role="status"
            aria-label={label}
          />
        </div>
        <p className="text-sm font-medium text-[#E4F0F5]">{label}</p>
      </div>
    </div>
  );
}

/**
 * Skeleton loader row for list items.
 */
export function SkeletonCard() {
  return (
    <motion.div
      className="card flex gap-4"
      animate={{ opacity: [0.55, 0.9, 0.55] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="h-12 w-12 flex-shrink-0 rounded-2xl bg-[#274D60]/50" />
      <div className="flex-1 space-y-2.5 py-1">
        <div className="h-4 w-3/5 rounded-lg bg-[#274D60]/50" />
        <div className="h-3 w-4/5 rounded-lg bg-[#274D60]/35" />
        <div className="h-3 w-2/5 rounded-lg bg-[#274D60]/35" />
      </div>
    </motion.div>
  );
}

/**
 * Skeleton stat card.
 */
export function SkeletonStat() {
  return (
    <motion.div
      className="card"
      animate={{ opacity: [0.55, 0.9, 0.55] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="h-3 w-24 rounded bg-[#274D60]/50" />
      <div className="mt-3 h-8 w-16 rounded bg-[#274D60]/50" />
    </motion.div>
  );
}
