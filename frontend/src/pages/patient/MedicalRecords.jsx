import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Stethoscope, ShieldCheck } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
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
      <PageHeader
        title="Medical Records"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0C969C]" />
            Confidential Archive
          </span>
        }
        subtitle="Official consultation records, symptoms, diagnoses, and treatment plans documented by your physicians."
      />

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
                <motion.div key={record.id} variants={fadeInUp}>
                  <GlassPanel padding="p-6">
                    <div className="flex flex-col justify-between gap-3 border-b border-[#6BA3BE]/20 pb-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                          <Stethoscope className="h-5 w-5" />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-white">Dr. {docName}</h2>
                          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[#89AAB9]">
                            <Calendar className="h-3.5 w-3.5 text-[#0C969C]" />
                            Consultation Date: {consultDate}
                          </span>
                        </div>
                      </div>
                    </div>

                    <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                      <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                          Symptoms
                        </dt>
                        <dd className="mt-1 font-semibold text-white">
                          {record.symptoms || "—"}
                        </dd>
                      </div>

                      <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                          Diagnosis
                        </dt>
                        <dd className="mt-1 font-semibold text-white">
                          {record.diagnosis || "—"}
                        </dd>
                      </div>

                      <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5 sm:col-span-2">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                          Treatment Plan
                        </dt>
                        <dd className="mt-1 text-[#D7E5EC] leading-relaxed">
                          {record.treatment || "—"}
                        </dd>
                      </div>

                      <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                        <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                          Follow-up Date
                        </dt>
                        <dd className="mt-1 font-semibold text-white">
                          {record.followUpDate || record.follow_up_date || "As advised by doctor"}
                        </dd>
                      </div>
                    </dl>

                    {record.notes && (
                      <div className="mt-4 rounded-xl border border-[#0C969C]/35 bg-[#0A7075]/20 p-3.5">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#6BA3BE]">
                          Physician Notes
                        </p>
                        <p className="mt-1 text-xs text-[#E4F0F5] sm:text-sm">{record.notes}</p>
                      </div>
                    )}
                  </GlassPanel>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
