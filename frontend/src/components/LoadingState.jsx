import React from "react";
import { motion } from "framer-motion";

/**
 * Premium loading state with pulsing animation.
 * variant: "spinner" | "skeleton" | "page"
 */
export default function LoadingState({ label = "Loading...", variant = "spinner" }) {
  if (variant === "page") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="relative h-14 w-14">
          <div className="absolute inset-0 rounded-full border-4 border-clinic-100" />
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-clinic-600" />
          <div className="absolute inset-2 rounded-full bg-clinic-50 flex items-center justify-center">
            <span className="text-clinic-600 text-xs font-bold">+</span>
          </div>
        </div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-3 border-clinic-100" />
        <div
          className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-clinic-600"
          role="status"
          aria-label={label}
        />
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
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
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="h-12 w-12 flex-shrink-0 rounded-full bg-slate-200" />
      <div className="flex-1 space-y-2.5 py-1">
        <div className="h-4 w-3/5 rounded-lg bg-slate-200" />
        <div className="h-3 w-4/5 rounded-lg bg-slate-100" />
        <div className="h-3 w-2/5 rounded-lg bg-slate-100" />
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
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <div className="h-3 w-24 rounded bg-slate-200" />
      <div className="mt-3 h-8 w-16 rounded bg-slate-200" />
    </motion.div>
  );
}
