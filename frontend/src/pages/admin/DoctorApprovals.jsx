import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  UserCheck,
  CheckCircle2,
  XCircle,
  Stethoscope,
  Award,
  Briefcase,
  Mail,
  Phone,
  Clock,
  AlertCircle,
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
  getAdminDoctors,
  approveDoctor,
  rejectDoctor,
} from "../../services/adminService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All Doctors" },
];

export default function DoctorApprovals() {
  const [tab, setTab] = useState("pending");
  const [doctors, setDoctors] = useState([]);
  const [status, setStatus] = useState("loading");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectError, setRejectError] = useState("");

  const loadDoctors = useCallback(() => {
    setStatus("loading");
    return getAdminDoctors(tab)
      .then((data) => {
        setDoctors(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => setStatus("error"));
  }, [tab]);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  async function handleApprove(doctor) {
    setBusyId(doctor.id);
    setActionError("");
    setActionSuccess("");
    try {
      await approveDoctor(doctor.id);
      setActionSuccess(`Approved Dr. ${doctor.full_name}. They can now access the Doctor portal.`);
      await loadDoctors();
    } catch (err) {
      setActionError(err.response?.data?.detail || "Unable to approve doctor registration.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmReject(e) {
    e.preventDefault();
    if (!rejectTarget) return;
    const reason = rejectionReason.trim();
    if (!reason) {
      setRejectError("Please provide a clear rejection reason.");
      return;
    }

    setBusyId(rejectTarget.id);
    setRejectError("");
    setActionError("");
    setActionSuccess("");
    try {
      await rejectDoctor(rejectTarget.id, reason);
      setActionSuccess(`Rejected registration for ${rejectTarget.full_name}.`);
      setRejectTarget(null);
      setRejectionReason("");
      await loadDoctors();
    } catch (err) {
      setRejectError(err.response?.data?.detail || "Unable to reject doctor registration.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctor Approvals"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <UserCheck className="h-3.5 w-3.5 text-[#0C969C]" />
            Credential Review
          </span>
        }
        subtitle="Inspect submitted doctor registrations and approve or reject practice access."
      />

      {/* Filter Tabs */}
      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-1.5 shadow-glass-sm backdrop-blur-xl">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setActionError("");
              setActionSuccess("");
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

      {actionSuccess && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-4 text-xs font-semibold text-emerald-100 sm:text-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-4 text-xs font-semibold text-rose-100 sm:text-sm">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      {status === "loading" && <LoadingState label="Loading doctor registrations..." />}

      {status === "error" && (
        <ErrorState
          title="Unable to load doctor registrations"
          description="Please check your connection and try again."
          onRetry={loadDoctors}
        />
      )}

      {status === "empty" && (
        <EmptyState
          title={`No ${tab === "all" ? "" : tab + " "}doctor registrations`}
          description="Doctor registrations matching this status will appear here."
          icon={UserCheck}
        />
      )}

      {status === "success" && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerFast}
          className="space-y-4"
        >
          {doctors.map((doc) => (
            <motion.div key={doc.id} variants={fadeInUp}>
              <GlassPanel padding="p-6" tone="strong">
                <div className="flex flex-col justify-between gap-4 border-b border-[#6BA3BE]/20 pb-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-lg font-bold text-white">{doc.full_name}</h2>
                      <StatusBadge status={doc.approval_status} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[#B8CDD7]">
                      <span className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5 text-[#0C969C]" />
                        {doc.email}
                      </span>
                      {doc.phone && (
                        <span className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#6BA3BE]" />
                          {doc.phone}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5 text-[#89AAB9]">
                        <Clock className="h-3.5 w-3.5" />
                        Registered {new Date(doc.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {doc.approval_status !== "approved" && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={busyId === doc.id}
                        loading={busyId === doc.id}
                        leftIcon={<CheckCircle2 className="h-4 w-4" />}
                        onClick={() => handleApprove(doc)}
                      >
                        Approve
                      </Button>
                    )}
                    {doc.approval_status !== "rejected" && (
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={busyId === doc.id}
                        leftIcon={<XCircle className="h-4 w-4" />}
                        onClick={() => {
                          setRejectTarget(doc);
                          setRejectionReason(doc.rejection_reason || "");
                          setRejectError("");
                        }}
                      >
                        Reject
                      </Button>
                    )}
                  </div>
                </div>

                <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
                    <dt className="flex items-center gap-1 font-bold uppercase tracking-wider text-[#89AAB9]">
                      <Stethoscope className="h-3.5 w-3.5 text-[#0C969C]" />
                      Specialization
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {doc.specialization || "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
                    <dt className="flex items-center gap-1 font-bold uppercase tracking-wider text-[#89AAB9]">
                      <Award className="h-3.5 w-3.5 text-[#6BA3BE]" />
                      Qualification
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {doc.qualification || "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
                    <dt className="flex items-center gap-1 font-bold uppercase tracking-wider text-[#89AAB9]">
                      <Briefcase className="h-3.5 w-3.5 text-[#0C969C]" />
                      Experience
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {doc.experience_years != null ? `${doc.experience_years} Years` : "—"}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3">
                    <dt className="font-bold uppercase tracking-wider text-[#89AAB9]">
                      Consultation Info
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-white">
                      {doc.consultation_info || "—"}
                    </dd>
                  </div>
                </dl>

                {(doc.reviewed_at || doc.rejection_reason) && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#6BA3BE]/15 pt-3 text-xs text-[#89AAB9]">
                    {doc.reviewed_at && (
                      <span>
                        Reviewed {new Date(doc.reviewed_at).toLocaleString()}
                        {doc.reviewer_name ? ` by ${doc.reviewer_name}` : ""}
                      </span>
                    )}
                    {doc.rejection_reason && (
                      <span className="font-medium text-rose-300">
                        Rejection reason: {doc.rejection_reason}
                      </span>
                    )}
                  </div>
                )}
              </GlassPanel>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Reject Modal */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject ${rejectTarget?.full_name || "Doctor"}`}
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <p className="text-xs text-[#B8CDD7] leading-relaxed">
            Provide a reason for rejecting this doctor registration. It will be saved and shown
            if the doctor attempts to sign in.
          </p>
          <div>
            <label
              htmlFor="rejection-reason"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
            >
              Rejection Reason <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="rejection-reason"
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Incomplete medical license or invalid specialization details."
              className="input-field resize-none"
            />
          </div>
          {rejectError && (
            <p className="text-xs font-semibold text-rose-300">{rejectError}</p>
          )}
          <div className="flex justify-end gap-3 border-t border-[#6BA3BE]/20 pt-4">
            <Button type="button" variant="ghost" size="sm" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              loading={Boolean(busyId)}
              disabled={Boolean(busyId)}
            >
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
