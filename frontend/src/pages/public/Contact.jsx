import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Car,
  CheckCircle,
  Send,
  MessageSquare,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import { fadeInUp, staggerChildren } from "../../components/animations/variants.js";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSubmitted(true);
  }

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
            <MessageSquare className="h-3.5 w-3.5" />
            Get In Touch
          </motion.span>
          <motion.h1
            variants={fadeInUp}
            className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            We're here to help with your healthcare needs
          </motion.h1>
          <motion.p
            variants={fadeInUp}
            className="mt-4 text-base text-slate-600 leading-relaxed sm:text-lg"
          >
            Have a question about appointment booking, clinic facilities, or physician availability?
            Reach out through the contact options below.
          </motion.p>
        </motion.div>

        {/* Main 2-column layout */}
        <div className="mt-14 grid gap-8 lg:grid-cols-5">
          {/* Contact Details (2 cols) */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-glass backdrop-blur-md">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-clinic-50 text-clinic-600">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Clinic Address</h3>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                    123 Wellness Avenue, Medical District
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">Building A, Central Plaza</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-glass backdrop-blur-md">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Phone Support</h3>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">+1 (555) 010-2030</p>
                  <p className="text-xs text-slate-400 mt-0.5">Mon–Sat: 8:30 AM – 7:30 PM</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-glass backdrop-blur-md">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Email Inquiries</h3>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">contact@cliniccare.example</p>
                  <p className="text-xs text-slate-400 mt-0.5">We reply within 24 business hours</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-glass backdrop-blur-md">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Consultation Hours</h3>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">Monday – Saturday: 9:00 AM – 7:00 PM</p>
                  <p className="text-xs text-red-500 font-medium mt-0.5">Sunday: Emergency On-Call Only</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-glass backdrop-blur-md">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Car className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Parking &amp; Accessibility</h3>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                    Dedicated patient parking on Level B1. Step-free wheelchair access at Main Entrance.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Message Form (3 cols) */}
          <div className="rounded-3xl border border-white/60 bg-white/80 p-8 shadow-glass backdrop-blur-md lg:col-span-3">
            <h2 className="text-xl font-bold text-slate-900">Send an inquiry</h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Submit your questions or requests. Our administrative team will reach back out shortly.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle className="mx-auto h-10 w-10 text-emerald-600" />
                <h3 className="mt-3 text-base font-bold text-emerald-900">Thank you for reaching out</h3>
                <p className="mt-1 text-xs text-emerald-700">
                  Your message has been recorded. Our reception coordinator will review it shortly.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: "", email: "", subject: "", message: "" });
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                  <label htmlFor="contact-msg" className="mb-2 block text-sm font-medium text-slate-700">
                    Message <span className="text-red-500">*</span>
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

                <Button type="submit" variant="primary" size="md" className="w-full sm:w-auto" rightIcon={<Send className="h-4 w-4" />}>
                  Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
