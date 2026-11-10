import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";
import Button from "../components/Button.jsx";
import { fadeInUp } from "../components/animations/variants.js";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="max-w-md w-full rounded-3xl border border-white/60 bg-white/80 p-8 text-center shadow-glass backdrop-blur-md"
      >
        <span className="text-6xl font-black text-clinic-600 tracking-tight">404</span>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500 leading-relaxed">
          The clinic resource or page you requested could not be located. It may have moved or been retired.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/" className="w-full sm:w-auto">
            <Button variant="primary" size="md" className="w-full" leftIcon={<Home className="h-4 w-4" />}>
              Go to Homepage
            </Button>
          </Link>
          <button
            onClick={() => window.history.back()}
            className="w-full sm:w-auto"
          >
            <Button variant="secondary" size="md" className="w-full" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Go Back
            </Button>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
