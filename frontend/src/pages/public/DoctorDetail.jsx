import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Stethoscope,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import { getDoctorProfile } from "../../services/doctorService.js";
import { useAuth } from "../../hooks/useAuth.js";
import { ROLES, resolveMediaUrl } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function DoctorDetail() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    getDoctorProfile(doctorId)
      .then((data) => {
        if (!isMounted) return;
        setDoctor(data);
        setStatus("success");
      })
      .catch(() => isMounted && setStatus("error"));
    return () => {
      isMounted = false;
    };
  }, [doctorId]);

  if (status === "loading") {
    return (
      <div className="min-h-[70vh] py-16">
        <LoadingState label="Loading doctor details..." />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-[70vh] py-16">
        <div className="section-container max-w-xl">
          <ErrorState
            title="Doctor profile not found"
            description="We were unable to load this physician profile. It may have been deactivated or the link is incorrect."
            onRetry={() => {
              setStatus("loading");
              getDoctorProfile(doctorId)
                .then(setDoctor)
                .then(() => setStatus("success"))
                .catch(() => setStatus("error"));
            }}
          />
        </div>
      </div>
    );
  }

  const name = doctor?.full_name || "Doctor Profile";
  const photoUrl = resolveMediaUrl(doctor?.photo_url);
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen py-12 sm:py-16">
      <div className="section-container max-w-3xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/65 px-3.5 py-2 text-sm font-semibold text-[#E4F0F5] backdrop-blur-md transition-colors hover:border-[#0C969C] hover:bg-[#0A7075]/40 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Doctors
        </button>

        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <GlassPanel padding="p-0" tone="strong" className="overflow-hidden">
            {/* Clinic Environment Banner */}
            <div className="relative h-28 overflow-hidden border-b border-[#6BA3BE]/20 sm:h-32">
              <img
                src="/images/clinic-exam-room.jpg"
                alt="Modern clinical examination environment"
                className="h-full w-full object-cover object-center opacity-75 brightness-75"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(3,23,22,0.35) 0%, rgba(3,47,48,0.82) 100%)",
                }}
              />
            </div>

            <div className="p-7 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-5">
                <div className="relative -mt-14 h-20 w-20 flex-shrink-0 sm:-mt-16">
                  <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#274D60] ring-4 ring-[#032F30] shadow-glass">
                    {photoUrl ? (
                      <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-white">
                        {initials}
                      </div>
                    )}
                  </div>
                  <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-[#032F30] bg-emerald-400" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold text-white">{name}</h1>
                    <CheckCircle2 className="h-5 w-5 text-[#0C969C]" />
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0C969C]">
                    <Stethoscope className="h-4 w-4" />
                    {doctor?.specialization || "General Medicine"}
                  </p>
                  <p className="mt-1 text-xs text-[#89AAB9]">
                    Registered ClinicCare Practitioner
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#0C969C]/40 bg-[#0A7075]/30 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Active Practitioner
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 border-y border-[#6BA3BE]/20 py-6 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A7075]/35 text-[#0C969C]">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#89AAB9]">Qualification</p>
                  <p className="text-sm font-bold text-white">
                    {doctor?.qualification || "Medical Practitioner"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#274D60]/55 text-[#6BA3BE]">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#89AAB9]">Experience</p>
                  <p className="text-sm font-bold text-white">
                    {doctor?.experience_years != null
                      ? `${doctor.experience_years} Years`
                      : "Experienced"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A7075]/35 text-[#6BA3BE]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#89AAB9]">Consultation</p>
                  <p className="text-sm font-bold text-white">
                    {doctor?.consultation_info || "In-person Clinical"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-[#0C969C]/35 bg-[#0A7075]/20 p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-bold text-white">Schedule an appointment</h3>
                  <p className="mt-1 text-xs text-[#B8CDD7] sm:text-sm">
                    {isAuthenticated && role === ROLES.PATIENT
                      ? "Choose an available date and consultation time slot with this physician."
                      : "Sign in or create a patient account to choose an available date and time slot."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {isAuthenticated && role === ROLES.PATIENT ? (
                    <Link to={`/patient/book/${doctorId}`}>
                      <Button variant="primary" size="md">
                        Book Appointment
                      </Button>
                    </Link>
                  ) : (
                    <>
                      <Link to="/login">
                        <Button variant="primary" size="md">
                          Log in to Book
                        </Button>
                      </Link>
                      <Link to="/register?role=patient">
                        <Button variant="secondary" size="md">
                          Register
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </div>
  );
}
