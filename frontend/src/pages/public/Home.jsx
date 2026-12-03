import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  ShieldCheck,
  Clock,
  Users,
  ArrowRight,
  CheckCircle2,
  Stethoscope,
  FileText,
  Bell,
  HeartPulse,
  Activity,
  Award,
  ChevronRight,
  CalendarCheck,
  Pill,
  Lock,
  Sparkles,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import DoctorCard from "../../components/DoctorCard.jsx";
import { searchDoctors } from "../../services/doctorService.js";
import { fadeInUp, staggerChildren, staggerFast } from "../../components/animations/variants.js";

const PLATFORM_PILLARS = [
  {
    icon: CalendarCheck,
    title: "Conflict-Free Slots",
    subtitle: "Automated double-booking prevention",
  },
  {
    icon: Lock,
    title: "Role-Based Access",
    subtitle: "Dedicated Patient & Doctor portals",
  },
  {
    icon: FileText,
    title: "Unified Health Records",
    subtitle: "Consultations, diagnoses & follow-ups",
  },
  {
    icon: Pill,
    title: "Digital Prescriptions",
    subtitle: "Secure PDF & image Rx downloads",
  },
];

const SERVICES = [
  {
    icon: Stethoscope,
    title: "General Consultation",
    description: "Routine checkups and everyday health concerns handled by experienced physicians.",
  },
  {
    icon: Award,
    title: "Specialist Care",
    description: "Browse doctors across cardiology, dermatology, neurology, and other disciplines.",
  },
  {
    icon: Activity,
    title: "Follow-up Visits",
    description: "Continued care with full visibility into prior diagnoses and treatment plans.",
  },
  {
    icon: FileText,
    title: "Medical Records",
    description: "Your complete consultation history, symptoms, and diagnoses in one secure place.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description: "Instant alerts when appointments are confirmed, rescheduled, or cancelled.",
  },
  {
    icon: Pill,
    title: "Digital Prescriptions",
    description: "Access and download doctor-issued prescription files any time from your portal.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create your account",
    description: "Register as a patient or verify your practice as a clinic doctor.",
  },
  {
    step: "02",
    title: "Find your doctor",
    description: "Filter specialists by name, medical discipline, experience, and day.",
  },
  {
    step: "03",
    title: "Book an open slot",
    description: "View real-time working hours and reserve an available time without conflicts.",
  },
  {
    step: "04",
    title: "Access your care",
    description: "Track visit status, read consultation notes, and download prescriptions.",
  },
];

const PATIENT_CAPABILITIES = [
  "Search doctors by specialization, experience, and weekly availability",
  "Book, reschedule, or cancel appointments directly from your portal",
  "View chronological consultation records, diagnoses, and follow-up dates",
  "Download doctor-uploaded prescriptions and receive instant status alerts",
];

const DOCTOR_CAPABILITIES = [
  "Configure recurring weekly working hours, break windows, and leave dates",
  "Manage today's queue and transition visits from booked to completed",
  "Record symptoms, diagnosis, treatment plans, and follow-up timelines",
  "Upload PDF or image prescriptions and review shared patient history",
];

function FadeSection({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [featuredDoctors, setFeaturedDoctors] = useState([]);

  useEffect(() => {
    let isMounted = true;
    searchDoctors()
      .then((data) => {
        if (isMounted && Array.isArray(data)) {
          setFeaturedDoctors(data.slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* ── HERO SECTION ─────────────────────────────────────────── */}
      <section className="relative flex min-h-[82vh] items-center py-14 sm:py-20">
        <div className="section-container relative w-full">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left: Messaging & CTA */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerChildren}
              className="lg:col-span-6"
            >
              <motion.div variants={fadeInUp} className="mb-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-4 py-1.5 text-xs font-semibold text-[#97C3D6] backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5 text-[#0C969C]" />
                  ClinicCare Appointment Platform
                </span>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]"
              >
                Your Health,
                <br />
                <span className="bg-gradient-to-r from-[#0C969C] via-[#6BA3BE] to-[#97C3D6] bg-clip-text text-transparent">
                  Our Priority.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="mt-6 max-w-xl text-base text-[#B8CDD7] leading-relaxed sm:text-lg"
              >
                Book appointments, consult experienced doctors, and manage your medical records
                and prescriptions in one calm, secure healthcare workspace.
              </motion.p>

              {/* CTAs */}
              <motion.div variants={fadeInUp} className="mt-9 flex flex-wrap items-center gap-4">
                <Link to="/register">
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="h-5 w-5" />}
                  >
                    Book Appointment
                  </Button>
                </Link>
                <Link to="/doctors">
                  <Button variant="glass" size="lg">
                    Browse Doctors
                  </Button>
                </Link>
              </motion.div>

              {/* Assurance Chips */}
              <motion.div
                variants={fadeInUp}
                className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3"
              >
                {[
                  "Real-time slot validation",
                  "Patient & doctor portals",
                  "Instant visit alerts",
                ].map((item) => (
                  <span key={item} className="flex items-center gap-2 text-sm text-[#B8CDD7]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0C969C]" />
                    {item}
                  </span>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: Frosted Glass Framed Clinical Consultation Photography */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <GlassPanel padding="p-3 sm:p-4" className="relative overflow-hidden">
                <div className="relative overflow-hidden rounded-2xl border border-[#6BA3BE]/25 bg-[#031716]">
                  <img
                    src="/images/hero-consultation.jpg"
                    alt="Physician reviewing patient information on a tablet in a modern clinic office"
                    className="h-72 w-full object-cover object-[50%_20%] brightness-95 contrast-[1.03] sm:h-[22rem]"
                  />
                  {/* Subtle Dark Teal Vignette preserving natural lighting */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(3,23,22,0.12) 0%, rgba(3,47,48,0.22) 52%, rgba(3,23,22,0.90) 100%)",
                    }}
                  />

                  {/* Top Glass Pill */}
                  <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/30 bg-[#031716]/75 px-3.5 py-1.5 text-xs font-semibold text-[#E4F0F5] backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-[#0C969C]" />
                    Conflict-Free Scheduling
                  </div>

                  {/* Bottom Frosted Status Bar */}
                  <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/85 p-4 backdrop-blur-xl">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                          <HeartPulse className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">Coordinated Clinical Care</p>
                          <p className="text-xs text-[#B8CDD7]">
                            Appointments, records &amp; digital prescriptions synced per visit
                          </p>
                        </div>
                      </div>
                      <Link to="/doctors">
                        <span className="inline-flex items-center gap-1 rounded-xl border border-[#6BA3BE]/30 bg-[#274D60]/50 px-3 py-1.5 text-xs font-semibold text-[#E4F0F5] transition-colors hover:bg-[#0A7075]/50">
                          Explore
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>
              </GlassPanel>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── PLATFORM PILLARS ─────────────────────────────────────── */}
      <section className="py-6">
        <div className="section-container">
          <FadeSection className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLATFORM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <GlassPanel key={pillar.title} padding="p-5" className="rounded-2xl">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                      <Icon className="h-5 w-5" strokeWidth={2} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">{pillar.title}</p>
                      <p className="mt-0.5 text-xs text-[#89AAB9]">{pillar.subtitle}</p>
                    </div>
                  </div>
                </GlassPanel>
              );
            })}
          </FadeSection>
        </div>
      </section>

      {/* ── PATIENT & DOCTOR PORTALS ─────────────────────────────── */}
      <section className="py-16 sm:py-24">
        <div className="section-container">
          <FadeSection className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 px-4 py-1.5 text-xs font-semibold text-[#6BA3BE] backdrop-blur-md">
              Built for every care role
            </span>
            <h2 className="mt-4 section-title">
              Tailored experiences for{" "}
              <span className="text-[#0C969C]">patients and doctors</span>
            </h2>
            <p className="section-subtitle">
              Role-segregated portals keep clinical documentation organized and appointment
              scheduling clear.
            </p>
          </FadeSection>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <FadeSection delay={0.05}>
              <GlassPanel className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                      <HeartPulse className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-[#0C969C]/35 bg-[#0A7075]/30 px-3 py-1 text-xs font-bold text-[#97C3D6]">
                      For Patients
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-white">
                    Seamless booking &amp; personal health archive
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {PATIENT_CAPABILITIES.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#B8CDD7]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0C969C]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7 border-t border-[#6BA3BE]/20 pt-5">
                  <Link to="/register?role=patient">
                    <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      Register as Patient
                    </Button>
                  </Link>
                </div>
              </GlassPanel>
            </FadeSection>

            <FadeSection delay={0.12}>
              <GlassPanel className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#6BA3BE]/30 bg-[#274D60]/60 text-[#6BA3BE] shadow-glass-sm">
                      <Stethoscope className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-[#6BA3BE]/30 bg-[#274D60]/50 px-3 py-1 text-xs font-bold text-[#B8CDD7]">
                      For Doctors
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-white">
                    Structured consultations &amp; schedule control
                  </h3>
                  <ul className="mt-4 space-y-3">
                    {DOCTOR_CAPABILITIES.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#B8CDD7]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6BA3BE]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-7 border-t border-[#6BA3BE]/20 pt-5">
                  <Link to="/register?role=doctor">
                    <Button variant="secondary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
                      Register as Doctor
                    </Button>
                  </Link>
                </div>
              </GlassPanel>
            </FadeSection>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────── */}
      <section className="py-16 sm:py-20">
        <div className="section-container">
          <FadeSection className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 px-4 py-1.5 text-xs font-semibold text-[#6BA3BE] backdrop-blur-md">
              Simple workflow
            </span>
            <h2 className="mt-4 section-title">
              Book your appointment{" "}
              <span className="text-[#0C969C]">in 4 simple steps</span>
            </h2>
          </FadeSection>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((step, i) => (
              <FadeSection key={step.step} delay={i * 0.07}>
                <GlassPanel className="relative h-full">
                  <span className="bg-gradient-to-r from-[#0C969C] to-[#6BA3BE] bg-clip-text font-display text-4xl font-extrabold text-transparent">
                    {step.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm text-[#B8CDD7] leading-relaxed">{step.description}</p>
                  {i < HOW_IT_WORKS.length - 1 && (
                    <ChevronRight className="absolute -right-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 text-[#6BA3BE]/50 lg:block" />
                  )}
                </GlassPanel>
              </FadeSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES GRID ────────────────────────────────────────── */}
      <section className="py-16 sm:py-20">
        <div className="section-container">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <FadeSection className="max-w-lg">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 px-4 py-1.5 text-xs font-semibold text-[#6BA3BE] backdrop-blur-md">
                What we offer
              </span>
              <h2 className="mt-4 section-title">
                Everything you need for{" "}
                <span className="text-[#6BA3BE]">complete care</span>
              </h2>
            </FadeSection>
            <FadeSection delay={0.1}>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6BA3BE] transition-all hover:gap-2.5 hover:text-white"
              >
                View all services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </FadeSection>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={staggerFast}
            className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  variants={fadeInUp}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className="glass-panel p-6 transition-all duration-200 hover:border-[#0C969C]/45 hover:shadow-glass-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{service.title}</h3>
                  <p className="mt-2 text-sm text-[#B8CDD7] leading-relaxed">
                    {service.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ── LIVE DOCTORS DIRECTORY PREVIEW ───────────────────────── */}
      <section className="py-16 sm:py-20">
        <div className="section-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <FadeSection className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 px-4 py-1.5 text-xs font-semibold text-[#6BA3BE] backdrop-blur-md">
                Medical Directory
              </span>
              <h2 className="mt-4 section-title">
                Qualified doctors,{" "}
                <span className="text-[#0C969C]">transparent schedules</span>
              </h2>
              <p className="section-subtitle">
                Search registered physicians by specialization, experience, and weekly
                availability before choosing your consultation slot.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/doctors">
                  <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Browse Directory
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="glass">Create Account</Button>
                </Link>
              </div>
            </FadeSection>

            <FadeSection delay={0.1} className="space-y-3 lg:col-span-7">
              {featuredDoctors.length > 0 ? (
                featuredDoctors.map((doc) => (
                  <DoctorCard
                    key={doc.id}
                    doctor={doc}
                    onViewProfile={() => navigate(`/doctors/${doc.id}`)}
                  />
                ))
              ) : (
                <GlassPanel className="text-center sm:text-left">
                  <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                      <Stethoscope className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-white">
                        Explore the Live Physician Directory
                      </h3>
                      <p className="mt-1.5 text-sm text-[#B8CDD7] leading-relaxed">
                        View registered clinic doctors, filter by specialization or available day of
                        the week, and inspect consultation details directly in the directory.
                      </p>
                      <div className="mt-4">
                        <Link to="/doctors">
                          <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                            Open Doctor Directory
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </GlassPanel>
              )}
            </FadeSection>
          </div>
        </div>
      </section>

      {/* ── CLINIC INFO CARDS ────────────────────────────────────── */}
      <section className="py-10">
        <div className="section-container">
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              {
                icon: Clock,
                title: "Clinic Hours",
                body: "Mon – Sat: 9:00 AM – 7:00 PM",
                note: "Sunday: Closed",
              },
              {
                icon: ShieldCheck,
                title: "Secure & Confidential",
                body: "Role-based access controls protect patient records and prescriptions.",
                note: "JWT authenticated portals",
              },
              {
                icon: Users,
                title: "Patient Support",
                body: "Questions about booking or clinic hours? Our team is happy to assist.",
                note: "Reach out anytime",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <FadeSection key={card.title}>
                  <GlassPanel className="h-full" padding="p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                      <Icon className="h-5 w-5" strokeWidth={1.85} />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-white">{card.title}</h3>
                    <p className="mt-1.5 text-sm text-[#B8CDD7]">{card.body}</p>
                    <p className="mt-1 text-xs font-medium text-[#6BA3BE]">{card.note}</p>
                  </GlassPanel>
                </FadeSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24">
        <div className="section-container">
          <FadeSection>
            <GlassPanel
              tone="strong"
              padding="p-8 sm:p-14"
              className="relative overflow-hidden text-center"
            >
              <div className="pointer-events-none absolute -top-16 left-1/4 h-48 w-48 rounded-full bg-[#0C969C]/20 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 right-1/4 h-48 w-48 rounded-full bg-[#6BA3BE]/20 blur-3xl" />
              <h2 className="relative font-display text-3xl font-bold text-white sm:text-4xl">
                Ready to manage your care with clarity?
              </h2>
              <p className="relative mx-auto mt-4 max-w-xl text-base text-[#B8CDD7] leading-relaxed sm:text-lg">
                Create your patient or doctor account to schedule appointments, review medical
                histories, and access digital prescriptions in one place.
              </p>
              <div className="relative mt-8 flex flex-wrap justify-center gap-4">
                <Link to="/register">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-5 w-5" />}>
                    Create Free Account
                  </Button>
                </Link>
                <Link to="/doctors">
                  <Button variant="secondary" size="lg">
                    Browse Doctors
                  </Button>
                </Link>
              </div>
            </GlassPanel>
          </FadeSection>
        </div>
      </section>
    </div>
  );
}
