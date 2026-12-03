import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import Button from "../components/Button.jsx";
import GlassPanel from "../components/GlassPanel.jsx";
import AtmosphereBackground from "../components/AtmosphereBackground.jsx";
import { fadeInUp } from "../components/animations/variants.js";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-20">
      <AtmosphereBackground />
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="w-full max-w-md"
      >
        <GlassPanel padding="p-8 sm:p-10" className="text-center" tone="strong">
          <span className="bg-gradient-to-r from-[#0C969C] to-[#6BA3BE] bg-clip-text font-display text-6xl font-black tracking-tight text-transparent">
            404
          </span>
          <h1 className="mt-4 text-2xl font-bold text-white">Page not found</h1>
          <p className="mt-2 text-sm text-[#B8CDD7] leading-relaxed">
            The clinic resource or page you requested could not be located. It may have moved or
            been retired.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="md"
                className="w-full"
                leftIcon={<Home className="h-4 w-4" />}
              >
                Go to Homepage
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="md"
              className="w-full sm:w-auto"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => window.history.back()}
            >
              Go Back
            </Button>
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
}
