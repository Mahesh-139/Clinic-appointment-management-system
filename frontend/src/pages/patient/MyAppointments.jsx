import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, History, PlusCircle } from "lucide-react";
import AppointmentCard from "../../components/AppointmentCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Button from "../../components/Button.jsx";
import { getMyAppointments } from "../../services/appointmentService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const TABS = [
  { key: "upcoming", label: "Upcoming Visits", icon: Calendar },
  { key: "history", label: "Appointment History", icon: History },
];

export default function MyAppointments() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("upcoming");
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");
    getMyAppointments({ scope: tab })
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review and manage all your upcoming consultations and previous clinic visits.
          </p>
        </div>
        <Link to="/patient/find-doctors">
          <Button variant="primary" size="sm" rightIcon={<PlusCircle className="h-4 w-4" />}>
            Book New
          </Button>
        </Link>
      </div>

      {/* Glass Pill Tabs */}
      <div className="inline-flex rounded-2xl border border-white/60 bg-white/70 p-1.5 shadow-glass-sm backdrop-blur-md">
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

      {/* Appointment List */}
      <div className="space-y-3">
        {status === "loading" && <LoadingState label="Loading your appointments..." />}

        {status === "error" && (
          <ErrorState
            title="Failed to load appointments"
            description="We were unable to retrieve your consultations. Please try again."
            onRetry={() => setTab((t) => t)}
          />
        )}

        {status === "empty" && (
          <EmptyState
            title={`No ${tab} appointments`}
            description={
              tab === "upcoming"
                ? "You have no scheduled appointments. Find a doctor to schedule your next visit."
                : "Past appointment records will appear here once consultations are completed."
            }
            action={
              tab === "upcoming" ? (
                <Link to="/patient/find-doctors">
                  <Button variant="secondary" size="sm">
                    Find a Doctor
                  </Button>
                </Link>
              ) : null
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
                  onClick={() => navigate(`/patient/appointments/${appt.id}`)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
