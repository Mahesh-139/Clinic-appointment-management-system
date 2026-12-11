import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  UserCheck,
  MessageSquare,
  Bug,
  SearchCheck,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Clock,
} from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import { getAdminDashboardStats } from "../../services/adminService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("loading");

  const loadStats = useCallback(() => {
    setStatus("loading");
    return getAdminDashboardStats()
      .then((data) => {
        setStats(data);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (status === "loading") return <LoadingState label="Loading admin dashboard..." />;

  if (status === "error") {
    return (
      <div className="space-y-6">
        <PageHeader title="Admin Dashboard" />
        <ErrorState
          title="Unable to load dashboard metrics"
          description="Could not fetch current database statistics."
          onRetry={loadStats}
        />
      </div>
    );
  }

  const cards = [
    {
      label: "Pending Doctor Registrations",
      value: stats?.pending_doctors_count ?? 0,
      icon: UserCheck,
      to: "/admin/doctor-approvals",
      linkText: "Review requests",
    },
    {
      label: "New Enquiries",
      value: stats?.new_enquiries_count ?? 0,
      icon: MessageSquare,
      to: "/admin/enquiries",
      linkText: "Open inbox",
    },
    {
      label: "Unresolved Bug Reports",
      value: stats?.unresolved_bugs_count ?? 0,
      icon: Bug,
      to: "/admin/bugs",
      linkText: "Triage bugs",
    },
    {
      label: "Under Investigation",
      value: stats?.under_investigation_bugs_count ?? 0,
      icon: SearchCheck,
      to: "/admin/bugs",
      linkText: "Inspect reports",
    },
    {
      label: "Resolved Issues",
      value: stats?.resolved_issues_count ?? 0,
      icon: CheckCircle2,
      to: "/admin/bugs",
      linkText: "View resolved",
    },
  ];

  const recentlyResolved = stats?.recently_resolved_bugs || [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Operations Dashboard"
        badge={<ShieldCheck className="h-5 w-5 text-[#0C969C]" />}
        subtitle="Live overview of pending doctor approvals, contact enquiries, and bug investigation queues."
      />

      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerFast}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div key={item.label} variants={fadeInUp}>
              <div className="stat-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0C969C]/45 hover:shadow-glass">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                    {item.label}
                  </span>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <p className="font-display text-3xl font-extrabold text-white">{item.value}</p>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6BA3BE] hover:text-white"
                  >
                    {item.linkText}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Recently Resolved Issues</h2>
            <p className="text-xs text-[#89AAB9]">
              Latest bug reports marked Resolved or Closed in PostgreSQL.
            </p>
          </div>
          <Link
            to="/admin/bugs"
            className="text-xs font-semibold text-[#0C969C] hover:text-white"
          >
            All bug reports →
          </Link>
        </div>

        {recentlyResolved.length === 0 ? (
          <EmptyState
            title="No resolved issues yet"
            description="Resolved and closed bug reports will appear here automatically."
          />
        ) : (
          <GlassPanel padding="p-0" className="overflow-hidden">
            <div className="divide-y divide-[#6BA3BE]/15">
              {recentlyResolved.map((bug) => (
                <div
                  key={bug.id}
                  className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{bug.title}</p>
                    <p className="mt-0.5 text-xs text-[#B8CDD7]">
                      Reported by {bug.reporter_name} ({bug.reporter_role})
                    </p>
                    {bug.resolution_details && (
                      <p className="mt-1 truncate text-xs text-emerald-200/90">
                        Resolution: {bug.resolution_details}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {bug.resolved_at && (
                      <span className="flex items-center gap-1 text-xs text-[#89AAB9]">
                        <Clock className="h-3 w-3 text-[#0C969C]" />
                        {new Date(bug.resolved_at).toLocaleDateString()}
                      </span>
                    )}
                    <StatusBadge status={bug.status} />
                  </div>
                </div>
              ))}
            </div>
          </GlassPanel>
        )}
      </section>
    </div>
  );
}
