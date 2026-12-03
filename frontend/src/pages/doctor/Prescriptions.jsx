import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import api from "../../services/api.js";
import {
  searchPatientsForPrescription,
  uploadPrescriptionFileToPatient,
  getDoctorIssuedPrescriptionFiles,
} from "../../services/doctorService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

export default function Prescriptions() {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimer = useRef(null);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const [issued, setIssued] = useState([]);
  const [issuedStatus, setIssuedStatus] = useState("loading");

  const loadIssued = useCallback(() => {
    setIssuedStatus("loading");
    getDoctorIssuedPrescriptionFiles()
      .then((data) => {
        setIssued(data || []);
        setIssuedStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => setIssuedStatus("empty"));
  }, []);

  useEffect(() => {
    loadIssued();
  }, [loadIssued]);

  useEffect(() => {
    clearTimeout(searchTimer.current);
    if (query.trim().length < 2) {
      setPatients([]);
      return;
    }
    searchTimer.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await searchPatientsForPrescription(query.trim());
        setPatients(results || []);
      } catch {
        setPatients([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);
    return () => clearTimeout(searchTimer.current);
  }, [query]);

  function handleFileChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFileError("");
    const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(f.type)) {
      setFileError("Only PDF, JPG, PNG, or WEBP files are supported.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setFileError("File size must not exceed 10 MB.");
      return;
    }
    setFile(f);
  }

  async function handleViewFile(rx) {
    try {
      const response = await api.get(`/prescription-files/${rx.id}/download`, {
        responseType: "blob",
      });
      const blobUrl = URL.createObjectURL(response.data);
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      setUploadError("Unable to open prescription file. Please sign in again and retry.");
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!selectedPatient || !file) return;
    setIsUploading(true);
    setUploadSuccess("");
    setUploadError("");
    try {
      await uploadPrescriptionFileToPatient(selectedPatient.id, file, notes.trim() || undefined);
      setUploadSuccess(`Prescription successfully uploaded for ${selectedPatient.full_name}.`);
      setFile(null);
      setNotes("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      loadIssued();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setUploadError(detail || "Failed to upload prescription. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-7">
      <PageHeader
        title="Issue Digital Prescriptions"
        subtitle="Upload PDF or scanned prescription documents directly to a patient's medical account."
      />

      {/* Step 1: Patient Search */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-7" tone="strong" className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-xs font-bold text-white shadow-teal-glow">
              1
            </span>
            <h2 className="text-base font-bold text-white">Select Patient</h2>
          </div>

          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedPatient(null);
                setUploadSuccess("");
                setUploadError("");
              }}
              placeholder="Search patient by full name or email address..."
              className="input-field pl-10"
            />
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6BA3BE]" />
          </div>

          {isSearching && (
            <p className="text-xs font-medium text-[#89AAB9]">Searching patient records...</p>
          )}

          {!isSearching && patients.length > 0 && !selectedPatient && (
            <ul className="divide-y divide-[#6BA3BE]/20 overflow-hidden rounded-2xl border border-[#6BA3BE]/25 bg-[#031716]/75 shadow-glass-sm">
              {patients.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-sm transition-colors hover:bg-[#0A7075]/35"
                    onClick={() => {
                      setSelectedPatient(p);
                      setQuery(p.full_name);
                      setPatients([]);
                    }}
                  >
                    <span className="font-bold text-white">{p.full_name}</span>
                    <span className="text-xs text-[#89AAB9]">{p.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {selectedPatient && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0C969C]/40 bg-[#0A7075]/25 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-sm font-bold text-white shadow-teal-glow">
                  {selectedPatient.full_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{selectedPatient.full_name}</p>
                  <p className="text-xs text-[#B8CDD7]">{selectedPatient.email}</p>
                </div>
              </div>
              <button
                type="button"
                className="text-xs font-bold text-[#6BA3BE] hover:text-white hover:underline"
                onClick={() => {
                  setSelectedPatient(null);
                  setQuery("");
                  setFile(null);
                  setNotes("");
                  setUploadSuccess("");
                  setUploadError("");
                }}
              >
                Change Patient
              </button>
            </div>
          )}
        </GlassPanel>
      </motion.div>

      {/* Step 2: Upload File */}
      {selectedPatient && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <GlassPanel padding="p-6 sm:p-7" className="space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-xs font-bold text-white shadow-teal-glow">
                2
              </span>
              <h2 className="text-base font-bold text-white">
                Upload Prescription for {selectedPatient.full_name}
              </h2>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]">
                  Prescription File <span className="text-rose-400">*</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="block w-full cursor-pointer text-sm text-[#B8CDD7] file:mr-4 file:rounded-xl file:border file:border-[#6BA3BE]/30 file:bg-[#274D60]/50 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-[#0A7075]/60"
                />
                <p className="mt-1.5 text-xs text-[#89AAB9]">
                  PDF, JPG, PNG or WEBP · max 10 MB
                </p>
                {fileError && (
                  <p className="mt-1 text-xs font-medium text-rose-300">{fileError}</p>
                )}
                {file && !fileError && (
                  <p className="mt-1 text-xs font-semibold text-emerald-300">
                    Selected file: {file.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]">
                  Dosage &amp; Usage Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="e.g. Take 1 tablet morning and evening after food. 14 days course."
                  className="input-field resize-none"
                />
              </div>

              {uploadSuccess && (
                <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-3.5 text-xs font-semibold text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              {uploadError && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-xs font-semibold text-rose-100">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                  <span>{uploadError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!file || Boolean(fileError) || isUploading}
                loading={isUploading}
                leftIcon={<UploadCloud className="h-4 w-4" />}
              >
                {isUploading ? "Uploading file..." : "Upload Prescription File"}
              </Button>
            </form>
          </GlassPanel>
        </motion.div>
      )}

      {/* Issued Prescriptions History */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">Recently Uploaded Prescriptions</h2>

        {issuedStatus === "loading" && <LoadingState label="Loading issued prescription files..." />}

        {issuedStatus === "empty" && (
          <EmptyState
            title="No prescriptions issued yet"
            description="Prescription documents you upload for patients will be archived here."
          />
        )}

        {issuedStatus === "success" && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="space-y-3"
          >
            {issued.map((rx) => (
                <motion.div key={rx.id} variants={fadeInUp}>
                  <GlassPanel
                    padding="p-5"
                    className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-white">
                          {rx.patient_name || "Patient"}
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-[#B8CDD7]">
                          {rx.original_filename}
                        </p>
                        {rx.notes && (
                          <p className="mt-1.5 rounded-lg border border-[#6BA3BE]/20 bg-[#031716]/45 p-2 text-xs text-[#D7E5EC]">
                            {rx.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 sm:self-center">
                      <span className="text-xs font-medium text-[#89AAB9]">{rx.issued_date}</span>
                      <button
                        type="button"
                        onClick={() => handleViewFile(rx)}
                        className="btn-secondary px-3.5 py-2 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View File
                      </button>
                    </div>
                  </GlassPanel>
                </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
}
