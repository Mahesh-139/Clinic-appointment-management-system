import React from "react";

/**
 * Dark frosted glass surface panel aligned with Image 1 glassmorphism + Image 2 teal palette.
 * tone: "cloud" | "strong" | "tinted" | "danger"
 */
export default function GlassPanel({
  children,
  tone = "cloud",
  padding = "p-6 sm:p-7",
  className = "",
  as: Component = "div",
  ...rest
}) {
  const tones = {
    cloud:
      "border border-[#6BA3BE]/25 bg-[#032F30]/65 shadow-glass backdrop-blur-xl text-[#EEF5F8]",
    strong:
      "border border-[#6BA3BE]/30 bg-[#032F30]/80 shadow-glass-lg backdrop-blur-xl text-[#EEF5F8]",
    tinted:
      "border border-[#6BA3BE]/25 bg-[#274D60]/35 shadow-glass backdrop-blur-xl text-[#EEF5F8]",
    danger:
      "border border-rose-400/30 bg-rose-950/35 shadow-glass backdrop-blur-xl text-[#EEF5F8]",
  };

  return (
    <Component
      className={`rounded-3xl ${tones[tone] || tones.cloud} ${padding} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
