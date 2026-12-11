import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Mail,
  Clock,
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
import {
  getAdminEnquiries,
  updateAdminEnquiry,
} from "../../services/adminService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const STATUS_TABS = [
  { key: "all", label: "All Enquiries" },
  { key: "new", label: "New" },
  { key: "in_progress", label: "In Progress" },
  { key: "resolved", label: "Resolved" },
];

export default function Enquiries() {
  const [tab, setTab] = useState("all");
  const [enquiries, setEnquiries] = useState([]);
  const [status, setStatus] = useState("loading");
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const loadEnquiries = useCallback(() => {
    setStatus("loading");
    return getAdminEnquiries(tab)
      .then((data) => {
        const list = data || [];
        setEnquiries(list);
        const initialDrafts = {};
        for (const item of list) {
          initialDrafts[item.id] = {
            status: item.status,
            admin_notes: item.admin_notes || "",
          };
        }
        setDrafts(initialDrafts);
        setStatus(list.length ? "success" : "empty");
      })
      .catch(() => setStatus("error"));
  }, [tab]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  function updateDraft(id, field, val) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), [field]: val },
    }));
  }

  async function handleSaveEnquiry(enquiryId) {
    const draft = drafts[enquiryId];
    if (!draft) return;

    setSavingId(enquiryId);
    setFeedback({ type: "", message: "" });
    try {
      await updateAdminEnquiry(enquiryId, {
        status: draft.status,
        admin_notes: draft.admin_notes,
      });
      setFeedback({ type: "success", message: "Enquiry updated and logged successfully." });
      await loadEnquiries();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.detail || "Unable to update enquiry.",
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enquiries"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <MessageSquare className="h-3.5 w-3.5 text-[#0C969C]" />
            Contact Inbox
          </span>
        }
        subtitle="Review public Contact page inquiries, update workflow statuses, and store internal notes."
      />

      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-1.5 shadow-glass-sm backdrop-blur-xl">
        {STATUS_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setFeedback({ type: "", message: "" });
            }}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-150 sm:text-sm ${
              tab === t.key
                ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                : "text-[#B8CDD7] hover:bg-white/[0.08] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback.message && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border p-4 text-xs font-semibold sm:text-sm ${
            feedback.type === "success"
              ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-100"
              : "border-rose-400/35 bg-rose-500/15 text-rose-100"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-300" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {status === "loading" && <LoadingState label="Loading enquiries..." />}

      {status === "error" && (
        <ErrorState
          title="Unable to load enquiries"
          description="Could not retrieve contact inquiries from the database."
          onRetry={loadEnquiries}
        />
      )}

      {status === "empty" && (
        <EmptyState
          title="No enquiries found"
          description="Contact form submissions will appear here once received."
          icon={MessageSquare}
        />
      )}

      {status === "success" && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerFast}
          className="space-y-4"
        >
          {enquiries.map((item) => {
            const draft = drafts[item.id] || {
              status: item.status,
              admin_notes: item.admin_notes || "",
            };
            return (
              <motion.div key={item.id} variants={fadeInUp}>
                <GlassPanel padding="p-6" tone="strong" className="space-y-4">
                  <div className="flex flex-col justify-between gap-3 border-b border-[#6BA3BE]/20 pb-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-white">
                          {item.subject || "General Inquiry"}
                        </h2>
                        <StatusBadge status={item.status} />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[#B8CDD7]">
                        <span className="font-semibold text-white">{item.sender_name}</span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5 text-[#0C969C]" />
                          {item.sender_email}
                        </span>
                        <span className="flex items-center gap-1 text-[#89AAB9]">
                          <Clock className="h-3.5 w-3.5" />
                          Submitted {new Date(item.created_at).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {item.resolved_at && (
                      <span className="shrink-0 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
                        Resolved {new Date(item.resolved_at).toLocaleString()}
                      </span>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-4">
                    <p className="whitespace-pre-wrap text-sm text-[#EEF5F8] leading-relaxed">
                      {item.message}
                    </p>
                  </div>

                  <div className="grid gap-4 border-t border-[#6BA3BE]/15 pt-4 sm:grid-cols-12 sm:items-end">
                    <div className="sm:col-span-3">
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]">
                        Status
                      </label>
                      <select
                        value={draft.status}
                        onChange={(e) => updateDraft(item.id, "status", e.target.value)}
                        className="input-field cursor-pointer"
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>

                    <div className="sm:col-span-6">
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]">
                        Internal Notes
                      </label>
                      <input
                        type="text"
                        value={draft.admin_notes}
                        onChange={(e) => updateDraft(item.id, "admin_notes", e.target.value)}
                        placeholder="Add internal follow-up notes..."
                        className="input-field"
                      />
                    </div>

                    <div className="sm:col-span-3 sm:flex sm:justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        loading={savingId === item.id}
                        disabled={savingId === item.id}
                        leftIcon={<Save className="h-4 w-4" />}
                        onClick={() => handleSaveEnquiry(item.id)}
                        className="w-full sm:w-auto"
                      >
                        Save Update
                      </Button>
                    </div>
                  </div>
                </GlassPanel>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
