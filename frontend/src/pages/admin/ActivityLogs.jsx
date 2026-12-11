import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { History, ShieldCheck, Clock } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import { getAdminActivityLogs } from "../../services/adminService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const ACTION_LABELS = {
  doctor_approved: "Doctor Approved",
  doctor_rejected: "Doctor Rejected",
  enquiry_updated: "Enquiry Updated",
  bug_status_updated: "Bug Status Updated",
  bug_resolved: "Bug Resolved",
  admin_profile_updated: "Profile Updated",
  admin_password_changed: "Password Changed",
};

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState("loading");

  const loadLogs = useCallback(() => {
    setStatus("loading");
    return getAdminActivityLogs(150)
      .then((data) => {
        const list = data || [];
        setLogs(list);
        setStatus(list.length ? "success" : "empty");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Logs"
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6BA3BE]/30 bg-[#032F30]/75 px-3 py-1 text-xs font-semibold text-[#97C3D6]">
            <History className="h-3.5 w-3.5 text-[#0C969C]" />
            Audit Trail
          </span>
        }
        subtitle="Compact chronological history of administrator actions across doctor approvals, enquiries, and bug reports."
      />

      {status === "loading" && <LoadingState label="Loading activity logs..." />}

      {status === "error" && (
        <ErrorState
          title="Unable to load activity logs"
          description="Could not retrieve the administrative audit trail."
          onRetry={loadLogs}
        />
      )}

      {status === "empty" && (
        <EmptyState
          title="No administrative actions logged yet"
          description="Approvals, rejections, enquiry updates, and bug resolutions will be recorded here."
          icon={History}
        />
      )}

      {status === "success" && (
        <GlassPanel padding="p-0" tone="strong" className="overflow-hidden">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="divide-y divide-[#6BA3BE]/15"
          >
            {logs.map((log) => (
              <motion.div
                key={log.id}
                variants={fadeInUp}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-[#0C969C]/35 bg-[#0A7075]/25 px-2.5 py-0.5 text-[11px] font-bold text-[#97C3D6]">
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                      <span className="text-xs font-semibold text-white">
                        {log.admin_name || "Administrator"}
                      </span>
                      {log.related_record_id && (
                        <span className="font-mono text-[11px] text-[#89AAB9]">
                          #{String(log.related_record_id).slice(0, 8)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#D7E5EC] sm:text-sm">{log.description}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 text-xs text-[#89AAB9]">
                  <Clock className="h-3.5 w-3.5 text-[#6BA3BE]" />
                  <span>{new Date(log.created_at).toLocaleString()}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </GlassPanel>
      )}
    </div>
  );
}
