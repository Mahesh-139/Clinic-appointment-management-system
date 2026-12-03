import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, FileText, History } from "lucide-react";
import GlassPanel from "../../components/GlassPanel.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import {
  getPatientDetails,
  getPatientAppointmentHistory,
  getPatientMedicalHistory,
} from "../../services/doctorService.js";
import { resolveMediaUrl } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function PatientDetails() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [status, setStatus] = useState("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");
    Promise.all([
      getPatientDetails(patientId),
      getPatientAppointmentHistory(patientId),
      getPatientMedicalHistory(patientId),
    ])
      .then(([patientData, historyData, medData]) => {
        if (!isMounted) return;
        setPatient(patientData);
        setHistory(historyData || []);
        setMedicalRecords(medData || []);
        setStatus("success");
      })
      .catch(() => isMounted && setStatus("error"));
    return () => {
      isMounted = false;
    };
  }, [patientId, reloadKey]);

  if (status === "loading") return <LoadingState label="Loading patient medical history..." />;

  if (status === "error") {
    return (
      <div className="max-w-2xl space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/65 px-3.5 py-2 text-sm font-semibold text-[#E4F0F5] backdrop-blur-md transition-colors hover:border-[#0C969C] hover:bg-[#0A7075]/40 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <ErrorState
          title="Unable to load patient details"
          description="We could not retrieve this patient's shared medical history."
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      </div>
    );
  }

  const fullName = patient?.full_name || patient?.fullName || "Patient";
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const email = patient?.email || "—";
  const phone = patient?.phone || "—";
  const dob = patient?.date_of_birth || patient?.dateOfBirth;
  const gender = patient?.gender || "—";
  const address = patient?.address || "—";
  const patientPhoto = resolveMediaUrl(patient?.photo_url);

  return (
    <div className="max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/65 px-3.5 py-2 text-sm font-semibold text-[#E4F0F5] backdrop-blur-md transition-colors hover:border-[#0C969C] hover:bg-[#0A7075]/40 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Patient Profile Card */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-7" tone="strong">
          <div className="mb-6 flex items-center gap-4">
            <div className="h-14 w-14 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] shadow-teal-glow">
              {patientPhoto ? (
                <img src={patientPhoto} alt={fullName} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-white">
                  {initials}
                </div>
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">{fullName}</h1>
              <p className="text-xs font-medium text-[#89AAB9]">Patient Identifier #{patientId}</p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-[#6BA3BE]/20 pt-5 text-sm sm:grid-cols-2 md:grid-cols-3">
            <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
              <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">Email</dt>
              <dd className="mt-0.5 truncate text-xs font-semibold text-white">{email}</dd>
            </div>
            <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
              <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">Phone</dt>
              <dd className="mt-0.5 text-xs font-semibold text-white">{phone}</dd>
            </div>
            <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
              <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">Gender</dt>
              <dd className="mt-0.5 text-xs font-semibold capitalize text-white">{gender}</dd>
            </div>
            <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
              <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                Date of Birth
              </dt>
              <dd className="mt-0.5 text-xs font-semibold text-white">
                {dob ? String(dob) : "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3 sm:col-span-2">
              <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">Address</dt>
              <dd className="mt-0.5 truncate text-xs text-[#D7E5EC]">{address}</dd>
            </div>
          </dl>
        </GlassPanel>
      </motion.div>

      {/* Consultation & Medical History */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-white">
          <FileText className="h-5 w-5 text-[#0C969C]" />
          <h2 className="text-base font-bold">Consultation &amp; Medical History</h2>
        </div>

        {medicalRecords.length === 0 ? (
          <EmptyState
            title="No medical records"
            description="No recorded consultations or clinical notes found for this patient."
          />
        ) : (
          <div className="space-y-3">
            {medicalRecords.map((rec) => {
              const recDate =
                rec.consultation_date || rec.consultationDate || rec.created_at || rec.createdAt;
              const followUp = rec.follow_up_date || rec.followUpDate;
              return (
                <GlassPanel
                  key={rec.id}
                  padding="p-6"
                  className="border-l-4 border-l-[#0C969C]"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#6BA3BE]/20 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wide text-[#0C969C]">
                        Consultation Note
                      </span>
                      <p className="mt-0.5 text-xs text-[#89AAB9]">
                        Date: {recDate ? String(recDate).slice(0, 10) : "—"}
                      </p>
                    </div>
                    {followUp && (
                      <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
                        Follow-up: {String(followUp).slice(0, 10)}
                      </span>
                    )}
                  </div>

                  <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    {rec.diagnosis && (
                      <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3 sm:col-span-2">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                          Diagnosis
                        </dt>
                        <dd className="mt-0.5 font-bold text-white">{rec.diagnosis}</dd>
                      </div>
                    )}
                    {rec.symptoms && (
                      <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                          Symptoms
                        </dt>
                        <dd className="mt-0.5 font-medium text-[#D7E5EC]">{rec.symptoms}</dd>
                      </div>
                    )}
                    {rec.treatment && (
                      <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                          Treatment Plan
                        </dt>
                        <dd className="mt-0.5 font-medium text-[#D7E5EC]">{rec.treatment}</dd>
                      </div>
                    )}
                    {rec.notes && (
                      <div className="rounded-xl border border-[#0C969C]/35 bg-[#0A7075]/20 p-3 sm:col-span-2">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#6BA3BE]">
                          Clinical Advice
                        </dt>
                        <dd className="mt-0.5 text-xs leading-relaxed text-[#E4F0F5]">
                          {rec.notes}
                        </dd>
                      </div>
                    )}
                  </dl>
                </GlassPanel>
              );
            })}
          </div>
        )}
      </section>

      {/* Appointment History */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-white">
          <History className="h-5 w-5 text-[#6BA3BE]" />
          <h2 className="text-base font-bold">Appointment History</h2>
        </div>

        {history.length === 0 ? (
          <EmptyState
            title="No prior appointments"
            description="This is their first visit with your practice."
          />
        ) : (
          <div className="space-y-2.5">
            {history.map((appt) => {
              const apptDate = appt.appointment_date || appt.appointmentDate || appt.date;
              const apptTime = appt.appointment_time || appt.appointmentTime || appt.time;
              const reason = appt.reason_for_visit || appt.reasonForVisit;
              return (
                <button
                  key={appt.id}
                  type="button"
                  onClick={() => navigate(`/doctor/appointments/${appt.id}`)}
                  className="flex w-full items-center justify-between gap-4 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-4 text-left shadow-glass-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-[#0C969C]/55 hover:bg-[#032F30]/80 hover:shadow-glass"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white">
                      {apptDate ? String(apptDate) : "—"} at{" "}
                      {apptTime ? String(apptTime).slice(0, 5) : "—"}
                    </p>
                    {reason && (
                      <p className="mt-0.5 truncate text-xs text-[#B8CDD7]">Reason: {reason}</p>
                    )}
                  </div>
                  <StatusBadge status={appt.status} />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
