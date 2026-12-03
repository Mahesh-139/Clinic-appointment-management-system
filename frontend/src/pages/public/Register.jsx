import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Lock,
  HeartPulse,
  Stethoscope,
  Award,
  Briefcase,
  MessageSquare,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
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

  useEffect(() => {
    const queryRole = searchParams.get("role");
    if (queryRole === ROLES.DOCTOR || queryRole === ROLES.PATIENT) {
      setRole(queryRole);
      setFormError("");
      setErrors({});
    }
  }, [searchParams]);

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
    <div className="flex min-h-[calc(100vh-5rem)] items-start justify-center px-4 py-12 sm:px-6">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerChildren}
        className="w-full max-w-5xl"
      >
        <GlassPanel padding="p-0" tone="strong" className="overflow-hidden">
          <div className="grid lg:grid-cols-12">
            {/* Left Visual Clinic Showcase */}
            <div className="relative hidden flex-col justify-between overflow-hidden lg:col-span-5 lg:flex">
              <img
                src="/images/clinic-architecture.jpg"
                alt="Modern glass medical clinic exterior"
                className="absolute inset-0 h-full w-full object-cover brightness-75 saturate-75"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(175deg, rgba(3,23,22,0.72) 0%, rgba(3,47,48,0.62) 48%, rgba(3,23,22,0.94) 100%)",
                }}
              />

              <div className="relative z-10 p-8">
                <Link to="/" className="inline-flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] shadow-teal-glow">
                    <HeartPulse className="h-4.5 w-4.5 text-white" strokeWidth={2.25} />
                  </div>
                  <span className="font-display text-lg font-bold text-white">
                    Clinic<span className="text-[#6BA3BE]">Care</span>
                  </span>
                </Link>
              </div>

              <div className="relative z-10 space-y-4 p-8">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#031716]/65 px-3 py-1 text-xs font-semibold text-[#97C3D6] backdrop-blur-md">
                  {role === ROLES.DOCTOR ? "Practitioner Onboarding" : "Patient Registration"}
                </span>
                <h2 className="font-display text-3xl font-bold text-white">
                  {role === ROLES.DOCTOR ? "Join Our Medical Team" : "Start Managing Your Care"}
                </h2>
                <p className="text-sm text-[#B8CDD7] leading-relaxed">
                  {role === ROLES.DOCTOR
                    ? "Configure your clinic availability, manage consultations, and upload prescriptions securely."
                    : "Find specialists, reserve real-time appointment slots, and access your medical records anytime."}
                </p>
              </div>
            </div>

            {/* Right Form Panel */}
            <motion.div variants={fadeInUp} className="p-6 sm:p-9 lg:col-span-7">
              <div className="mb-6">
                <h1 className="font-display text-2xl font-bold text-white">
                  Create a {role === ROLES.DOCTOR ? "doctor" : "patient"} account
                </h1>
                <p className="mt-1 text-sm text-[#89AAB9]">
                  {role === ROLES.DOCTOR
                    ? "Register your medical practice with clinic administrator authorization."
                    : "Register to book appointments and manage your care."}
                </p>
              </div>

              {/* Role Switcher */}
              <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/65 p-1.5">
                {[
                  { role: ROLES.PATIENT, label: "Patient", icon: User },
                  { role: ROLES.DOCTOR, label: "Doctor", icon: Stethoscope },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = role === opt.role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => {
                        setRole(opt.role);
                        setFormError("");
                        setErrors({});
                      }}
                      className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all duration-150 ${
                        active
                          ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                          : "text-[#89AAB9] hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                      {opt.label} Sign up
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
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
                <div className="grid gap-4 sm:grid-cols-2">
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
                </div>

                {/* Doctor-specific fields */}
                {role === ROLES.DOCTOR && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-4 rounded-2xl border border-[#6BA3BE]/25 bg-[#031716]/45 p-4 sm:p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#6BA3BE]">
                        Professional details
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          id="specialization"
                          label="Specialization"
                          required
                          value={form.specialization}
                          onChange={updateField("specialization")}
                          error={errors.specialization}
                          placeholder="e.g. Cardiology"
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
                          placeholder="e.g. In-person & Video"
                          leftIcon={<MessageSquare className="h-4 w-4" />}
                        />
                      </div>
                    </div>

                    <div className="space-y-4 rounded-2xl border border-[#0C969C]/35 bg-[#0A7075]/20 p-4 sm:p-5">
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#0C969C]" />
                        <div>
                          <p className="text-xs font-bold text-white">
                            Admin Authorization Required
                          </p>
                          <p className="mt-0.5 text-xs text-[#B8CDD7]">
                            Doctor registration requires administrator credentials for approval.
                          </p>
                        </div>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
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
                          placeholder="Admin password"
                          leftIcon={<Lock className="h-4 w-4" />}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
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
                    placeholder="Repeat password"
                    leftIcon={<Lock className="h-4 w-4" />}
                  />
                </div>

                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-sm text-rose-100"
                    role="alert"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                    <span>{formError}</span>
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

              <p className="mt-6 border-t border-[#6BA3BE]/20 pt-5 text-center text-sm text-[#89AAB9]">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-[#0C969C] hover:text-[#6BA3BE] hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </motion.div>
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
}
