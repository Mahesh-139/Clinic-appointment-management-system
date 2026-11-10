import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  Sparkles,
  CalendarDays,
  FilePlus,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import AppointmentCard from "../../components/AppointmentCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { AuthContext } from "../../context/AuthContext.jsx";
import { getDoctorAppointments, getDoctorStats } from "../../services/doctorService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

export default function DoctorDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeScope, setActiveScope] = useState("today");
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    getDoctorStats()
      .then((data) => {
        if (isMounted) setStats(data);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");
    getDoctorAppointments({ scope: activeScope })
      .then((data) => {
        if (!isMounted) return;
        setAppointments(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => isMounted && setStatus("empty"));
    return () => {
      isMounted = false;
    };
  }, [activeScope]);

  const doctorName = user?.full_name || user?.fullName || "Doctor";

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Good day, Dr. {doctorName}
            </h1>
            <Sparkles className="h-5 w-5 text-clinic-500" />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Practice management dashboard, real-time consultation queue, and patient records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/doctor/availability">
            <Button variant="secondary" size="sm" leftIcon={<Clock className="h-4 w-4" />}>
              Manage Availability
            </Button>
          </Link>
          <Link to="/doctor/prescriptions">
            <Button variant="primary" size="sm" leftIcon={<FilePlus className="h-4 w-4" />}>
              Issue Prescription
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerFast}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <motion.div variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Today's Visits
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clinic-50 text-clinic-600">
                <Calendar className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats?.today_count ?? (activeScope === "today" ? appointments.length : 0)}
              </p>
              <button
                onClick={() => setActiveScope("today")}
                className={`text-xs font-bold ${
                  activeScope === "today" ? "text-clinic-800" : "text-clinic-600 hover:text-clinic-800"
                }`}
              >
                Filter →
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Upcoming Visits
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <CalendarDays className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats?.upcoming_count ?? 0}
              </p>
              <button
                onClick={() => setActiveScope("upcoming")}
                className={`text-xs font-bold ${
                  activeScope === "upcoming" ? "text-clinic-800" : "text-clinic-600 hover:text-clinic-800"
                }`}
              >
                Filter →
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Completed Visits
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats?.completed_count ?? 0}
              </p>
              <button
                onClick={() => setActiveScope("completed")}
                className={`text-xs font-bold ${
                  activeScope === "completed" ? "text-clinic-800" : "text-clinic-600 hover:text-clinic-800"
                }`}
              >
                Filter →
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Patients Treated
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats?.total_patients ?? 0}
              </p>
              <Link
                to="/doctor/prescriptions"
                className="text-xs font-semibold text-clinic-600 hover:text-clinic-800"
              >
                {stats?.total_prescriptions ?? 0} Rx files →
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Appointments Section with Scope Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Appointment Queue</h2>

          {/* Scope Filters */}
          <div className="inline-flex rounded-2xl border border-white/60 bg-white/70 p-1 shadow-glass-sm backdrop-blur-md">
            {[
              { id: "today", label: "Today" },
              { id: "upcoming", label: "Upcoming" },
              { id: "pending", label: "Pending" },
              { id: "completed", label: "Completed" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveScope(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-150 ${
                  activeScope === tab.id
                    ? "bg-clinic-600 text-white shadow-clinic"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {status === "loading" && <LoadingState label="Loading appointments..." />}

          {status === "empty" && (
            <EmptyState
              title={`No ${activeScope} appointments`}
              description={
                activeScope === "today"
                  ? "You have no appointments scheduled for today."
                  : activeScope === "upcoming"
                  ? "No upcoming future appointments scheduled."
                  : activeScope === "pending"
                  ? "No pending unconfirmed appointments."
                  : "No completed appointments yet."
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
    </div>
  );
}
