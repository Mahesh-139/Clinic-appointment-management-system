import React, { lazy, Suspense, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  Shield,
  Clock,
  Users,
  Star,
  ArrowRight,
  CheckCircle,
  Stethoscope,
  FileText,
  Bell,
  Heart,
  Activity,
  Award,
  ChevronRight,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import { fadeInUp, staggerChildren, staggerFast } from "../../components/animations/variants.js";

// Lazy-load heavy 3D component for performance
//const HeroScene = lazy(() => import("../../components/HeroScene.jsx"));

// ── Static data ──────────────────────────────────────────────────────────────

const SERVICES = [
  {
    icon: Stethoscope,
    title: "General Consultation",
    description: "Routine checkups and everyday health concerns handled by experienced physicians.",
    color: "text-clinic-600",
    bg: "bg-clinic-50",
    border: "border-clinic-100",
  },
  {
    icon: Award,
    title: "Specialist Care",
    description: "Access qualified doctors across cardiology, dermatology, neurology and more.",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-100",
  },
  {
    icon: Activity,
    title: "Follow-up Visits",
    description: "Continued, personalised care with the same doctor who treated you.",
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "border-purple-100",
  },
  {
    icon: FileText,
    title: "Medical Records",
    description: "Your complete consultation history and diagnoses in one secure place.",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-100",
  },
  {
    icon: Bell,
    title: "Smart Reminders",
    description: "Appointment reminders and follow-up notifications so nothing slips through.",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
  },
  {
    icon: FileText,
    title: "Digital Prescriptions",
    description: "Access and download your prescriptions any time, from any device.",
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-100",
  },
];

const TRUST_STATS = [
  { value: "10K+", label: "Patients served" },
  { value: "50+", label: "Specialist doctors" },
  { value: "98%", label: "Satisfaction rate" },
  { value: "24h", label: "Avg booking time" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create your account",
    description: "Sign up in under 2 minutes and choose your account type.",
  },
  {
    step: "02",
    title: "Find your doctor",
    description: "Browse specialists, filter by availability, and read profiles.",
  },
  {
    step: "03",
    title: "Book a slot",
    description: "Pick a date and time that works for you and confirm instantly.",
  },
  {
    step: "04",
    title: "Get your care",
    description: "Attend your appointment and receive digital records and prescriptions.",
  },
];

// ── Section animation wrapper ─────────────────────────────────────────────────

function FadeSection({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <div className="overflow-x-hidden">
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] overflow-hidden bg-gradient-mesh flex items-center">
        {/* Background decorative elements */}
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-clinic-100/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-clinic-200/30 blur-3xl" />
        <div className="absolute top-1/2 right-1/4 h-48 w-48 rounded-full bg-blue-100/20 blur-2xl" />

        <div className="section-container relative w-full py-24 sm:py-32">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-24 items-center">
            {/* Left: Text content */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerChildren}
              className="max-w-xl"
            >
              {/* Badge */}
              <motion.div variants={fadeInUp} className="mb-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-clinic-200 bg-clinic-50 px-4 py-1.5 text-xs font-semibold text-clinic-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-clinic-500 animate-pulse" />
                  Trusted Healthcare Platform
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                variants={fadeInUp}
                className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]"
              >
                Your health,
                <br />
                <span className="bg-gradient-to-r from-clinic-600 to-clinic-400 bg-clip-text text-transparent">
                  beautifully
                </span>{" "}
                managed.
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="mt-6 text-lg text-slate-500 leading-relaxed max-w-lg"
              >
                ClinicCare connects you with expert doctors, lets you book appointments in
                seconds, and keeps all your medical records and prescriptions in one secure place.
              </motion.p>

              {/* CTAs */}
              <motion.div variants={fadeInUp} className="mt-10 flex flex-wrap gap-4">
                <Link to="/register">
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="h-5 w-5" />}
                  >
                    Book an appointment
                  </Button>
                </Link>
                <Link to="/doctors">
                  <Button variant="secondary" size="lg">
                    Browse doctors
                  </Button>
                </Link>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                variants={fadeInUp}
                className="mt-10 flex flex-wrap items-center gap-6"
              >
                {["No wait times", "Free registration", "Instant confirmation"].map((item) => (
                  <span key={item} className="flex items-center gap-2 text-sm text-slate-500">
                    <CheckCircle className="h-4 w-4 text-clinic-500" />
                    {item}
                  </span>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: 3D Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative hidden lg:block h-[520px]"
            >
              {/* Glass card composition — medical theme */}
              <div className="relative h-full w-full">
                {/* 3D Medical Scene Background */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">

                </div>

                {/* Main glass card */}
                <div className="absolute right-0 top-8 w-80 rounded-3xl border border-white/40 bg-white/70 p-6 shadow-glass-lg backdrop-blur-md">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic-600 shadow-clinic">
                      <Heart className="h-5 w-5 text-white" strokeWidth={2} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Next Appointment</p>
                      <p className="text-xs text-slate-500">Today, 2:30 PM</p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-clinic-50 p-3">
                    <p className="text-xs font-medium text-clinic-700">Dr. Sarah Johnson</p>
                    <p className="text-xs text-slate-500 mt-0.5">Cardiologist · In-person</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Confirmed
                    </span>
                    <span className="text-xs text-slate-400">Room 204</span>
                  </div>
                </div>

                {/* Floating stat card */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute left-0 top-20 w-56 rounded-2xl border border-white/40 bg-white/80 p-4 shadow-glass-lg backdrop-blur-md"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
                      <Activity className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Health score</p>
                      <p className="text-sm font-bold text-slate-900">Excellent</p>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-slate-100">
                    <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-clinic-500 to-clinic-400" />
                  </div>
                </motion.div>

                {/* Floating notification */}
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-16 right-4 w-64 rounded-2xl border border-white/40 bg-white/80 p-4 shadow-glass-lg backdrop-blur-md"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-50">
                      <Bell className="h-4 w-4 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">Prescription Ready</p>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        Your prescription from Dr. James is ready to download.
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Doctors count badge */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute left-12 bottom-32 rounded-xl border border-white/40 bg-white/80 px-4 py-2.5 shadow-glass backdrop-blur-md"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {["bg-clinic-400", "bg-blue-400", "bg-purple-400"].map((c, i) => (
                        <div key={i} className={`h-6 w-6 rounded-full ${c} border-2 border-white`} />
                      ))}
                    </div>
                    <p className="text-xs font-semibold text-slate-700">50+ doctors online</p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── TRUST STATS ──────────────────────────────────────── */}
      <section className="border-y border-slate-100 bg-white py-10">
        <div className="section-container">
          <FadeSection className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {TRUST_STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
              </div>
            ))}
          </FadeSection>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section className="bg-gradient-clinic-soft py-20 sm:py-28">
        <div className="section-container">
          <FadeSection className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-clinic-200 bg-white px-4 py-1.5 text-xs font-semibold text-clinic-700">
              Simple process
            </span>
            <h2 className="mt-4 section-title">
              Book your appointment
              <br />
              <span className="text-clinic-600">in 4 simple steps</span>
            </h2>
          </FadeSection>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, i) => (
              <FadeSection key={step.step} delay={i * 0.08}>
                <div className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-glass-sm h-full">
                  <span className="text-5xl font-black text-slate-100 leading-none select-none">
                    {step.step}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm text-slate-500 leading-relaxed">{step.description}</p>
                  {i < HOW_IT_WORKS.length - 1 && (
                    <ChevronRight className="absolute -right-3 top-1/2 hidden -translate-y-1/2 h-6 w-6 text-slate-200 lg:block" />
                  )}
                </div>
              </FadeSection>
            ))}
          </div>

          <FadeSection delay={0.4} className="mt-10 text-center">
            <Link to="/register">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                Get started free
              </Button>
            </Link>
          </FadeSection>
        </div>
      </section>

      {/* ── SERVICES ─────────────────────────────────────────── */}
      <section className="bg-white py-20 sm:py-28">
        <div className="section-container">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <FadeSection className="max-w-lg">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-600">
                What we offer
              </span>
              <h2 className="mt-4 section-title">
                Everything you need for{" "}
                <span className="text-clinic-600">complete care</span>
              </h2>
            </FadeSection>
            <FadeSection delay={0.1}>
              <Link to="/services" className="hidden sm:flex items-center gap-1 text-sm font-medium text-clinic-700 hover:text-clinic-800 hover:gap-2 transition-all">
                View all services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </FadeSection>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerFast}
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  variants={fadeInUp}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`group rounded-2xl border ${service.border} ${service.bg} p-6 transition-shadow duration-200 hover:shadow-glass`}
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-glass-sm`}>
                    <Icon className={`h-5 w-5 ${service.color}`} strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{service.title}</h3>
                  <p className="mt-2 text-sm text-slate-500 leading-relaxed">{service.description}</p>
                </motion.div>
              );
            })}
          </motion.div>

          <FadeSection delay={0.3} className="mt-6 sm:hidden text-center">
            <Link to="/services">
              <Button variant="ghost" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View all services
              </Button>
            </Link>
          </FadeSection>
        </div>
      </section>

      {/* ── MEET OUR DOCTORS ─────────────────────────────────── */}
      <section className="bg-slate-50 py-20 sm:py-28">
        <div className="section-container">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <FadeSection>
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600">
                Expert team
              </span>
              <h2 className="mt-4 section-title">
                World-class doctors,
                <br />
                <span className="text-clinic-600">ready when you need them</span>
              </h2>
              <p className="mt-4 section-subtitle">
                Our qualified team spans multiple specializations, with transparent
                availability so you always know exactly when you can be seen.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/doctors">
                  <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    View all doctors
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="secondary">Book now</Button>
                </Link>
              </div>
            </FadeSection>

            {/* Doctor cards preview */}
            <FadeSection delay={0.15} className="grid gap-4">
              {[
                { name: "Dr. Sarah Johnson", spec: "Cardiologist", exp: "12 yrs", color: "from-clinic-100 to-clinic-200", initial: "SJ" },
                { name: "Dr. Michael Chen", spec: "Neurologist", exp: "9 yrs", color: "from-blue-100 to-blue-200", initial: "MC" },
                { name: "Dr. Priya Sharma", spec: "Dermatologist", exp: "7 yrs", color: "from-purple-100 to-purple-200", initial: "PS" },
              ].map((doc) => (
                <div
                  key={doc.name}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-glass-sm"
                >
                  <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${doc.color} text-sm font-bold text-clinic-700`}>
                    {doc.initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{doc.name}</p>
                    <p className="text-xs text-clinic-600">{doc.spec}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-current" />
                    <span className="text-xs font-semibold text-slate-700">{doc.exp}</span>
                  </div>
                </div>
              ))}
              <p className="text-center text-sm text-slate-400">and 47 more specialists...</p>
            </FadeSection>
          </div>
        </div>
      </section>

      {/* ── INFO CARDS ───────────────────────────────────────── */}
      <section className="bg-white py-16">
        <div className="section-container">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Clock,
                title: "Working hours",
                body: "Mon – Sat: 9:00 AM – 7:00 PM",
                note: "Sunday: Closed",
                color: "text-clinic-600",
                bg: "bg-clinic-50",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                body: "Your records are encrypted and completely private.",
                note: "HIPAA compliant",
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                icon: Users,
                title: "Support",
                body: "Need help? Our team is here to assist you.",
                note: "Contact us any time",
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <FadeSection key={card.title}>
                  <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-glass-sm h-full">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.bg}`}>
                      <Icon className={`h-5 w-5 ${card.color}`} strokeWidth={1.75} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{card.title}</h3>
                      <p className="mt-1.5 text-sm text-slate-500">{card.body}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{card.note}</p>
                    </div>
                  </div>
                </FadeSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────── */}
      <section className="bg-gradient-clinic py-20 sm:py-28">
        <div className="section-container text-center">
          <FadeSection>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to take charge
              <br />
              of your health?
            </h2>
            <p className="mt-4 text-lg text-clinic-200 max-w-xl mx-auto leading-relaxed">
              Join thousands of patients who trust ClinicCare for expert medical consultations,
              easy scheduling, and comprehensive care management.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link to="/register">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-white text-clinic-700 hover:bg-white/90 shadow-glass-lg"
                  rightIcon={<ArrowRight className="h-5 w-5" />}
                >
                  Create free account
                </Button>
              </Link>
              <Link to="/doctors">
                <Button
                  size="lg"
                  className="border border-white/30 bg-transparent text-white hover:bg-white/10 shadow-none"
                  variant="ghost"
                >
                  Browse doctors
                </Button>
              </Link>
            </div>
          </FadeSection>
        </div>
      </section>
    </div>
  );
}
