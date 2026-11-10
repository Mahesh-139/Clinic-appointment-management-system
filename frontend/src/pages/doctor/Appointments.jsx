import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Clock, CheckCircle2, XCircle } from "lucide-react";
import AppointmentCard from "../../components/AppointmentCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import { getDoctorAppointments } from "../../services/doctorService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const TABS = [
  { key: "today", label: "Today's Schedule", icon: Calendar },
  { key: "upcoming", label: "Upcoming Visits", icon: Clock },
  { key: "completed", label: "Completed", icon: CheckCircle2 },
  { key: "cancelled", label: "Cancelled", icon: XCircle },
];

export default function Appointments() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("today");
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");
    getDoctorAppointments({ scope: tab })
      .then((data) => {
        if (!isMounted) return;
        setAppointments(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => isMounted && setStatus("error"));
    return () => {
      isMounted = false;
    };
  }, [tab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Patient Appointments</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your daily clinic calendar, view upcoming consults, and review past visits.
        </p>
      </div>

      {/* Glass Pill Tabs */}
      <div className="inline-flex flex-wrap rounded-2xl border border-white/60 bg-white/70 p-1.5 shadow-glass-sm backdrop-blur-md">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-150 sm:text-sm ${
                isActive
                  ? "bg-clinic-600 text-white shadow-clinic"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Appointments List */}
      <div className="space-y-3">
        {status === "loading" && <LoadingState label="Loading patient appointments..." />}

        {status === "error" && (
          <ErrorState
            title="Failed to load appointments"
            description="We were unable to retrieve your appointment roster. Please try again."
            onRetry={() => setTab((t) => t)}
          />
        )}

        {status === "empty" && (
          <EmptyState
            title={`No ${tab} appointments`}
            description={
              tab === "today"
                ? "You have no appointments scheduled for today."
                : tab === "upcoming"
                ? "No future patient visits are scheduled."
                : tab === "completed"
                ? "Completed appointment histories will appear here."
                : "No cancelled appointments recorded."
            }
          />
        )}

        {status === "success" && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="space-y-3"
          >
            {appointments.map((appt) => (
              <motion.div key={appt.id} variants={fadeInUp}>
                <AppointmentCard
                  appointment={appt}
                  onClick={() => navigate(`/doctor/appointments/${appt.id}`)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
