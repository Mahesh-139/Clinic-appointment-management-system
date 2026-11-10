import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Stethoscope,
  Award,
  Activity,
  FileCheck,
  Pill,
  ClipboardList,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const SERVICES_DATA = [
  {
    icon: Stethoscope,
    title: "General Medical Consultation",
    badge: "Primary Care",
    description: "Comprehensive diagnostic evaluations, management of acute ailments, preventative screenings, and personalized wellness plans.",
    color: "text-clinic-600",
    bg: "bg-clinic-50",
    border: "border-clinic-200",
    features: ["Vital sign monitoring", "Routine lab work referrals", "Preventative health advisories"],
  },
  {
    icon: Award,
    title: "Specialist Physician Care",
    badge: "Specialty",
    description: "Direct appointments with board-certified practitioners in Cardiology, Dermatology, Neurology, Orthopedics, and Endocrinology.",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    features: ["In-depth specialty reviews", "Targeted diagnostic plans", "Collaborative multidisciplinary care"],
  },
  {
    icon: Activity,
    title: "Follow-up & Chronic Care",
    badge: "Continuous Care",
    description: "Ongoing medical oversight for chronic diseases, post-surgical recovery evaluations, and seamless treatment adjustments.",
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "border-purple-200",
    features: ["Symptom progression tracking", "Medication efficacy reviews", "Direct doctor notes"],
  },
  {
    icon: FileCheck,
    title: "Diagnostic Referrals & Testing",
    badge: "Diagnostics",
    description: "Fast-tracked physician recommendations and authorizations for ultrasound, radiology, pathology, and specialized blood panels.",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    features: ["Digital requisition slips", "Quick lab partner routing", "Direct integration with records"],
  },
  {
    icon: Pill,
    title: "Digital Prescription Management",
    badge: "Pharmacy",
    description: "Legally compliant digital prescriptions issued directly following consultation, accessible and downloadable in PDF format.",
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200",
    features: ["Secure authenticated PDF download", "Complete dosage instructions", "Doctor license verification"],
  },
  {
    icon: ClipboardList,
    title: "Unified Health Records",
    badge: "EHR",
    description: "An encrypted electronic medical archive keeping symptoms, diagnoses, physical exam summaries, and treatment plans in one place.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    features: ["Zero paper loss", "Historical appointment comparisons", "Accessible anytime by patient"],
  },
];

export default function Services() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 sm:py-16">
      <div className="section-container">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-clinic-200 bg-clinic-50 px-3.5 py-1 text-xs font-semibold text-clinic-700">
            <Sparkles className="h-3.5 w-3.5" />
            Healthcare Offerings
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Comprehensive clinical services designed around your needs
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed sm:text-lg">
            From routine general checkups to specialized clinical interventions, explore our
            suite of patient care capabilities.
          </p>
        </div>

        {/* Services Grid */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerFast}
          className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SERVICES_DATA.map((srv) => {
            const Icon = srv.icon;
            return (
              <motion.div
                key={srv.title}
                variants={fadeInUp}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-7 shadow-glass-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-glass"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${srv.bg} ${srv.color}`}>
                      <Icon className="h-6 w-6" strokeWidth={1.8} />
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      {srv.badge}
                    </span>
                  </div>

                  <h2 className="mt-5 text-lg font-bold text-slate-900 group-hover:text-clinic-700 transition-colors">
                    {srv.title}
                  </h2>
                  <p className="mt-2.5 text-xs text-slate-500 leading-relaxed sm:text-sm">
                    {srv.description}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                    {srv.features.map((feat) => (
                      <div key={feat} className="flex items-center gap-2 text-xs text-slate-600">
                        <div className="h-1.5 w-1.5 rounded-full bg-clinic-500" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-4">
                  <Link to="/doctors">
                    <Button variant="secondary" size="sm" className="w-full justify-between" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      Book this service
                    </Button>
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Banner CTA */}
        <div className="mt-16 rounded-3xl border border-clinic-200/80 bg-gradient-to-r from-clinic-50 via-white to-clinic-50 p-8 sm:p-12 shadow-glass text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Need immediate advice or an appointment today?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Browse our currently available doctor schedules or view open morning and evening slots.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/doctors">
              <Button variant="primary" size="md">
                Find Available Doctors
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="md">
                Clinic Locations
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
