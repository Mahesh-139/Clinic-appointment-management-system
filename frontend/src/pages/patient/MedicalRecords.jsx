import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Stethoscope, ShieldCheck } from "lucide-react";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { getMedicalRecords } from "../../services/patientService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    getMedicalRecords()
      .then((data) => {
        if (!isMounted) return;
        setRecords(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => isMounted && setStatus("empty"));
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Medical Records</h1>
          <span className="flex items-center gap-1 rounded-full bg-clinic-50 px-2.5 py-0.5 text-xs font-semibold text-clinic-700 border border-clinic-200">
            <ShieldCheck className="h-3 w-3" />
            Encrypted &amp; Confidential
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Official consultation records, symptoms, diagnoses, and treatment plans documented by your physicians.
        </p>
      </div>

      {/* Record Cards */}
      <div className="space-y-4">
        {status === "loading" && <LoadingState label="Loading medical records..." />}

        {status === "empty" && (
          <EmptyState
            title="No medical records found"
            description="Your consultation notes and clinical records will appear here after your first completed appointment."
          />
        )}

        {status === "success" && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="space-y-4"
          >
            {records.map((record) => {
              const docName = record.doctorName || record.doctor_name || "Doctor Consultation";
              const consultDate = record.consultationDate || record.consultation_date || "—";
              return (
                <motion.div
                  key={record.id}
                  variants={fadeInUp}
                  className="rounded-3xl border border-white/60 bg-white/85 p-6 shadow-glass backdrop-blur-md"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic-50 text-clinic-600">
                        <Stethoscope className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-slate-900">Dr. {docName}</h2>
                        <span className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                          <Calendar className="h-3 w-3" />
                          Consultation Date: {consultDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                      <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Symptoms</dt>
                      <dd className="mt-1 font-semibold text-slate-800">{record.symptoms || "—"}</dd>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                      <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Diagnosis</dt>
                      <dd className="mt-1 font-semibold text-slate-800">{record.diagnosis || "—"}</dd>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:col-span-2">
                      <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Treatment Plan</dt>
                      <dd className="mt-1 text-slate-700 leading-relaxed">{record.treatment || "—"}</dd>
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                      <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Follow-up Date</dt>
                      <dd className="mt-1 font-semibold text-slate-800">
                        {record.followUpDate || record.follow_up_date || "As advised by doctor"}
                      </dd>
                    </div>
                  </dl>

                  {record.notes && (
                    <div className="mt-4 rounded-xl border border-clinic-100 bg-clinic-50/40 p-3.5">
                      <p className="text-xs font-bold uppercase tracking-wider text-clinic-700">Physician Notes</p>
                      <p className="mt-1 text-xs text-slate-600 sm:text-sm">{record.notes}</p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
