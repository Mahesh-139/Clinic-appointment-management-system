import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Calendar, User, ShieldCheck } from "lucide-react";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { getMyPrescriptionFiles } from "../../services/patientService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    getMyPrescriptionFiles()
      .then((data) => {
        if (!isMounted) return;
        setPrescriptions(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => {
        if (isMounted) setStatus("empty");
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Digital Prescriptions</h1>
          <span className="flex items-center gap-1 rounded-full bg-clinic-50 px-2.5 py-0.5 text-xs font-semibold text-clinic-700 border border-clinic-200">
            <ShieldCheck className="h-3 w-3" />
            Verified Rx
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Access and download digital prescriptions issued by your attending physicians.
        </p>
      </div>

      {/* Prescriptions List */}
      <div className="space-y-3">
        {status === "loading" && <LoadingState label="Loading digital prescriptions..." />}

        {status === "empty" && (
          <EmptyState
            title="No prescriptions yet"
            description="Prescription documents uploaded following your consultations will appear here."
          />
        )}

        {status === "success" && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="space-y-3"
          >
            {prescriptions.map((rx) => {
              const fileUrl = rx.file_url?.startsWith("http")
                ? rx.file_url
                : `${API_BASE}${rx.file_url}`;
              return (
                <motion.div
                  key={rx.id}
                  variants={fadeInUp}
                  className="rounded-3xl border border-white/60 bg-white/85 p-6 shadow-glass backdrop-blur-md"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-clinic-50 text-clinic-600">
                        <FileText className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="text-base font-bold text-slate-900 truncate">
                          {rx.original_filename}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <User className="h-3.5 w-3.5 text-slate-400" />
                            Dr. {rx.doctor_name || "Physician"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {rx.issued_date}
                          </span>
                        </div>
                        {rx.notes && (
                          <p className="mt-2 text-xs text-slate-600 bg-slate-50/70 p-2.5 rounded-xl border border-slate-100">
                            {rx.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center sm:self-center shrink-0">
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-clinic-600 px-4 py-2 text-xs font-bold text-white shadow-clinic transition-all hover:bg-clinic-700 hover:shadow-clinic-lg"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Rx
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
