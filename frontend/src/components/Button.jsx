import React from "react";
import { motion } from "framer-motion";

/**
 * Premium reusable button.
 * variant: "primary" | "secondary" | "ghost" | "danger" | "outline"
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
    "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none select-none";

  const sizes = {
    sm: "rounded-lg px-3.5 py-1.5 text-xs",
    md: "rounded-xl px-5 py-2.5 text-sm",
    lg: "rounded-xl px-7 py-3.5 text-base",
  };

  const variants = {
    primary:
      "bg-clinic-600 text-white shadow-clinic hover:bg-clinic-700 hover:shadow-clinic-lg hover:-translate-y-px active:translate-y-0 focus-visible:outline-clinic-600",
    secondary:
      "border border-clinic-200 bg-white text-clinic-700 shadow-glass-sm hover:border-clinic-300 hover:bg-clinic-50 hover:-translate-y-px hover:shadow-glass focus-visible:outline-clinic-600",
    ghost:
      "text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-slate-500",
    danger:
      "bg-red-600 text-white shadow-sm hover:bg-red-700 hover:-translate-y-px focus-visible:outline-red-600",
    outline:
      "border border-slate-200 bg-white text-slate-700 shadow-glass-sm hover:bg-slate-50 hover:-translate-y-px focus-visible:outline-slate-500",
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileTap={disabled || loading ? {} : { scale: 0.97 }}
      className={`${base} ${sizes[size] || sizes.md} ${variants[variant] || variants.primary} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" />
      ) : leftIcon ? (
        leftIcon
      ) : null}
      {children}
      {rightIcon && !loading ? rightIcon : null}
    </motion.button>
  );
}
