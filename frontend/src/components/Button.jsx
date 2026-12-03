import React from "react";
import { motion } from "framer-motion";

/**
 * Dark Teal Glassmorphism Button.
 * variant: "primary" | "secondary" | "glass" | "ghost" | "danger" | "outline"
 * size: "sm" | "md" | "lg"
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  onClick,
  className = "",
  leftIcon,
  rightIcon,
  loading = false,
  ...rest
}) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none select-none";

  const sizes = {
    sm: "rounded-xl px-3.5 py-2 text-xs",
    md: "rounded-xl px-5 py-2.5 text-sm",
    lg: "rounded-2xl px-7 py-3.5 text-base",
  };

  const variants = {
    primary:
      "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow hover:brightness-110 hover:shadow-teal-glow-lg hover:-translate-y-px active:translate-y-0 focus-visible:outline-[#6BA3BE]",
    sunset:
      "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow hover:brightness-110 hover:shadow-teal-glow-lg hover:-translate-y-px active:translate-y-0 focus-visible:outline-[#6BA3BE]",
    secondary:
      "border border-[#6BA3BE]/30 bg-[#274D60]/40 text-[#E4F0F5] shadow-glass-sm backdrop-blur-md hover:border-[#0C969C]/60 hover:bg-[#0A7075]/35 hover:text-white hover:-translate-y-px hover:shadow-glass focus-visible:outline-[#6BA3BE]",
    glass:
      "border border-[#6BA3BE]/30 bg-white/[0.08] text-[#EEF5F8] backdrop-blur-md shadow-glass-sm hover:bg-white/[0.15] hover:border-[#6BA3BE]/50 hover:-translate-y-px focus-visible:outline-[#6BA3BE]",
    ghost:
      "text-[#B8CDD7] hover:bg-white/[0.08] hover:text-white focus-visible:outline-[#6BA3BE]",
    danger:
      "border border-rose-400/35 bg-rose-500/20 text-rose-100 shadow-sm backdrop-blur-md hover:bg-rose-500/35 hover:border-rose-400/60 hover:text-white hover:-translate-y-px focus-visible:outline-rose-400",
    outline:
      "border border-[#6BA3BE]/30 bg-[#032F30]/55 text-[#E4F0F5] shadow-sm hover:border-[#0C969C]/60 hover:bg-[#032F30]/80 hover:-translate-y-px focus-visible:outline-[#6BA3BE]",
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileTap={disabled || loading ? {} : { scale: 0.98 }}
      className={`${base} ${sizes[size] || sizes.md} ${variants[variant] || variants.primary} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />
      ) : leftIcon ? (
        leftIcon
      ) : null}
      {children}
      {rightIcon && !loading ? rightIcon : null}
    </motion.button>
  );
}
