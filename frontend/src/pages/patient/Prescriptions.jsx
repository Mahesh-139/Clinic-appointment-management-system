import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Calendar, User, ShieldCheck, Pill, AlertCircle } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import api from "../../services/api.js";
import { getMyPrescriptionFiles, getPrescriptions } from "../../services/patientService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

export default function Prescriptions() {
  const [prescriptionFiles, setPrescriptionFiles] = useState([]);
  const [digitalPrescriptions, setDigitalPrescriptions] = useState([]);
  const [status, setStatus] = useState("loading");
  const [downloadError, setDownloadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");
    Promise.all([getMyPrescriptionFiles(), getPrescriptions()])
      .then(([filesData, rxData]) => {
        if (!isMounted) return;
        const files = filesData || [];
        const rx = rxData || [];
        setPrescriptionFiles(files);
        setDigitalPrescriptions(rx);
        setStatus(files.length || rx.length ? "success" : "empty");
      })
      .catch(() => {
        if (isMounted) setStatus("error");
      });
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  async function handleDownloadFile(rx) {
    setDownloadError("");
    try {
      const response = await api.get(`/prescription-files/${rx.id}/download`, {
        responseType: "blob",
      });
      const blobUrl = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.download = rx.original_filename || "prescription";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      setDownloadError("Unable to download this prescription file right now. Please try again.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Digital Prescriptions"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#0C969C]" />
            Verified Rx
          </span>
        }
        subtitle="Access and download digital prescriptions and consultation medication orders issued by your attending physicians."
      />

      {downloadError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-xs font-medium text-rose-100">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{downloadError}</span>
        </div>
      )}

      <div className="space-y-6">
        {status === "loading" && <LoadingState label="Loading digital prescriptions..." />}

        {status === "error" && (
          <ErrorState
            title="Unable to load prescriptions"
            description="We encountered an issue fetching your prescriptions."
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        )}

        {status === "empty" && (
          <EmptyState
            title="No prescriptions yet"
            description="Prescription documents and consultation medication lists issued by your doctors will appear here."
          />
        )}

        {status === "success" && prescriptionFiles.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white">Uploaded Prescription Documents</h2>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerFast}
              className="space-y-3"
            >
              {prescriptionFiles.map((rx) => (
                <motion.div key={rx.id} variants={fadeInUp}>
                  <GlassPanel padding="p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                          <FileText className="h-6 w-6" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-base font-bold text-white">
                            {rx.original_filename}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-medium text-[#B8CDD7]">
                            <span className="flex items-center gap-1">
                              <User className="h-3.5 w-3.5 text-[#0C969C]" />
                              Dr. {rx.doctor_name || "Physician"}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-[#6BA3BE]" />
                              {rx.issued_date}
                            </span>
                          </div>
                          {rx.notes && (
                            <p className="mt-2.5 rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-2.5 text-xs text-[#D7E5EC]">
                              {rx.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleDownloadFile(rx)}
                          className="btn-primary px-4 py-2.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download Rx
                        </button>
                      </div>
                    </div>
                  </GlassPanel>
                </motion.div>
              ))}
            </motion.div>
          </section>
        )}

        {status === "success" && digitalPrescriptions.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white">Consultation Medication Orders</h2>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerFast}
              className="space-y-3"
            >
              {digitalPrescriptions.map((rx) => (
                <motion.div key={rx.id} variants={fadeInUp}>
                  <GlassPanel padding="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#6BA3BE]/20 pb-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                          <Pill className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white">
                            Dr. {rx.doctor_name || "Physician"}
                          </h3>
                          <span className="flex items-center gap-1 text-xs text-[#89AAB9]">
                            <Calendar className="h-3 w-3 text-[#0C969C]" />
                            Issued: {rx.issued_date}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {(rx.medicines || []).map((med, idx) => (
                        <div
                          key={`${rx.id}-med-${idx}`}
                          className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3"
                        >
                          <p className="text-sm font-bold text-white">{med.name}</p>
                          <p className="mt-1 text-xs text-[#B8CDD7]">
                            {[med.dosage, med.frequency, med.duration].filter(Boolean).join(" · ") ||
                              "As directed"}
                          </p>
                          {med.instructions && (
                            <p className="mt-1 text-xs text-[#89AAB9]">{med.instructions}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </GlassPanel>
                </motion.div>
              ))}
            </motion.div>
          </section>
        )}
      </div>
    </div>
  );
}
