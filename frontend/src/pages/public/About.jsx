import React from "react";
import { motion } from "framer-motion";
import {
  HeartPulse,
  ShieldCheck,
  Users,
  Award,
  Building,
  Activity,
  CalendarCheck,
  FileText,
} from "lucide-react";
import GlassPanel from "../../components/GlassPanel.jsx";
import { fadeInUp, staggerChildren } from "../../components/animations/variants.js";

const VALUES = [
  {
    icon: HeartPulse,
    title: "Patient-Centered Care",
    description:
      "Every decision starts and ends with the well-being, dignity, and comfort of the individuals we serve.",
  },
  {
    icon: ShieldCheck,
    title: "Uncompromising Integrity",
    description:
      "Strict clinical confidentiality, role-based access control, and transparent care pathways at every step.",
  },
  {
    icon: Award,
    title: "Clinical Excellence",
    description:
      "Structured consultation documentation, verified practitioner onboarding, and continuous care oversight.",
  },
  {
    icon: Activity,
    title: "Digital Healthcare",
    description:
      "Frictionless scheduling, instant prescription access, and centralized medical history at your fingertips.",
  },
];

const HIGHLIGHTS = [
  {
    icon: CalendarCheck,
    title: "Double-Booking Prevention",
    label: "Conflict-free slot calculation & locking",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Portals",
    label: "Segregated Patient & Doctor workflows",
  },
  {
    icon: FileText,
    title: "Unified Medical Records",
    label: "Structured symptoms, diagnoses & notes",
  },
  {
    icon: Users,
    title: "Direct Care Continuity",
    label: "Shared history across clinic visits",
  },
];

export default function About() {
  return (
    <div className="min-h-screen py-12 sm:py-16">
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
            className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 px-4 py-1.5 text-xs font-semibold text-[#6BA3BE] backdrop-blur-md"
          >
            <Building className="h-3.5 w-3.5 text-[#0C969C]" />
            About ClinicCare
          </motion.span>
          <motion.h1
            variants={fadeInUp}
            className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl"
          >
            Empowering healthier lives with accessible, modern healthcare
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="mt-4 text-base text-[#B8CDD7] leading-relaxed sm:text-lg"
          >
            Built to bridge the gap between patients and medical professionals, ClinicCare
            combines trusted clinical workflows with modern digital simplicity.
          </motion.p>
        </motion.div>

        {/* System Highlights */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <GlassPanel key={item.title} padding="p-6" className="rounded-2xl text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-base font-bold text-white">{item.title}</p>
                <p className="mt-1 text-xs font-medium text-[#89AAB9]">{item.label}</p>
              </GlassPanel>
            );
          })}
        </div>

        {/* Visual Showcase + Mission */}
        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-12">
          <GlassPanel padding="p-3" className="overflow-hidden lg:col-span-5">
            <div className="relative h-64 overflow-hidden rounded-2xl border border-[#6BA3BE]/25 lg:h-full">
              <img
                src="/images/clinic-care.jpg"
                alt="Physician smiling in a modern clinic consultation room"
                className="h-full w-full object-cover object-[50%_18%] brightness-95"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(3,23,22,0.08) 0%, rgba(3,47,48,0.42) 65%, rgba(3,23,22,0.88) 100%)",
                }}
              />
              <div className="absolute inset-x-4 bottom-4 rounded-xl border border-[#6BA3BE]/25 bg-[#031716]/80 p-3.5 backdrop-blur-md">
                <p className="text-xs font-bold text-white">Coordinated Patient &amp; Doctor Care</p>
                <p className="mt-0.5 text-[11px] text-[#B8CDD7]">
                  Transparent scheduling, visit histories, and digital prescriptions.
                </p>
              </div>
            </div>
          </GlassPanel>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            <GlassPanel padding="p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                <HeartPulse className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold text-white">Our Mission</h2>
              <p className="mt-3 text-sm text-[#B8CDD7] leading-relaxed">
                To deliver compassionate, well-coordinated healthcare scheduling. We empower
                patients to find specialists, schedule timely visits without administrative delays,
                and maintain continuous access to their consultation records and prescriptions.
              </p>
            </GlassPanel>

            <GlassPanel padding="p-7" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#6BA3BE]/30 bg-[#274D60]/55 text-[#6BA3BE] shadow-glass-sm">
                  <Users className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-white">Clinical Environment</h2>
                <p className="mt-3 text-sm text-[#B8CDD7] leading-relaxed">
                  Clean examination suites paired with transparent doctor availability and structured
                  post-visit summaries.
                </p>
              </div>
              <div className="relative h-28 overflow-hidden rounded-xl border border-[#6BA3BE]/20">
                <img
                  src="/images/clinic-exam-room.jpg"
                  alt="Modern clinic examination and diagnostic suite"
                  className="h-full w-full object-cover object-center brightness-90"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(3,23,22,0.12) 0%, rgba(3,47,48,0.55) 100%)",
                  }}
                />
              </div>
            </GlassPanel>
          </div>
        </div>

        {/* Core Values */}
        <div className="mt-16">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Our Guiding Values
            </h2>
            <p className="mt-2 text-sm text-[#89AAB9]">
              The foundational principles that guide every patient consultation.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <GlassPanel
                  key={val.title}
                  padding="p-6"
                  className="rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:border-[#0C969C]/45"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{val.title}</h3>
                  <p className="mt-2 text-xs text-[#B8CDD7] leading-relaxed">{val.description}</p>
                </GlassPanel>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
