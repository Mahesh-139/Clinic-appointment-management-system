import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Heart, ArrowRight, Stethoscope, User } from "lucide-react";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import { loginPatient, loginDoctor } from "../../services/authService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { ROLES } from "../../utils/constants.js";
import { fadeInUp, staggerChildren } from "../../components/animations/variants.js";

/**
 * Premium login page — patient/doctor role selector with glass card.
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
      const request = role === ROLES.DOCTOR ? loginDoctor : loginPatient;
      const data = await request({ email: email.trim(), password });
      login(data.user, role, data.access_token);
      const redirectTo =
        location.state?.from?.pathname ||
        (role === ROLES.DOCTOR ? "/doctor/dashboard" : "/patient/dashboard");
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
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 py-16 sm:px-6">
      {/* Background decorative */}
      <div className="absolute inset-0 bg-gradient-mesh pointer-events-none" />
      <div className="absolute top-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-clinic-100/40 blur-3xl pointer-events-none" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerChildren}
        className="relative w-full max-w-md"
      >
        {/* Header */}
        <motion.div variants={fadeInUp} className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2 group mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic-600 shadow-clinic group-hover:shadow-clinic-lg transition-all">
              <Heart className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold">
              <span className="text-clinic-700">Clinic</span>
              <span className="text-slate-800">Care</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1.5 text-sm text-slate-500">Sign in to your account to continue</p>
        </motion.div>

        {/* Glass card */}
        <motion.div
          variants={fadeInUp}
          className="rounded-3xl border border-white/40 bg-white/80 p-8 shadow-glass-lg backdrop-blur-md"
        >
          {/* Success message */}
          {successMessage && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="h-5 w-5 mt-0.5 flex-shrink-0 rounded-full bg-emerald-500 flex items-center justify-center">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <p className="text-sm text-emerald-800">{successMessage}</p>
            </div>
          )}

          {/* Role Selector */}
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            {[
              { role: ROLES.PATIENT, label: "Patient", icon: User },
              { role: ROLES.DOCTOR, label: "Doctor", icon: Stethoscope },
            ].map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => { setRole(opt.role); setError(""); }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-150 ${
                    role === opt.role
                      ? "bg-white text-clinic-700 shadow-glass-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Form */}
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
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
                role="alert"
              >
                {error}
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

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-slate-500">
            {role === ROLES.PATIENT ? (
              <>
                New here?{" "}
                <Link
                  to="/register?role=patient"
                  className="font-semibold text-clinic-700 hover:text-clinic-800 hover:underline"
                >
                  Create a patient account
                </Link>
              </>
            ) : (
              <>
                New doctor?{" "}
                <Link
                  to="/register?role=doctor"
                  className="font-semibold text-clinic-700 hover:text-clinic-800 hover:underline"
                >
                  Register as a doctor
                </Link>
              </>
            )}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
