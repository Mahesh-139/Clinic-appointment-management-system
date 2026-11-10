import React from "react";
import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import Button from "./Button.jsx";

/**
 * Premium error state with retry action.
 */
export default function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this information. Please try again.",
  onRetry,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-100 bg-red-50/60 px-6 py-16 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-glass-sm border border-red-100">
        <AlertCircle className="h-6 w-6 text-red-500" strokeWidth={1.5} />
      </div>
      <div>
        <h3 className="text-base font-semibold text-red-800">{title}</h3>
        <p className="mt-1.5 max-w-sm text-sm text-red-600 leading-relaxed">{description}</p>
      </div>
      {onRetry && (
        <div className="mt-1">
          <Button variant="secondary" onClick={onRetry} size="sm">
            Try again
          </Button>
        </div>
      )}
    </motion.div>
  );
}
