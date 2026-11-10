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
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import { getDoctorProfile } from "../../services/doctorService.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function DoctorDetail() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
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
      <div className="min-h-screen bg-slate-50 py-16">
        <LoadingState label="Loading doctor details..." />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-slate-50 py-16">
        <div className="section-container max-w-xl">
          <ErrorState
            title="Doctor profile not found"
            description="We were unable to load this physician profile. It may have been deactivated or the link is incorrect."
            onRetry={() => {
              setStatus("loading");
              getDoctorProfile(doctorId).then(setDoctor).then(() => setStatus("success")).catch(() => setStatus("error"));
            }}
          />
        </div>
      </div>
    );
  }

  const name = doctor?.full_name || "Doctor Profile";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 py-12 sm:py-16">
      <div className="section-container max-w-3xl">
        {/* Back navigation */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Doctors
        </button>

        {/* Doctor Hero Card */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-3xl border border-white/60 bg-white/85 p-8 shadow-glass backdrop-blur-md"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-5">
              {/* Avatar */}
              <div className="relative h-20 w-20 flex-shrink-0">
                <div className="h-20 w-20 overflow-hidden rounded-2xl bg-gradient-to-br from-clinic-100 to-clinic-200 ring-4 ring-clinic-50">
                  {doctor?.photo_url ? (
                    <img src={doctor.photo_url} alt={name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-clinic-700">
                      {initials}
                    </div>
                  )}
                </div>
                <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-white bg-emerald-500" />
              </div>

              {/* Title & Specs */}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900">{name}</h1>
                  <span className="inline-flex items-center text-clinic-600" title="Verified Physician">
                    <CheckCircle2 className="h-5 w-5 fill-clinic-50" />
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-clinic-600">
                  <Stethoscope className="h-4 w-4" />
                  {doctor?.specialization || "General Medicine"}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  License &amp; credentials verified by ClinicCare Medical Board
                </p>
              </div>
            </div>

            <div className="flex flex-shrink-0 items-center gap-2 sm:self-start">
              <span className="inline-flex items-center gap-1 rounded-full bg-clinic-50 px-3 py-1 text-xs font-semibold text-clinic-700 border border-clinic-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Active Practitioner
              </span>
            </div>
          </div>

          {/* Key Qualifications Grid */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 border-y border-slate-100 py-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic-50 text-clinic-600">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Qualification</p>
                <p className="text-sm font-bold text-slate-800">{doctor?.qualification || "MD / MBBS"}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Experience</p>
                <p className="text-sm font-bold text-slate-800">
                  {doctor?.experience_years ? `${doctor.experience_years} Years` : "Experienced"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Consultation Type</p>
                <p className="text-sm font-bold text-slate-800">{doctor?.consultation_info || "In-person Clinical"}</p>
              </div>
            </div>
          </div>

          {/* Booking Action Box */}
          <div className="mt-8 rounded-2xl border border-clinic-200 bg-gradient-to-br from-clinic-50/50 via-white to-clinic-50/20 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Schedule an appointment</h3>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                  Sign in or create a patient account to choose an available date and time slot.
                </p>
              </div>
              <div className="flex items-center gap-3">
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
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
