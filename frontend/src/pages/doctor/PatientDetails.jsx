import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  FileText,
  History,
} from "lucide-react";
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import {
  getPatientDetails,
  getPatientAppointmentHistory,
  getPatientMedicalHistory,
} from "../../services/doctorService.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function PatientDetails() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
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
  }, [patientId]);

  if (status === "loading") return <LoadingState label="Loading patient medical history..." />;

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

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Patient Profile Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-clinic-100 to-clinic-200 text-clinic-700 font-bold text-xl flex items-center justify-center ring-4 ring-clinic-50">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{fullName}</h1>
            <p className="text-xs text-slate-400">Patient Identifier #{patientId}</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm border-t border-slate-100 pt-5">
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</dt>
            <dd className="text-slate-800 font-semibold text-xs mt-0.5 truncate">{email}</dd>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone</dt>
            <dd className="text-slate-800 font-semibold text-xs mt-0.5">{phone}</dd>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Gender</dt>
            <dd className="text-slate-800 font-semibold text-xs mt-0.5 capitalize">{gender}</dd>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Date of Birth</dt>
            <dd className="text-slate-800 font-semibold text-xs mt-0.5">{dob ? String(dob) : "—"}</dd>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:col-span-2">
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Address</dt>
            <dd className="text-slate-700 text-xs mt-0.5 truncate">{address}</dd>
          </div>
        </dl>
      </motion.div>

      {/* Medical Records / Consultation History */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-clinic-600" />
          <h2 className="text-base font-bold text-slate-900">Consultation &amp; Medical History</h2>
        </div>

        {medicalRecords.length === 0 ? (
          <EmptyState
            title="No medical records"
            description="No recorded consultations or clinical notes found for this patient."
          />
        ) : (
          <div className="space-y-3">
            {medicalRecords.map((rec) => {
              const recDate = rec.consultation_date || rec.consultationDate || rec.created_at || rec.createdAt;
              const followUp = rec.follow_up_date || rec.followUpDate;
              return (
                <div
                  key={rec.id}
                  className="rounded-3xl border border-white/60 bg-white/85 p-6 shadow-glass backdrop-blur-md border-l-4 border-l-clinic-600"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div>
                      <span className="text-xs font-bold text-clinic-700 uppercase tracking-wide">
                        Consultation Note
                      </span>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Date: {recDate ? String(recDate).slice(0, 10) : "—"}
                      </p>
                    </div>
                    {followUp && (
                      <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full font-bold">
                        Follow-up: {String(followUp).slice(0, 10)}
                      </span>
                    )}
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    {rec.diagnosis && (
                      <div className="sm:col-span-2 rounded-xl bg-slate-50/70 p-3 border border-slate-100">
                        <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Diagnosis</dt>
                        <dd className="text-slate-900 font-bold mt-0.5">{rec.diagnosis}</dd>
                      </div>
                    )}
                    {rec.symptoms && (
                      <div className="rounded-xl bg-slate-50/70 p-3 border border-slate-100">
                        <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Symptoms</dt>
                        <dd className="text-slate-700 font-medium mt-0.5">{rec.symptoms}</dd>
                      </div>
                    )}
                    {rec.treatment && (
                      <div className="rounded-xl bg-slate-50/70 p-3 border border-slate-100">
                        <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Treatment Plan</dt>
                        <dd className="text-slate-700 font-medium mt-0.5">{rec.treatment}</dd>
                      </div>
                    )}
                    {rec.notes && (
                      <div className="sm:col-span-2 rounded-xl bg-clinic-50/40 p-3 border border-clinic-100">
                        <dt className="text-xs font-bold uppercase tracking-wider text-clinic-700">Clinical Advice</dt>
                        <dd className="text-slate-600 text-xs leading-relaxed mt-0.5">
                          {rec.notes}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Appointment History */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-clinic-600" />
          <h2 className="text-base font-bold text-slate-900">Appointment History</h2>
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
                <div
                  key={appt.id}
                  onClick={() => navigate(`/doctor/appointments/${appt.id}`)}
                  className="rounded-2xl border border-white/60 bg-white/80 p-4 shadow-glass-sm backdrop-blur-md flex items-center justify-between cursor-pointer hover:shadow-glass hover:-translate-y-0.5 transition-all"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {apptDate ? String(apptDate) : "—"} at {apptTime ? String(apptTime).slice(0, 5) : "—"}
                    </p>
                    {reason && (
                      <p className="text-xs text-slate-500 mt-0.5">Reason: {reason}</p>
                    )}
                  </div>
                  <StatusBadge status={appt.status} />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
