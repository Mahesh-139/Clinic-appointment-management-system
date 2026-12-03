import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, History, PlusCircle } from "lucide-react";
import AppointmentCard from "../../components/AppointmentCard.jsx";
import PageHeader from "../../components/PageHeader.jsx";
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
  const [reloadKey, setReloadKey] = useState(0);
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
  }, [tab, reloadKey]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Appointments"
        subtitle="Review and manage all your upcoming consultations and previous clinic visits."
        action={
          <Link to="/patient/find-doctors">
            <Button variant="primary" size="sm" rightIcon={<PlusCircle className="h-4 w-4" />}>
              Book New
            </Button>
          </Link>
        }
      />

      {/* Frosted Glass Tabs */}
      <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-1.5 shadow-glass-sm backdrop-blur-xl">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all duration-150 sm:text-sm ${
                isActive
                  ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                  : "text-[#B8CDD7] hover:bg-white/[0.08] hover:text-white"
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
            onRetry={() => setReloadKey((k) => k + 1)}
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
                  <Button variant="primary" size="sm">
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
