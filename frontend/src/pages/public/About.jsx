import React from "react";
import { motion } from "framer-motion";
import { Heart, ShieldCheck, Users, Award, Building, Activity } from "lucide-react";
import { fadeInUp, staggerChildren } from "../../components/animations/variants.js";

const VALUES = [
  {
    icon: Heart,
    title: "Patient-Centered Care",
    description: "Every decision starts and ends with the well-being, dignity, and comfort of the individuals we serve.",
    color: "text-clinic-600",
    bg: "bg-clinic-50",
  },
  {
    icon: ShieldCheck,
    title: "Uncompromising Integrity",
    description: "Highest clinical safety standards, patient confidentiality, and transparent care pathways at every step.",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: Award,
    title: "Clinical Excellence",
    description: "Board-certified doctors, modern medical protocols, and continuous investment in evidence-based treatments.",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    icon: Activity,
    title: "Digital Healthcare",
    description: "Frictionless scheduling, instant prescription access, and centralized medical history at your fingertips.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
];

const MILESTONES = [
  { number: "10,000+", label: "Consultations Completed" },
  { number: "99.2%", label: "Patient Satisfaction" },
  { number: "50+", label: "Qualified Specialists" },
  { number: "15+", label: "Medical Disciplines" },
];

export default function About() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 sm:py-16">
      <div className="section-container">
        {/* Header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerChildren}
          className="mx-auto max-w-3xl text-center"
        >
          <motion.span
            variants={fadeInUp}
            className="inline-flex items-center gap-2 rounded-full border border-clinic-200 bg-clinic-50 px-3.5 py-1 text-xs font-semibold text-clinic-700"
          >
            <Building className="h-3.5 w-3.5" />
            About ClinicCare
          </motion.span>
          <motion.h1
            variants={fadeInUp}
            className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            Empowering healthier lives with accessible, modern healthcare
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="mt-4 text-base text-slate-600 leading-relaxed sm:text-lg"
          >
            Founded with a commitment to bridge the gap between patients and medical professionals,
            ClinicCare combines trusted clinical expertise with modern digital simplicity.
          </motion.p>
        </motion.div>

        {/* Impact Numbers */}
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {MILESTONES.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/40 bg-white/70 p-6 text-center shadow-glass-sm backdrop-blur-md"
            >
              <p className="text-2xl font-bold text-clinic-700 sm:text-3xl">{item.number}</p>
              <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Mission & Vision Section */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/60 bg-white/80 p-8 shadow-glass backdrop-blur-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-clinic-50 text-clinic-600">
              <Heart className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-900">Our Mission</h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              To deliver compassionate, comprehensive, and high-standard healthcare. We empower
              patients to easily find verified specialists, schedule timely visits without bureaucratic delays,
              and maintain continuous control over their medical journey.
            </p>
          </div>

          <div className="rounded-3xl border border-white/60 bg-white/80 p-8 shadow-glass backdrop-blur-md">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-900">Our Facilities</h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Equipped with modern consultation suites, specialized diagnostic referral systems,
              and dedicated post-consultation recovery advisory. Built for safety, accessibility,
              and patient tranquility.
            </p>
          </div>
        </div>

        {/* Core Values */}
        <div className="mt-16">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900">Our Guiding Values</h2>
            <p className="mt-2 text-sm text-slate-500">
              The foundational principles that guide every patient consultation.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-glass-sm transition-all duration-200 hover:shadow-glass hover:-translate-y-1"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${val.bg} ${val.color}`}>
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{val.title}</h3>
                  <p className="mt-2 text-xs text-slate-500 leading-relaxed">{val.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
