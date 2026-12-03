import React from "react";
import { motion } from "framer-motion";
import { Inbox } from "lucide-react";

/**
 * Dark teal frosted glass empty state.
 */
export default function EmptyState({ title, description, action, icon }) {
  const Icon = icon || Inbox;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-[#6BA3BE]/25 bg-[#032F30]/60 px-6 py-14 text-center shadow-glass-sm backdrop-blur-xl"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#6BA3BE]/25 bg-[#274D60]/45 text-[#6BA3BE] shadow-sm">
        <Icon className="h-6 w-6" strokeWidth={1.75} />
      </div>
      <div>
        <h3 className="text-base font-bold text-white">{title}</h3>
        {description && (
          <p className="mt-1.5 max-w-sm text-sm text-[#B8CDD7] leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </motion.div>
  );
}
