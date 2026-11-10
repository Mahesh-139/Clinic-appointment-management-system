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
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import {
  searchPatientsForPrescription,
  uploadPrescriptionFileToPatient,
  getDoctorIssuedPrescriptionFiles,
} from "../../services/doctorService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export default function Prescriptions() {
  // Patient search state
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimer = useRef(null);

  // Selected patient + upload form
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  // Issued prescriptions list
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

  // Debounced patient search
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
    <div className="space-y-7 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Issue Digital Prescriptions</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload PDF or scanned prescription documents directly to a patient's medical account.
        </p>
      </div>

      {/* Step 1: Patient Search Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md space-y-4"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-clinic-600 text-xs font-bold text-white">
            1
          </span>
          <h2 className="text-base font-bold text-slate-900">Select Patient</h2>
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
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        </div>

        {isSearching && (
          <p className="text-xs text-slate-400 font-medium">Searching patient records...</p>
        )}

        {!isSearching && patients.length > 0 && !selectedPatient && (
          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-glass-sm overflow-hidden">
            {patients.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="w-full text-left px-4 py-3 text-sm hover:bg-clinic-50 transition-colors flex items-center justify-between"
                  onClick={() => {
                    setSelectedPatient(p);
                    setQuery(p.full_name);
                    setPatients([]);
                  }}
                >
                  <span className="font-bold text-slate-800">{p.full_name}</span>
                  <span className="text-xs text-slate-400">{p.email}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {selectedPatient && (
          <div className="flex items-center justify-between rounded-2xl border border-clinic-200 bg-clinic-50/60 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clinic-600 font-bold text-white text-sm">
                {selectedPatient.full_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{selectedPatient.full_name}</p>
                <p className="text-xs text-slate-500">{selectedPatient.email}</p>
              </div>
            </div>
            <button
              type="button"
              className="text-xs font-bold text-clinic-700 hover:underline"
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
      </motion.div>

      {/* Step 2: Upload File Card */}
      {selectedPatient && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md space-y-5"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-clinic-600 text-xs font-bold text-white">
              2
            </span>
            <h2 className="text-base font-bold text-slate-900">
              Upload Prescription for {selectedPatient.full_name}
            </h2>
          </div>

          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Prescription File <span className="text-red-500">*</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-xl file:border-0 file:bg-clinic-50 file:px-4 file:py-2 file:text-xs file:font-bold file:text-clinic-700 hover:file:bg-clinic-100 cursor-pointer"
              />
              <p className="mt-1 text-xs text-slate-400">PDF, JPG, PNG or WEBP · max 10 MB</p>
              {fileError && <p className="mt-1 text-xs text-red-600">{fileError}</p>}
              {file && !fileError && (
                <p className="mt-1 text-xs font-semibold text-emerald-600">Selected file: {file.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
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
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            {uploadError && (
              <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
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
        </motion.div>
      )}

      {/* Issued Prescriptions History */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Recently Uploaded Prescriptions</h2>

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
            {issued.map((rx) => {
              const fileUrl = rx.file_url?.startsWith("http")
                ? rx.file_url
                : `${API_BASE}${rx.file_url}`;
              return (
                <motion.div
                  key={rx.id}
                  variants={fadeInUp}
                  className="rounded-3xl border border-white/60 bg-white/85 p-5 shadow-glass backdrop-blur-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-clinic-50 text-clinic-600">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {rx.patient_name || "Patient"}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{rx.original_filename}</p>
                      {rx.notes && (
                        <p className="mt-1 text-xs text-slate-600 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                          {rx.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 sm:self-center">
                    <span className="text-xs text-slate-400 font-medium">{rx.issued_date}</span>
                    <a
                      href={fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-clinic-200 bg-white px-3 py-1.5 text-xs font-bold text-clinic-700 shadow-glass-sm hover:bg-clinic-50 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View File
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </section>
    </div>
  );
}
