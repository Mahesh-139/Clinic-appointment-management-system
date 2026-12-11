import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Bug,
  Send,
  Upload,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Clock,
  FileSearch,
  CheckCheck,
  X,
} from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Modal from "../../components/Modal.jsx";
import {
  submitBugReport,
  getMyBugReports,
  fetchBugScreenshotBlobUrl,
} from "../../services/bugReportService.js";
import { BUG_CATEGORIES } from "../../utils/constants.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const CATEGORY_LABELS = Object.fromEntries(BUG_CATEGORIES.map((c) => [c.value, c.label]));
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ReportBugs() {
  const fileInputRef = useRef(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("technical");
  const [description, setDescription] = useState("");
  const [screenshot, setScreenshot] = useState(null);
  const [fileError, setFileError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [submitError, setSubmitError] = useState("");

  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("loading");
  const [selectedReport, setSelectedReport] = useState(null);
  const [screenshotPreviewUrl, setScreenshotPreviewUrl] = useState(null);
  const [screenshotLoading, setScreenshotLoading] = useState(false);

  const loadReports = useCallback(() => {
    setStatus("loading");
    return getMyBugReports()
      .then((data) => {
        setReports(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    let active = true;
    let createdUrl = null;
    setScreenshotPreviewUrl(null);
    if (!selectedReport?.has_screenshot) return undefined;

    setScreenshotLoading(true);
    fetchBugScreenshotBlobUrl(selectedReport.id)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setScreenshotPreviewUrl(url);
      })
      .catch(() => {
        if (active) setScreenshotPreviewUrl(null);
      })
      .finally(() => active && setScreenshotLoading(false));

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [selectedReport]);

  function handleScreenshotChange(e) {
    const file = e.target.files?.[0];
    setFileError("");
    if (!file) {
      setScreenshot(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFileError("Only JPG, PNG, or WEBP screenshots are allowed.");
      setScreenshot(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileError("Screenshot size must be under 5 MB.");
      setScreenshot(null);
      return;
    }
    setScreenshot(file);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitSuccess("");
    setSubmitError("");

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    if (!cleanTitle || cleanTitle.length > 200) {
      setSubmitError("Please enter an issue title (1–200 characters).");
      return;
    }
    if (!cleanDesc) {
      setSubmitError("Please provide a detailed description of the issue.");
      return;
    }
    if (fileError) {
      setSubmitError(fileError);
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await submitBugReport({
        title: cleanTitle,
        category,
        description: cleanDesc,
        screenshot,
      });
      setTitle("");
      setCategory("technical");
      setDescription("");
      setScreenshot(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSubmitSuccess(
        `Bug report "${created.title}" has been submitted and saved for administrator review.`
      );
      await loadReports();
    } catch (err) {
      const detail = err.response?.data?.detail;
      const msg =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail) && detail[0]?.msg
          ? detail[0].msg
          : "Unable to submit bug report right now. Please try again.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Report a Bug"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <Bug className="h-3.5 w-3.5 text-[#0C969C]" />
            Issue Tracker
          </span>
        }
        subtitle="Submit technical issues, UI glitches, or workflow bugs directly to the ClinicCare administrator team and track their resolution."
      />

      {/* Submission Form */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-8" tone="strong">
          <h2 className="text-lg font-bold text-white">Submit New Bug Report</h2>
          <p className="mt-1 text-xs text-[#89AAB9] sm:text-sm">
            Your account ID and role are automatically attached so our team can investigate quickly.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                id="bug-title"
                label="Issue Title"
                required
                maxLength={200}
                placeholder="e.g. Calendar resets when switching appointment slots"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setSubmitSuccess("");
                }}
              />

              <div>
                <label
                  htmlFor="bug-category"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
                >
                  Category <span className="text-rose-400">*</span>
                </label>
                <select
                  id="bug-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-field cursor-pointer"
                >
                  {BUG_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="bug-description"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
                Detailed Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="bug-description"
                rows={4}
                required
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setSubmitSuccess("");
                }}
                placeholder="Describe what happened, the steps to reproduce the issue, and what you expected..."
                className="input-field resize-none"
              />
            </div>

            <div>
              <label
                htmlFor="bug-screenshot"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
                Screenshot Attachment (Optional)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  id="bug-screenshot"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleScreenshotChange}
                  disabled={isSubmitting}
                  className="block w-full max-w-md cursor-pointer text-sm text-[#B8CDD7] file:mr-4 file:rounded-xl file:border file:border-[#6BA3BE]/30 file:bg-[#274D60]/50 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-[#0A7075]/60"
                />
                {screenshot && (
                  <button
                    type="button"
                    onClick={() => {
                      setScreenshot(null);
                      setFileError("");
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#6BA3BE]/25 px-3 py-1.5 text-xs font-semibold text-[#B8CDD7] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-[#89AAB9]">
                PNG, JPG, or WEBP up to 5 MB
              </p>
              {fileError && (
                <p className="mt-1 text-xs font-medium text-rose-300">{fileError}</p>
              )}
              {screenshot && !fileError && (
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <Upload className="h-3.5 w-3.5" />
                  Attached: {screenshot.name}
                </p>
              )}
            </div>

            {submitSuccess && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-4 text-xs font-semibold text-emerald-100 sm:text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-4 text-xs font-semibold text-rose-100 sm:text-sm">
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-300" />
                <span>{submitError}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isSubmitting}
              disabled={isSubmitting}
              leftIcon={!isSubmitting ? <Send className="h-4 w-4" /> : undefined}
            >
              {isSubmitting ? "Submitting bug report..." : "Submit Bug Report"}
            </Button>
          </form>
        </GlassPanel>
      </motion.div>

      {/* User Report Tracking */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">My Submitted Bug Reports</h2>
            <p className="text-xs text-[#89AAB9]">
              Track live investigation updates and administrator resolution notes.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#97C3D6]">
            {reports.length} {reports.length === 1 ? "report" : "reports"}
          </span>
        </div>

        {status === "loading" && <LoadingState label="Loading your bug reports..." />}

        {status === "error" && (
          <ErrorState
            title="Unable to load your bug reports"
            description="We could not retrieve your submitted reports."
            onRetry={loadReports}
          />
        )}

        {status === "empty" && (
          <EmptyState
            title="No bug reports submitted yet"
            description="Any issue you report above will appear here with real-time status tracking."
            icon={Bug}
          />
        )}

        {status === "success" && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="space-y-3"
          >
            {reports.map((report) => (
              <motion.div key={report.id} variants={fadeInUp}>
                <GlassPanel padding="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-white">{report.title}</h3>
                        <span className="rounded-lg border border-[#6BA3BE]/25 bg-[#274D60]/45 px-2.5 py-0.5 text-[11px] font-semibold text-[#D7E5EC]">
                          {CATEGORY_LABELS[report.category] || report.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#B8CDD7] line-clamp-2 sm:text-sm">
                        {report.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#89AAB9]">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-[#0C969C]" />
                          Submitted {new Date(report.created_at).toLocaleString()}
                        </span>
                        {report.has_screenshot && (
                          <span className="flex items-center gap-1 text-[#6BA3BE]">
                            <ImageIcon className="h-3.5 w-3.5" />
                            Screenshot attached
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <StatusBadge status={report.status} />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedReport(report)}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>

                  {(report.investigation_notes || report.resolution_details) && (
                    <div className="mt-4 grid gap-3 border-t border-[#6BA3BE]/15 pt-4 sm:grid-cols-2">
                      {report.investigation_notes && (
                        <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6BA3BE]">
                            <FileSearch className="h-3.5 w-3.5" />
                            Admin Investigation Note
                          </p>
                          <p className="mt-1 text-xs text-[#E4F0F5] leading-relaxed">
                            {report.investigation_notes}
                          </p>
                        </div>
                      )}
                      {report.resolution_details && (
                        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3">
                          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                            <CheckCheck className="h-3.5 w-3.5" />
                            Resolution Details
                          </p>
                          <p className="mt-1 text-xs text-emerald-100 leading-relaxed">
                            {report.resolution_details}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </GlassPanel>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* Report Detail Modal */}
      <Modal
        isOpen={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={selectedReport?.title || "Bug Report Details"}
        size="lg"
      >
        {selectedReport && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-lg border border-[#6BA3BE]/25 bg-[#274D60]/45 px-2.5 py-1 text-xs font-semibold text-[#D7E5EC]">
                {CATEGORY_LABELS[selectedReport.category] || selectedReport.category}
              </span>
              <StatusBadge status={selectedReport.status} />
            </div>

            <div className="rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/55 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                Description
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#EEF5F8] leading-relaxed">
                {selectedReport.description}
              </p>
            </div>

            {selectedReport.has_screenshot && (
              <div className="space-y-2 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/55 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                  Attached Screenshot ({selectedReport.screenshot_filename || "image"})
                </p>
                {screenshotLoading ? (
                  <LoadingState label="Loading screenshot..." />
                ) : screenshotPreviewUrl ? (
                  <img
                    src={screenshotPreviewUrl}
                    alt={selectedReport.screenshot_filename || "Bug screenshot"}
                    className="max-h-72 w-full rounded-xl border border-[#6BA3BE]/20 object-contain bg-black/30"
                  />
                ) : (
                  <p className="text-xs text-[#89AAB9]">Unable to load screenshot preview.</p>
                )}
              </div>
            )}

            {selectedReport.investigation_notes && (
              <div className="rounded-2xl border border-[#6BA3BE]/25 bg-[#274D60]/25 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6BA3BE]">
                  Administrator Investigation Notes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-xs text-[#E4F0F5] sm:text-sm">
                  {selectedReport.investigation_notes}
                </p>
              </div>
            )}

            {selectedReport.resolution_details && (
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Resolution Details
                </p>
                <p className="mt-1 whitespace-pre-wrap text-xs text-emerald-100 sm:text-sm">
                  {selectedReport.resolution_details}
                </p>
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-2 border-t border-[#6BA3BE]/20 pt-3 text-xs text-[#89AAB9]">
              <span>Submitted: {new Date(selectedReport.created_at).toLocaleString()}</span>
              {selectedReport.resolved_at && (
                <span>Resolved: {new Date(selectedReport.resolved_at).toLocaleString()}</span>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
