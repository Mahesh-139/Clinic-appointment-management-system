import React from "react";
import { motion } from "framer-motion";
import { cardHover } from "./animations/variants.js";

/**
 * Premium card component.
 * variant: "default" | "glass" | "hover" | "stat"
 */
export default function Card({ children, className = "", variant = "default", onClick, ...rest }) {
  const variants = {
    default: "card",
    glass: "card-glass",
    hover: "card cursor-pointer hover:shadow-glass hover:-translate-y-0.5 transition-all duration-200",
    stat: "stat-card",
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
    <div className={`${variants[variant] || variants.default} ${className}`} {...rest}>
      {children}
    </div>
  );
}
