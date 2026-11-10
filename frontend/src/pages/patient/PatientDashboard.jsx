import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  FileText,
  Pill,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import AppointmentCard from "../../components/AppointmentCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { AuthContext } from "../../context/AuthContext.jsx";
import { getMyAppointments } from "../../services/appointmentService.js";
import { getPatientStats } from "../../services/patientService.js";
import { getNotifications } from "../../services/notificationService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

export default function PatientDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [upcoming, setUpcoming] = useState([]);
  const [stats, setStats] = useState(null);
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      getMyAppointments({ scope: "upcoming" }),
      getPatientStats().catch(() => null),
      getNotifications().catch(() => []),
    ])
      .then(([apptsData, statsData, notifsData]) => {
        if (!isMounted) return;
        setUpcoming(apptsData || []);
        setStats(statsData);
        setRecentNotifications((notifsData || []).slice(0, 4));
        setStatus("success");
      })
      .catch(() => isMounted && setStatus("error"));

    return () => {
      isMounted = false;
    };
  }, []);

  const userName = user?.full_name || user?.fullName || "Patient";
  const nextAppt = upcoming.length > 0 ? upcoming[0] : null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/60 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {userName}
            </h1>
            <Sparkles className="h-5 w-5 text-clinic-500" />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your clinic appointments, medical records, and digital prescriptions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/patient/find-doctors">
            <Button variant="primary" size="md" rightIcon={<PlusCircle className="h-4 w-4" />}>
              Book Appointment
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Stats Grid with Glass Accent */}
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
                Upcoming Visits
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clinic-50 text-clinic-600">
                <Calendar className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats ? stats.upcoming_count : upcoming.length}
              </p>
              <Link
                to="/patient/appointments"
                className="text-xs font-semibold text-clinic-600 hover:text-clinic-800"
              >
                View all →
              </Link>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Past Visits
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats?.history_count ?? "0"}
              </p>
              <Link
                to="/patient/appointments"
                className="text-xs font-semibold text-clinic-600 hover:text-clinic-800"
              >
                History →
              </Link>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Medical Records
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <FileText className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats?.medical_records_count ?? "0"}
              </p>
              <Link
                to="/patient/medical-records"
                className="text-xs font-semibold text-clinic-600 hover:text-clinic-800"
              >
                Records →
              </Link>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Prescriptions
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <Pill className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="text-3xl font-extrabold text-slate-900">
                {stats?.prescriptions_count ?? "0"}
              </p>
              <Link
                to="/patient/prescriptions"
                className="text-xs font-semibold text-clinic-600 hover:text-clinic-800"
              >
                Files →
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Next Appointment Spotlight */}
      {nextAppt && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-clinic-200 bg-gradient-to-r from-clinic-50/60 via-white to-clinic-50/30 p-6 shadow-glass backdrop-blur-md"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-clinic-100 px-3 py-1 text-xs font-bold text-clinic-800">
                <Calendar className="h-3.5 w-3.5" />
                Next Appointment
              </span>
              <h3 className="mt-2 text-xl font-bold text-slate-900">
                Dr. {nextAppt.counterpart_name || nextAppt.counterpartName || "Your Doctor"}
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                <span className="font-semibold text-slate-800">
                  {nextAppt.appointment_date || nextAppt.appointmentDate || nextAppt.date}
                </span>{" "}
                at{" "}
                <span className="font-semibold text-slate-800">
                  {String(nextAppt.appointment_time || nextAppt.appointmentTime || nextAppt.time).slice(0, 5)}
                </span>
                {nextAppt.reason_for_visit && ` · ${nextAppt.reason_for_visit}`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={nextAppt.status} />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/patient/appointments/${nextAppt.id}`)}
              >
                View Details
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Main Grid: Upcoming Visits + Recent Notifications */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Upcoming List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Upcoming Appointments</h2>
            {upcoming.length > 0 && (
              <Link
                to="/patient/appointments"
                className="text-xs font-semibold text-clinic-600 hover:text-clinic-800"
              >
                View all ({upcoming.length})
              </Link>
            )}
          </div>

          {status === "loading" && <LoadingState />}
          {status === "empty" || (status === "success" && upcoming.length === 0) ? (
            <EmptyState
              title="No upcoming appointments"
              description="You have no scheduled appointments. Find a doctor to book your next consultation."
              action={
                <Link to="/patient/find-doctors">
                  <Button variant="secondary" size="sm">Find a Doctor</Button>
                </Link>
              }
            />
          ) : null}

          {status === "success" && upcoming.length > 0 && (
            <div className="space-y-3">
              {upcoming.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  onClick={() => navigate(`/patient/appointments/${appt.id}`)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Recent Notifications Sidebar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent Notifications</h2>
            <Link
              to="/patient/notifications"
              className="text-xs font-semibold text-clinic-600 hover:text-clinic-800"
            >
              All Notifications →
            </Link>
          </div>

          <div className="rounded-2xl border border-white/60 bg-white/80 divide-y divide-slate-100 overflow-hidden shadow-glass-sm backdrop-blur-md">
            {recentNotifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No recent notifications
              </div>
            ) : (
              recentNotifications.map((n) => {
                const isRead = n.is_read ?? n.isRead;
                return (
                  <div
                    key={n.id}
                    className={`p-4 transition-colors ${
                      isRead ? "opacity-75 bg-white" : "bg-clinic-50/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-xs ${isRead ? "text-slate-700" : "font-bold text-slate-900"}`}>
                        {n.title}
                      </p>
                      {!isRead && (
                        <span className="w-2 h-2 rounded-full bg-clinic-600 shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 leading-relaxed line-clamp-2">{n.message}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
