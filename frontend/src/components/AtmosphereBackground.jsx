import React from "react";

/**
 * Dark teal & slate-blue atmospheric backdrop using Image 2 palette:
 * #031716, #032F30, #0A7075, #0C969C, #6BA3BE, #274D60
 */
export default function AtmosphereBackground({ variant = "default" }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#031716]"
    >
      {/* Primary dark teal gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(150deg, #031716 0%, #032F30 46%, #07333A 76%, #031716 100%)",
        }}
      />

      {/* Restrained teal & slate-blue ambient lighting orbs */}
      <div
        className={`absolute -top-36 -left-24 rounded-full bg-[#0C969C]/20 blur-[130px] ${
          variant === "hero" ? "h-[34rem] w-[34rem]" : "h-[26rem] w-[26rem]"
        }`}
      />
      <div
        className={`absolute -top-24 right-[-6rem] rounded-full bg-[#274D60]/45 blur-[130px] ${
          variant === "hero" ? "h-[32rem] w-[32rem]" : "h-[26rem] w-[26rem]"
        }`}
      />
      <div className="absolute left-[22%] top-[42%] h-[22rem] w-[22rem] rounded-full bg-[#0A7075]/20 blur-[130px]" />
      <div className="absolute -bottom-32 right-[14%] h-[28rem] w-[28rem] rounded-full bg-[#6BA3BE]/15 blur-[130px]" />

      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(107,163,190,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(107,163,190,0.45) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
    </div>
  );
}
