import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  HeartPulse,
  ArrowRight,
  Stethoscope,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import { loginPatient, loginDoctor, loginAdmin } from "../../services/authService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { ROLES } from "../../utils/constants.js";
import { fadeInUp, staggerChildren } from "../../components/animations/variants.js";

/**
 * Split-screen Dark Teal Glassmorphism login page inspired by Image 1.
 */
export default function Login() {
  const location = useLocation();
  const initialRole = location.state?.registeredRole || ROLES.PATIENT;

  const [role, setRole] = useState(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const successMessage = location.state?.message;

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const request =
        role === ROLES.ADMIN
          ? loginAdmin
          : role === ROLES.DOCTOR
          ? loginDoctor
          : loginPatient;
      const data = await request({ email: email.trim(), password });
      login(data.user, role, data.access_token);
      const fromPath = location.state?.from?.pathname
        ? `${location.state.from.pathname}${location.state.from.search || ""}`
        : null;
      const defaultPath =
        role === ROLES.ADMIN
          ? "/admin/dashboard"
          : role === ROLES.DOCTOR
          ? "/doctor/dashboard"
          : "/patient/dashboard";
      const redirectTo = fromPath || defaultPath;
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;
      const message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail) && detail[0]?.msg
          ? detail[0].msg
          : "We couldn't log you in with those details. Please check your credentials.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-12 sm:px-6">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerChildren}
        className="w-full max-w-4xl"
      >
        <GlassPanel padding="p-0" tone="strong" className="overflow-hidden">
          <div className="grid md:grid-cols-12">
            {/* Left Visual Clinic Showcase */}
            <div className="relative hidden min-h-[480px] flex-col justify-between overflow-hidden md:col-span-5 md:flex">
              <img
                src="/images/clinic-architecture.jpg"
                alt="Modern glass medical clinic architecture"
                className="absolute inset-0 h-full w-full object-cover brightness-75 saturate-75"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(175deg, rgba(3,23,22,0.70) 0%, rgba(3,47,48,0.58) 45%, rgba(3,23,22,0.92) 100%)",
                }}
              />

              <div className="relative z-10 p-8">
                <Link to="/" className="inline-flex items-center gap-2.5 group">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] shadow-teal-glow">
                    <HeartPulse className="h-4.5 w-4.5 text-white" strokeWidth={2.25} />
                  </div>
                  <span className="font-display text-lg font-bold text-white">
                    Clinic<span className="text-[#6BA3BE]">Care</span>
                  </span>
                </Link>
              </div>

              <div className="relative z-10 p-8">
                <h2 className="font-display text-3xl font-bold text-white">Welcome Back!</h2>
                <p className="mt-2 text-sm text-[#B8CDD7] leading-relaxed">
                  Sign in to access your appointments, clinical consultations, and digital
                  prescriptions.
                </p>
              </div>
            </div>

            {/* Right Form Panel */}
            <motion.div
              variants={fadeInUp}
              className="flex flex-col justify-center p-7 sm:p-10 md:col-span-7"
            >
              <div className="mb-6 md:hidden text-center">
                <h1 className="font-display text-2xl font-bold text-white">Welcome Back!</h1>
                <p className="mt-1 text-sm text-[#B8CDD7]">
                  Sign in to your {role} account to continue
                </p>
              </div>

              <div className="mb-6 hidden md:block">
                <h1 className="font-display text-2xl font-bold text-white">Sign In</h1>
                <p className="mt-1 text-sm text-[#89AAB9]">
                  Choose your portal role and enter your credentials
                </p>
              </div>

              {successMessage && (
                <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  <p className="text-sm font-medium text-emerald-100">{successMessage}</p>
                </div>
              )}

              {/* Role Selector */}
              <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/65 p-1.5">
                {[
                  { role: ROLES.PATIENT, label: "Patient", icon: User },
                  { role: ROLES.DOCTOR, label: "Doctor", icon: Stethoscope },
                  { role: ROLES.ADMIN, label: "Admin", icon: ShieldCheck },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = role === opt.role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => {
                        setRole(opt.role);
                        setError("");
                      }}
                      className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 ${
                        active
                          ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                          : "text-[#89AAB9] hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <Input
                  id="email"
                  label="Email address"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  leftIcon={<Mail className="h-4 w-4" />}
                />
                <Input
                  id="password"
                  label="Password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  leftIcon={<Lock className="h-4 w-4" />}
                />

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-sm text-rose-100"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                    <span>{error}</span>
                  </motion.div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full"
                  size="lg"
                  loading={isSubmitting}
                  rightIcon={!isSubmitting ? <ArrowRight className="h-4 w-4" /> : undefined}
                >
                  {isSubmitting ? "Signing in..." : `Sign in as ${role}`}
                </Button>
              </form>

              <p className="mt-6 border-t border-[#6BA3BE]/20 pt-5 text-center text-sm text-[#89AAB9]">
                {role === ROLES.ADMIN ? (
                  <span>Administrator access is provisioned internally by ClinicCare.</span>
                ) : role === ROLES.PATIENT ? (
                  <>
                    New here?{" "}
                    <Link
                      to="/register?role=patient"
                      className="font-semibold text-[#0C969C] hover:text-[#6BA3BE] hover:underline"
                    >
                      Create a patient account
                    </Link>
                  </>
                ) : (
                  <>
                    New doctor?{" "}
                    <Link
                      to="/register?role=doctor"
                      className="font-semibold text-[#0C969C] hover:text-[#6BA3BE] hover:underline"
                    >
                      Register as a doctor
                    </Link>
                  </>
                )}
              </p>
            </motion.div>
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
}
