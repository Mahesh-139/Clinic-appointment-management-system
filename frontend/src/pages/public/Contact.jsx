import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Car,
  CheckCircle2,
  Send,
  MessageSquare,
  AlertCircle,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import { submitEnquiry } from "../../services/enquiryService.js";
import { fadeInUp, staggerChildren } from "../../components/animations/variants.js";

const CONTACT_ITEMS = [
  {
    icon: MapPin,
    title: "Clinic Address",
    primary: "Melinpete,Hosakote,Bengaluru-562114",
    secondary: "Sri Vinayaka Clinic",
  },
  {
    icon: Phone,
    title: "Phone Support",
    primary: "+91 9110229139",
    secondary: "Mon–Sat: 8:30 AM – 7:30 PM",
  },
  {
    icon: Mail,
    title: "Email Inquiries",
    primary: "contact@cliniccare.com",
    secondary: "We reply within 24 business hours",
  },
  {
    icon: Clock,
    title: "Consultation Hours",
    primary: "Monday – Saturday: 9:00 AM – 7:00 PM",
    secondary: "Sunday: Closed",
  },
  {
    icon: Car,
    title: "Parking & Accessibility",
    primary: "Dedicated patient parking on Level B1. Step-free wheelchair access at Main Entrance.",
    secondary: null,
  },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setSubmitError("Please provide your name, email address, and message.");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitEnquiry({
        sender_name: form.name.trim(),
        sender_email: form.email.trim(),
        subject: form.subject.trim() || undefined,
        message: form.message.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail) && detail[0]?.msg
          ? detail[0].msg
          : "Unable to submit your inquiry right now. Please try again.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen py-12 sm:py-16">
      <div className="section-container">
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
            <MessageSquare className="h-3.5 w-3.5 text-[#0C969C]" />
            Get In Touch
          </motion.span>
          <motion.h1
            variants={fadeInUp}
            className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl"
          >
            We're here to help with your healthcare needs
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="mt-4 text-base text-[#B8CDD7] leading-relaxed sm:text-lg"
          >
            Have a question about appointment booking, clinic facilities, or physician
            availability? Reach out through the contact options below.
          </motion.p>
        </motion.div>

        <div className="mt-14 grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <GlassPanel padding="p-3" className="overflow-hidden rounded-2xl">
              <div className="relative h-40 overflow-hidden rounded-xl border border-[#6BA3BE]/20">
                <img
                  src="/images/clinic-architecture.jpg"
                  alt="Modern medical clinic building exterior"
                  className="h-full w-full object-cover object-center brightness-90"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(3,23,22,0.10) 0%, rgba(3,47,48,0.45) 60%, rgba(3,23,22,0.88) 100%)",
                  }}
                />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-xs font-bold text-white">ClinicCare · Sri Vinayaka Clinic</p>
                  <p className="text-[11px] text-[#B8CDD7]">Melinpete, Hosakote, Bengaluru-562114</p>
                </div>
              </div>
            </GlassPanel>

            {CONTACT_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <GlassPanel key={item.title} padding="p-5" className="rounded-2xl">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{item.title}</h3>
                      <p className="mt-1 text-xs text-[#D7E5EC] sm:text-sm">{item.primary}</p>
                      {item.secondary && (
                        <p className="mt-0.5 text-xs font-medium text-[#89AAB9]">
                          {item.secondary}
                        </p>
                      )}
                    </div>
                  </div>
                </GlassPanel>
              );
            })}
          </div>

          <GlassPanel padding="p-7 sm:p-8" tone="strong" className="lg:col-span-3">
            <h2 className="text-xl font-bold text-white">Send an inquiry</h2>
            <p className="mt-1 text-xs text-[#89AAB9] sm:text-sm">
              Submit your questions or requests. Our reception team will follow up shortly.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-300" />
                <h3 className="mt-3 text-base font-bold text-white">
                  Thank you for reaching out
                </h3>
                <p className="mt-1 text-xs text-emerald-100 sm:text-sm">
                  Your message has been recorded. Our reception coordinator will review it shortly.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-5"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: "", email: "", subject: "", message: "" });
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    id="contact-name"
                    label="Your Name"
                    required
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <Input
                    id="contact-email"
                    label="Email Address"
                    type="email"
                    required
                    placeholder="jane@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>

                <Input
                  id="contact-subject"
                  label="Subject"
                  placeholder="e.g. Appointment inquiry or facility question"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />

                <div>
                  <label
                    htmlFor="contact-msg"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
                  >
                    Message <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can we assist you today?"
                    className="input-field resize-none"
                  />
                </div>

                {submitError && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-sm text-rose-100">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                    <span>{submitError}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                  rightIcon={!isSubmitting ? <Send className="h-4 w-4" /> : undefined}
                >
                  {isSubmitting ? "Sending inquiry..." : "Send Message"}
                </Button>
              </form>
            )}
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
