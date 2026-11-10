import React from "react";
import { motion } from "framer-motion";
import { InboxIcon } from "lucide-react";

/**
 * Premium empty state with subtle icon and animation.
 */
export default function EmptyState({ title, description, action, icon }) {
  const Icon = icon || InboxIcon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-16 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-glass-sm border border-slate-100">
        <Icon className="h-6 w-6 text-slate-400" strokeWidth={1.5} />
      </div>
      <div>
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
        {description && (
          <p className="mt-1.5 max-w-sm text-sm text-slate-500 leading-relaxed">{description}</p>
        )}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </motion.div>
  );
}
