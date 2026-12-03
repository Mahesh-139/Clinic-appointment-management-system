import React from "react";
import { motion } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import Button from "./Button.jsx";

/**
 * Dark teal frosted glass error state with retry action.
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
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-rose-400/30 bg-[#032F30]/65 px-6 py-14 text-center shadow-glass backdrop-blur-xl"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-500/15 text-rose-300 shadow-sm">
        <AlertCircle className="h-6 w-6" strokeWidth={1.75} />
      </div>
      <div>
        <h3 className="text-base font-bold text-white">{title}</h3>
        <p className="mt-1.5 max-w-sm text-sm text-[#B8CDD7] leading-relaxed">{description}</p>
      </div>
      {onRetry && (
        <div className="mt-1">
          <Button
            variant="secondary"
            onClick={onRetry}
            size="sm"
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Try again
          </Button>
        </div>
      )}
    </motion.div>
  );
}
