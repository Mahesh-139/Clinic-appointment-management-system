import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bug,
  Filter,
  Clock,
  Image as ImageIcon,
  User,
  CheckCircle2,
  AlertCircle,
  Save,
} from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import Button from "../../components/Button.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Modal from "../../components/Modal.jsx";
import {
  getAdminBugs,
  getAdminBugDetail,
  updateAdminBug,
} from "../../services/adminService.js";
import { fetchBugScreenshotBlobUrl } from "../../services/bugReportService.js";
import { BUG_CATEGORIES, BUG_STATUS_OPTIONS } from "../../utils/constants.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const CATEGORY_LABELS = Object.fromEntries(BUG_CATEGORIES.map((c) => [c.value, c.label]));

export default function ReportedBugs() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  const [bugs, setBugs] = useState([]);
  const [loadState, setLoadState] = useState("loading");

  const [selectedBug, setSelectedBug] = useState(null);
  const [editStatus, setEditStatus] = useState("submitted");
  const [investigationNotes, setInvestigationNotes] = useState("");
  const [resolutionDetails, setResolutionDetails] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [screenshotUrl, setScreenshotUrl] = useState(null);
  const [screenshotLoading, setScreenshotLoading] = useState(false);

  const loadBugs = useCallback(() => {
    setLoadState("loading");
    return getAdminBugs({
      status: statusFilter,
      category: categoryFilter,
      reporter_role: roleFilter,
    })
      .then((data) => {
        const list = data || [];
        setBugs(list);
        setLoadState(list.length ? "success" : "empty");
      })
      .catch(() => setLoadState("error"));
  }, [statusFilter, categoryFilter, roleFilter]);

  useEffect(() => {
    loadBugs();
  }, [loadBugs]);

  useEffect(() => {
    let active = true;
    let blobUrl = null;
    setScreenshotUrl(null);
    if (!selectedBug?.has_screenshot) return undefined;

    setScreenshotLoading(true);
    fetchBugScreenshotBlobUrl(selectedBug.id)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        blobUrl = url;
        setScreenshotUrl(url);
      })
      .catch(() => active && setScreenshotUrl(null))
      .finally(() => active && setScreenshotLoading(false));

    return () => {
      active = false;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [selectedBug]);

  async function openReport(bug) {
    setSaveMessage("");
    setSaveError("");
    setSelectedBug(bug);
    setEditStatus(bug.status);
    setInvestigationNotes(bug.investigation_notes || "");
    setResolutionDetails(bug.resolution_details || "");

    try {
      const fresh = await getAdminBugDetail(bug.id);
      setSelectedBug(fresh);
      setEditStatus(fresh.status);
      setInvestigationNotes(fresh.investigation_notes || "");
      setResolutionDetails(fresh.resolution_details || "");
    } catch {
      // Fall back to list item already populated
    }
  }

  async function handleSaveBug(e) {
    e.preventDefault();
    if (!selectedBug || isSaving) return;

    setIsSaving(true);
    setSaveMessage("");
    setSaveError("");
    try {
      const updated = await updateAdminBug(selectedBug.id, {
        status: editStatus,
        investigation_notes: investigationNotes,
        resolution_details: resolutionDetails,
      });
      setSelectedBug(updated);
      setSaveMessage("Bug report updated and audit log recorded.");
      await loadBugs();
    } catch (err) {
      setSaveError(err.response?.data?.detail || "Unable to update bug report.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reported Bugs"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <Bug className="h-3.5 w-3.5 text-[#0C969C]" />
            Triage &amp; Investigation
          </span>
        }
        subtitle="Inspect submitted bug reports, review screenshots, document findings, and record resolutions."
      />

      {/* Filter Bar */}
      <GlassPanel padding="p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="bug-filter-status"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
            >
              <Filter className="h-3.5 w-3.5 text-[#0C969C]" />
              Status
            </label>
            <select
              id="bug-filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field cursor-pointer"
            >
              <option value="all">All Statuses</option>
              {BUG_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bug-filter-category"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
            >
              Category
            </label>
            <select
              id="bug-filter-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-field cursor-pointer"
            >
              <option value="all">All Categories</option>
              {BUG_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="bug-filter-role"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
            >
              Reporter Role
            </label>
            <select
              id="bug-filter-role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="input-field cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>
        </div>
      </GlassPanel>

      {loadState === "loading" && <LoadingState label="Loading bug reports..." />}

      {loadState === "error" && (
        <ErrorState
          title="Unable to load bug reports"
          description="Could not retrieve bug reports from PostgreSQL."
          onRetry={loadBugs}
        />
      )}

      {loadState === "empty" && (
        <EmptyState
          title="No bug reports match the selected filters"
          description="Try clearing filters or check back when patients or doctors submit new reports."
          icon={Bug}
        />
      )}

      {loadState === "success" && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerFast}
          className="space-y-3"
        >
          {bugs.map((bug) => (
            <motion.div key={bug.id} variants={fadeInUp}>
              <GlassPanel padding="p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-white">{bug.title}</h2>
                      <span className="rounded-lg border border-[#6BA3BE]/25 bg-[#274D60]/45 px-2.5 py-0.5 text-[11px] font-semibold text-[#D7E5EC]">
                        {CATEGORY_LABELS[bug.category] || bug.category}
                      </span>
                      <span className="rounded-lg border border-[#0C969C]/35 bg-[#0A7075]/25 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#97C3D6]">
                        {bug.reporter_role}
                      </span>
                    </div>

                    <p className="text-xs text-[#B8CDD7] line-clamp-2 sm:text-sm">
                      {bug.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#89AAB9]">
                      <span className="flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-[#0C969C]" />
                        {bug.reporter_name} ({bug.reporter_email})
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(bug.created_at).toLocaleString()}
                      </span>
                      {bug.has_screenshot && (
                        <span className="flex items-center gap-1 text-[#6BA3BE]">
                          <ImageIcon className="h-3.5 w-3.5" />
                          Screenshot
                        </span>
                      )}
                      {bug.assigned_admin_name && (
                        <span>Admin: {bug.assigned_admin_name}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={bug.status} />
                    <Button variant="primary" size="sm" onClick={() => openReport(bug)}>
                      Inspect &amp; Update
                    </Button>
                  </div>
                </div>
              </GlassPanel>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Report Inspection & Triage Modal */}
      <Modal
        isOpen={Boolean(selectedBug)}
        onClose={() => setSelectedBug(null)}
        title={selectedBug?.title || "Inspect Bug Report"}
        size="lg"
      >
        {selectedBug && (
          <form onSubmit={handleSaveBug} className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-lg border border-[#6BA3BE]/25 bg-[#274D60]/45 px-2.5 py-1 font-semibold text-[#D7E5EC]">
                  {CATEGORY_LABELS[selectedBug.category] || selectedBug.category}
                </span>
                <span className="rounded-lg border border-[#0C969C]/35 bg-[#0A7075]/25 px-2.5 py-1 font-semibold capitalize text-[#97C3D6]">
                  Reporter: {selectedBug.reporter_name} ({selectedBug.reporter_role})
                </span>
              </div>
              <StatusBadge status={selectedBug.status} />
            </div>

            <div className="rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/55 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                Issue Description
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#EEF5F8] leading-relaxed">
                {selectedBug.description}
              </p>
            </div>

            {selectedBug.has_screenshot && (
              <div className="space-y-2 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/55 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                  Attached Screenshot ({selectedBug.screenshot_filename || "screenshot"})
                </p>
                {screenshotLoading ? (
                  <LoadingState label="Loading screenshot..." />
                ) : screenshotUrl ? (
                  <img
                    src={screenshotUrl}
                    alt={selectedBug.screenshot_filename || "Bug screenshot"}
                    className="max-h-72 w-full rounded-xl border border-[#6BA3BE]/20 bg-black/30 object-contain"
                  />
                ) : (
                  <p className="text-xs text-[#89AAB9]">Screenshot preview unavailable.</p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-bug-status"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
                Status
              </label>
              <select
                id="admin-bug-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="input-field cursor-pointer"
              >
                {BUG_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-bug-notes"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
                Investigation Notes
              </label>
              <textarea
                id="admin-bug-notes"
                rows={3}
                value={investigationNotes}
                onChange={(e) => setInvestigationNotes(e.target.value)}
                placeholder="Document root cause findings, reproduction notes, or investigation progress..."
                className="input-field resize-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-bug-resolution"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
                Resolution Details
              </label>
              <textarea
                id="admin-bug-resolution"
                rows={3}
                value={resolutionDetails}
                onChange={(e) => setResolutionDetails(e.target.value)}
                placeholder="Summarize the applied fix or final outcome for the reporter..."
                className="input-field resize-none"
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2 text-xs text-[#89AAB9]">
              <span>Created: {new Date(selectedBug.created_at).toLocaleString()}</span>
              {selectedBug.assigned_admin_name && (
                <span>Responsible Admin: {selectedBug.assigned_admin_name}</span>
              )}
              {selectedBug.resolved_at && (
                <span>Resolved: {new Date(selectedBug.resolved_at).toLocaleString()}</span>
              )}
            </div>

            {saveMessage && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-3 text-xs font-semibold text-emerald-100">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>{saveMessage}</span>
              </div>
            )}

            {saveError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs font-semibold text-rose-100">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                <span>{saveError}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 border-t border-[#6BA3BE]/20 pt-4">
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedBug(null)}>
                Close
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={isSaving}
                disabled={isSaving}
                leftIcon={<Save className="h-4 w-4" />}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
