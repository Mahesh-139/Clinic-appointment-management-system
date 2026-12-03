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
import GlassPanel from "../../components/GlassPanel.jsx";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const SERVICES_DATA = [
  {
    icon: Stethoscope,
    title: "General Medical Consultation",
    badge: "Primary Care",
    description:
      "Comprehensive evaluations, management of everyday health concerns, and personalized wellness plans.",
    features: ["Symptom assessment", "Structured treatment plans", "Preventative guidance"],
  },
  {
    icon: Award,
    title: "Specialist Physician Care",
    badge: "Specialty",
    description:
      "Direct appointments with registered practitioners across Cardiology, Dermatology, Neurology, Orthopedics, and more.",
    features: ["In-depth specialty reviews", "Targeted diagnostic plans", "Experience-sorted directory"],
  },
  {
    icon: Activity,
    title: "Follow-up & Continuous Care",
    badge: "Continuous Care",
    description:
      "Ongoing medical oversight with follow-up scheduling and connected access to prior consultation notes.",
    features: ["Follow-up date tracking", "Consultation status updates", "Direct doctor notes"],
  },
  {
    icon: FileCheck,
    title: "Schedule & Slot Management",
    badge: "Scheduling",
    description:
      "Real-time appointment slot calculation respecting doctor working hours, break times, and leave dates.",
    features: ["Double-booking prevention", "Easy rescheduling", "Instant cancellation alerts"],
  },
  {
    icon: Pill,
    title: "Digital Prescription Management",
    badge: "Prescriptions",
    description:
      "Digital prescriptions and uploaded prescription documents issued following consultation and accessible anytime.",
    features: ["Secure PDF & image downloads", "Dosage instructions", "Automatic patient alerts"],
  },
  {
    icon: ClipboardList,
    title: "Unified Health Records",
    badge: "Records",
    description:
      "A centralized consultation archive keeping symptoms, diagnoses, and treatment plans organized.",
    features: ["Chronological visit log", "Shared history for care continuity", "Always accessible by patient"],
  },
];

export default function Services() {
  return (
    <div className="min-h-screen py-12 sm:py-16">
      <div className="section-container">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 px-4 py-1.5 text-xs font-semibold text-[#6BA3BE] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#0C969C]" />
            Healthcare Offerings
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Comprehensive clinical services designed around your needs
          </h1>
          <p className="mt-4 text-base text-[#B8CDD7] leading-relaxed sm:text-lg">
            From routine checkups to specialized consultations, explore our integrated patient care
            capabilities.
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
                className="glass-panel group relative flex flex-col justify-between p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#0C969C]/45 hover:shadow-glass-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                      <Icon className="h-6 w-6" strokeWidth={1.85} />
                    </div>
                    <span className="rounded-full border border-[#6BA3BE]/25 bg-[#274D60]/45 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
                      {srv.badge}
                    </span>
                  </div>

                  <h2 className="mt-5 text-lg font-bold text-white transition-colors group-hover:text-[#6BA3BE]">
                    {srv.title}
                  </h2>
                  <p className="mt-2.5 text-xs text-[#B8CDD7] leading-relaxed sm:text-sm">
                    {srv.description}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-[#6BA3BE]/20 pt-4">
                    {srv.features.map((feat) => (
                      <div key={feat} className="flex items-center gap-2 text-xs text-[#D7E5EC]">
                        <div className="h-1.5 w-1.5 rounded-full bg-[#0C969C]" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-7 pt-2">
                  <Link to="/doctors">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full justify-between"
                      rightIcon={<ArrowRight className="h-4 w-4" />}
                    >
                      Browse Doctors
                    </Button>
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Banner CTA */}
        <GlassPanel
          tone="strong"
          padding="p-8 sm:p-12"
          className="mt-16 flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left"
        >
          <div className="max-w-xl">
            <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
              Need an appointment with a specialist?
            </h3>
            <p className="mt-2 text-sm text-[#B8CDD7]">
              Browse available doctor profiles or register to reserve an upcoming consultation slot.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/doctors">
              <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Find Available Doctors
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="glass" size="md">
                Clinic Contact
              </Button>
            </Link>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
