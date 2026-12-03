import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { modalOverlay, modalPanel } from "./animations/variants.js";

/**
 * Dark frosted glass modal dialog with smooth enter/exit transitions.
 */
export default function Modal({ isOpen, onClose, title, children, size = "md" }) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          variants={modalOverlay}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
        >
          {/* Deep Dark Teal Backdrop */}
          <div className="absolute inset-0 bg-[#031716]/80 backdrop-blur-md" />

          {/* Frosted Glass Panel */}
          <motion.div
            className={`relative w-full ${sizes[size] || sizes.md} rounded-3xl border border-[#6BA3BE]/30 bg-[#032F30]/90 p-6 sm:p-7 text-[#EEF5F8] shadow-glass-lg backdrop-blur-xl`}
            variants={modalPanel}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? "modal-title" : undefined}
          >
            {title && (
              <div className="mb-5 flex items-center justify-between border-b border-[#6BA3BE]/20 pb-3.5">
                <h2 id="modal-title" className="text-lg font-bold text-white">
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-[#89AAB9] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
