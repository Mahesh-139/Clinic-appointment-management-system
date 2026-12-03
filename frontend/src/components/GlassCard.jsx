import React from "react";
import { motion } from "framer-motion";
import { cardHover } from "./animations/variants.js";

/**
 * Dark frosted glass card with optional hover lift and click support.
 */
export default function GlassCard({
  children,
  className = "",
  variant = "glass",
  onClick,
  ...rest
}) {
  const variants = {
    default:
      "rounded-2xl border border-[#6BA3BE]/20 bg-[#032F30]/60 p-6 shadow-glass-sm backdrop-blur-xl text-[#EEF5F8] transition-all duration-200",
    glass:
      "rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-6 shadow-glass backdrop-blur-xl text-[#EEF5F8] transition-all duration-200",
    hover:
      "rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-6 shadow-glass-sm backdrop-blur-xl text-[#EEF5F8] cursor-pointer hover:border-[#0C969C]/50 hover:bg-[#032F30]/80 hover:shadow-glass transition-all duration-200",
    stat: "stat-card",
    tinted:
      "rounded-2xl border border-[#6BA3BE]/25 bg-[#274D60]/30 p-6 text-[#EEF5F8] shadow-glass backdrop-blur-xl transition-all duration-200",
  };

  if (variant === "hover" || onClick) {
    return (
      <motion.div
        className={`${variants.hover} ${className}`}
        variants={cardHover}
        initial="rest"
        whileHover="hover"
        animate="rest"
        onClick={onClick}
        {...rest}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${variants[variant] || variants.glass} ${className}`} {...rest}>
      {children}
    </div>
  );
}
