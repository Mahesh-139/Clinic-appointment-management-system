import React from "react";

/**
 * Consistent dark-glass portal page header.
 */
export default function PageHeader({ title, subtitle, badge, action, className = "" }) {
  return (
    <div
      className={`flex flex-col gap-4 border-b border-[#6BA3BE]/20 pb-6 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          {badge}
        </div>
        {subtitle && (
          <p className="mt-1.5 text-sm text-[#B8CDD7] leading-relaxed">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-3">{action}</div>}
    </div>
  );
}
