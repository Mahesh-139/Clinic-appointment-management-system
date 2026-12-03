import React, { useEffect, useState, useContext, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  FileText,
  Pill,
  PlusCircle,
  Sparkles,
  ArrowRight,
  Bell,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import GlassCalendar from "../../components/GlassCalendar.jsx";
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
  const [selectedCalDate, setSelectedCalDate] = useState("");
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

  const upcomingDates = useMemo(
    () =>
      upcoming
        .map((a) => String(a.appointment_date || a.appointmentDate || a.date || "").slice(0, 10))
        .filter(Boolean),
    [upcoming]
  );

  const visibleUpcoming = useMemo(() => {
    if (!selectedCalDate) return upcoming;
    return upcoming.filter(
      (a) =>
        String(a.appointment_date || a.appointmentDate || a.date || "").slice(0, 10) ===
        selectedCalDate
    );
  }, [upcoming, selectedCalDate]);

  const statCards = [
    {
      label: "Upcoming Visits",
      value: stats ? stats.upcoming_count : upcoming.length,
      icon: Calendar,
      linkText: "View all",
      to: "/patient/appointments",
    },
    {
      label: "Past Visits",
      value: stats?.history_count ?? 0,
      icon: Clock,
      linkText: "History",
      to: "/patient/appointments",
    },
    {
      label: "Medical Records",
      value: stats?.medical_records_count ?? 0,
      icon: FileText,
      linkText: "Records",
      to: "/patient/medical-records",
    },
    {
      label: "Prescriptions",
      value: stats?.prescriptions_count ?? 0,
      icon: Pill,
      linkText: "Files",
      to: "/patient/prescriptions",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${userName}`}
        badge={<Sparkles className="h-5 w-5 text-[#0C969C]" />}
        subtitle="Overview of your clinic appointments, medical records, and digital prescriptions."
        action={
          <Link to="/patient/find-doctors">
            <Button variant="primary" size="md" rightIcon={<PlusCircle className="h-4 w-4" />}>
              Book Appointment
            </Button>
          </Link>
        }
      />

      {/* Quick Stats Grid */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerFast}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {statCards.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div key={item.label} variants={fadeInUp}>
              <div className="stat-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0C969C]/45 hover:shadow-glass">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                    {item.label}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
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

      {/* Next Appointment Spotlight */}
      {nextAppt && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <GlassPanel
            padding="p-6"
            tone="strong"
            className="border-[#0C969C]/35 bg-gradient-to-r from-[#032F30]/85 via-[#074B4E]/55 to-[#274D60]/55"
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0C969C]/40 bg-[#0A7075]/35 px-3 py-1 text-xs font-bold text-[#97C3D6]">
                  <Calendar className="h-3.5 w-3.5" />
                  Next Appointment
                </span>
                <h2 className="mt-2.5 text-xl font-bold text-white">
                  Dr. {nextAppt.counterpart_name || nextAppt.counterpartName || "Your Doctor"}
                </h2>
                <p className="mt-1 text-sm text-[#B8CDD7]">
                  <span className="font-semibold text-white">
                    {nextAppt.appointment_date || nextAppt.appointmentDate || nextAppt.date}
                  </span>{" "}
                  at{" "}
                  <span className="font-semibold text-white">
                    {String(
                      nextAppt.appointment_time || nextAppt.appointmentTime || nextAppt.time
                    ).slice(0, 5)}
                  </span>
                  {nextAppt.reason_for_visit && ` · ${nextAppt.reason_for_visit}`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={nextAppt.status} />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate(`/patient/appointments/${nextAppt.id}`)}
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  View Details
                </Button>
              </div>
            </div>
          </GlassPanel>
        </motion.div>
      )}

      {/* Main Grid: Upcoming Visits + Calendar Widget & Notifications */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upcoming List */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              {selectedCalDate
                ? `Appointments on ${selectedCalDate}`
                : "Upcoming Appointments"}
            </h2>
            <div className="flex items-center gap-3">
              {selectedCalDate && (
                <button
                  type="button"
                  onClick={() => setSelectedCalDate("")}
                  className="text-xs font-semibold text-[#0C969C] hover:text-white"
                >
                  Clear filter
                </button>
              )}
              {upcoming.length > 0 && (
                <Link
                  to="/patient/appointments"
                  className="text-xs font-semibold text-[#6BA3BE] hover:text-white"
                >
                  View all ({upcoming.length})
                </Link>
              )}
            </div>
          </div>

          {status === "loading" && <LoadingState label="Loading appointments..." />}
          {status === "empty" || (status === "success" && visibleUpcoming.length === 0) ? (
            <EmptyState
              title={
                selectedCalDate ? `No appointments on ${selectedCalDate}` : "No upcoming appointments"
              }
              description={
                selectedCalDate
                  ? "Select another highlighted date on the calendar or clear the date filter."
                  : "You have no scheduled appointments. Find a doctor to book your next consultation."
              }
              action={
                selectedCalDate ? (
                  <Button variant="secondary" size="sm" onClick={() => setSelectedCalDate("")}>
                    Show all upcoming
                  </Button>
                ) : (
                  <Link to="/patient/find-doctors">
                    <Button variant="primary" size="sm">
                      Find a Doctor
                    </Button>
                  </Link>
                )
              }
            />
          ) : null}

          {status === "success" && visibleUpcoming.length > 0 && (
            <div className="space-y-3">
              {visibleUpcoming.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  onClick={() => navigate(`/patient/appointments/${appt.id}`)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Modern Calendar + Recent Notifications */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-white">Schedule Calendar</h2>
            <GlassCalendar
              compact
              value={selectedCalDate}
              onChange={(d) => setSelectedCalDate((prev) => (prev === d ? "" : d))}
              highlightedDates={upcomingDates}
              legend={
                <div className="flex items-center justify-between text-[11px] text-[#89AAB9]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#0C969C]" />
                    Scheduled visit
                  </span>
                  <span>Click a date to filter</span>
                </div>
              }
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Recent Notifications</h2>
              <Link
                to="/patient/notifications"
                className="text-xs font-semibold text-[#6BA3BE] hover:text-white"
              >
                All Alerts →
              </Link>
            </div>

            <GlassPanel padding="p-0" className="overflow-hidden rounded-2xl">
              <div className="divide-y divide-[#6BA3BE]/15">
                {recentNotifications.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 p-8 text-center text-xs text-[#89AAB9]">
                    <Bell className="h-5 w-5 text-[#6BA3BE]" />
                    <span>No recent notifications</span>
                  </div>
                ) : (
                  recentNotifications.map((n) => {
                    const isRead = n.is_read ?? n.isRead;
                    return (
                      <div
                        key={n.id}
                        className={`p-4 transition-colors ${
                          isRead ? "bg-transparent opacity-75" : "bg-[#0A7075]/20"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-xs ${
                              isRead ? "font-medium text-[#D7E5EC]" : "font-bold text-white"
                            }`}
                          >
                            {n.title}
                          </p>
                          {!isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#0C969C]" />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#B8CDD7] leading-relaxed line-clamp-2">
                          {n.message}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>
    </div>
  );
}
