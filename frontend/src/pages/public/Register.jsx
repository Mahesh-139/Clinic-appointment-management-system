import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Lock,
  Heart,
  Stethoscope,
  Award,
  Briefcase,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import { registerPatient, registerDoctor } from "../../services/authService.js";
import { ROLES } from "../../utils/constants.js";
import {
  isValidEmail,
  isNonEmpty,
  isValidPassword,
  passwordsMatch,
} from "../../utils/validators.js";
import { fadeInUp, staggerChildren } from "../../components/animations/variants.js";

export default function Register() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") === ROLES.DOCTOR ? ROLES.DOCTOR : ROLES.PATIENT;

  const [role, setRole] = useState(initialRole);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    specialization: "",
    qualification: "",
    experienceYears: "",
    consultationInfo: "",
    adminEmail: "",
    adminPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const navigate = useNavigate();

  function updateField(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function validate() {
    const nextErrors = {};
    if (!isNonEmpty(form.fullName)) nextErrors.fullName = "Full name is required.";
    if (!isValidEmail(form.email)) nextErrors.email = "Enter a valid email address.";
    if (!isValidPassword(form.password)) nextErrors.password = "Use at least 8 characters.";
    if (!passwordsMatch(form.password, form.confirmPassword)) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (role === ROLES.DOCTOR) {
      if (!isNonEmpty(form.specialization)) {
        nextErrors.specialization = "Specialization is required for doctors.";
      }
      if (!isValidEmail(form.adminEmail)) {
        nextErrors.adminEmail = "Admin email is required.";
      }
      if (!isNonEmpty(form.adminPassword)) {
        nextErrors.adminPassword = "Admin password is required.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (role === ROLES.PATIENT) {
        await registerPatient({
          full_name: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          password: form.password,
        });
      } else {
        await registerDoctor({
          full_name: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || undefined,
          password: form.password,
          specialization: form.specialization.trim() || undefined,
          qualification: form.qualification.trim() || undefined,
          experience_years: form.experienceYears ? parseInt(form.experienceYears, 10) : undefined,
          consultation_info: form.consultationInfo.trim() || undefined,
          admin_email: form.adminEmail.trim(),
          admin_password: form.adminPassword,
        });
      }

      navigate("/login", {
        state: {
          registered: true,
          registeredRole: role,
          message: `Account created successfully! Please log in as a ${role}.`,
        },
      });
    } catch (err) {
      const serverDetail = err.response?.data?.detail;
      const message =
        typeof serverDetail === "string"
          ? serverDetail
          : Array.isArray(serverDetail) && serverDetail[0]?.msg
          ? serverDetail[0].msg
          : "We couldn't create your account. Please check your details and try again.";
      setFormError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-start justify-center px-4 py-16 sm:px-6">
      {/* Background decorative */}
      <div className="absolute inset-0 bg-gradient-mesh pointer-events-none" />
      <div className="absolute top-0 right-1/4 h-80 w-80 rounded-full bg-clinic-100/40 blur-3xl pointer-events-none" />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerChildren}
        className="relative w-full max-w-lg"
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
          <h1 className="text-2xl font-bold text-slate-900">
            Create a {role === ROLES.DOCTOR ? "doctor" : "patient"} account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {role === ROLES.DOCTOR
              ? "Register your medical practice to manage appointments and consultations."
              : "Register to book appointments and manage your care."}
          </p>
        </motion.div>

        {/* Glass card */}
        <motion.div
          variants={fadeInUp}
          className="rounded-3xl border border-white/40 bg-white/80 p-8 shadow-glass-lg backdrop-blur-md"
        >
          {/* Role Switcher */}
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
                  onClick={() => { setRole(opt.role); setFormError(""); setErrors({}); }}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-150 ${
                    role === opt.role
                      ? "bg-white text-clinic-700 shadow-glass-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  {opt.label} Sign up
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Common fields */}
            <Input
              id="fullName"
              label="Full name"
              required
              value={form.fullName}
              onChange={updateField("fullName")}
              error={errors.fullName}
              placeholder={role === ROLES.DOCTOR ? "Dr. Jane Smith" : "Jane Doe"}
              leftIcon={<User className="h-4 w-4" />}
            />
            <Input
              id="email"
              label="Email address"
              type="email"
              required
              value={form.email}
              onChange={updateField("email")}
              error={errors.email}
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
            />
            <Input
              id="phone"
              label="Phone number (optional)"
              type="tel"
              value={form.phone}
              onChange={updateField("phone")}
              placeholder="+1 (555) 000-0000"
              leftIcon={<Phone className="h-4 w-4" />}
            />

            {/* Doctor-specific fields */}
            {role === ROLES.DOCTOR && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-5"
              >
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Professional details
                  </p>
                  <Input
                    id="specialization"
                    label="Specialization"
                    required
                    value={form.specialization}
                    onChange={updateField("specialization")}
                    error={errors.specialization}
                    placeholder="e.g. Cardiology, Dermatology, General Practice"
                    leftIcon={<Stethoscope className="h-4 w-4" />}
                  />
                  <Input
                    id="qualification"
                    label="Qualification"
                    value={form.qualification}
                    onChange={updateField("qualification")}
                    placeholder="e.g. MD, MBBS"
                    leftIcon={<Award className="h-4 w-4" />}
                  />
                  <Input
                    id="experienceYears"
                    label="Years of experience"
                    type="number"
                    min="0"
                    value={form.experienceYears}
                    onChange={updateField("experienceYears")}
                    placeholder="e.g. 8"
                    leftIcon={<Briefcase className="h-4 w-4" />}
                  />
                  <Input
                    id="consultationInfo"
                    label="Consultation info"
                    value={form.consultationInfo}
                    onChange={updateField("consultationInfo")}
                    placeholder="e.g. In-person & Video consultations"
                    leftIcon={<MessageSquare className="h-4 w-4" />}
                  />
                </div>

                <div className="rounded-xl border border-clinic-200 bg-clinic-50/40 p-4 space-y-4">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-clinic-600" />
                    <div>
                      <p className="text-xs font-semibold text-clinic-800">
                        Admin Authorization Required
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Doctor registration requires administrator credentials for approval.
                      </p>
                    </div>
                  </div>
                  <Input
                    id="adminEmail"
                    label="Admin Email"
                    type="email"
                    required
                    value={form.adminEmail}
                    onChange={updateField("adminEmail")}
                    error={errors.adminEmail}
                    placeholder="admin@clinic.org"
                    leftIcon={<Mail className="h-4 w-4" />}
                  />
                  <Input
                    id="adminPassword"
                    label="Admin Password"
                    type="password"
                    required
                    value={form.adminPassword}
                    onChange={updateField("adminPassword")}
                    error={errors.adminPassword}
                    placeholder="Enter admin password"
                    leftIcon={<Lock className="h-4 w-4" />}
                  />
                </div>
              </motion.div>
            )}

            {/* Password fields */}
            <Input
              id="password"
              label="Password"
              type="password"
              required
              value={form.password}
              onChange={updateField("password")}
              error={errors.password}
              placeholder="At least 8 characters"
              leftIcon={<Lock className="h-4 w-4" />}
            />
            <Input
              id="confirmPassword"
              label="Confirm password"
              type="password"
              required
              value={form.confirmPassword}
              onChange={updateField("confirmPassword")}
              error={errors.confirmPassword}
              placeholder="Repeat your password"
              leftIcon={<Lock className="h-4 w-4" />}
            />

            {formError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
                role="alert"
              >
                {formError}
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
              {isSubmitting ? "Creating account..." : `Create ${role} account`}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-clinic-700 hover:text-clinic-800 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
