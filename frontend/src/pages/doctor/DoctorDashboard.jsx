import React, { useEffect, useState, useContext, useMemo } from "react";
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
  ArrowRight,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import GlassCalendar from "../../components/GlassCalendar.jsx";
import AppointmentCard from "../../components/AppointmentCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { AuthContext } from "../../context/AuthContext.jsx";
import { getDoctorAppointments, getDoctorStats } from "../../services/doctorService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const SCOPE_TABS = [
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "pending", label: "Pending" },
  { id: "completed", label: "Completed" },
];

export default function DoctorDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeScope, setActiveScope] = useState("today");
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedCalDate, setSelectedCalDate] = useState("");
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
    setSelectedCalDate("");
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
  const displayDoctorName = doctorName.startsWith("Dr.") ? doctorName : `Dr. ${doctorName}`;

  const todayCount = stats?.today_count ?? (activeScope === "today" ? appointments.length : 0);
  const upcomingCount = stats?.upcoming_count ?? 0;
  const completedCount = stats?.completed_count ?? 0;
  const totalSummaryVisits = todayCount + upcomingCount + completedCount;

  const appointmentDates = useMemo(
    () =>
      appointments
        .map((a) => String(a.appointment_date || a.appointmentDate || a.date || "").slice(0, 10))
        .filter(Boolean),
    [appointments]
  );

  const visibleAppointments = useMemo(() => {
    if (!selectedCalDate) return appointments;
    return appointments.filter(
      (a) =>
        String(a.appointment_date || a.appointmentDate || a.date || "").slice(0, 10) ===
        selectedCalDate
    );
  }, [appointments, selectedCalDate]);

  const statCards = [
    {
      label: "Today's Visits",
      value: todayCount,
      icon: Calendar,
      scope: "today",
    },
    {
      label: "Upcoming Visits",
      value: upcomingCount,
      icon: CalendarDays,
      scope: "upcoming",
    },
    {
      label: "Completed Visits",
      value: completedCount,
      icon: CheckCircle2,
      scope: "completed",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Good day, ${displayDoctorName}`}
        badge={<Sparkles className="h-5 w-5 text-[#0C969C]" />}
        subtitle="Practice management dashboard, real-time consultation queue, and patient records."
        action={
          <>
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
          </>
        }
      />

      {/* KPI Stats Cards */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerFast}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {statCards.map((item) => {
          const Icon = item.icon;
          const isCurrent = activeScope === item.scope;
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
                  <button
                    type="button"
                    onClick={() => setActiveScope(item.scope)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold transition-colors ${
                      isCurrent ? "text-[#0C969C] underline" : "text-[#6BA3BE] hover:text-white"
                    }`}
                  >
                    Filter
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}

        <motion.div variants={fadeInUp}>
          <div className="stat-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0C969C]/45 hover:shadow-glass">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                Patients Treated
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#6BA3BE]/30 bg-[#274D60]/60 text-[#6BA3BE]">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <p className="font-display text-3xl font-extrabold text-white">
                {stats?.total_patients ?? 0}
              </p>
              <Link
                to="/doctor/prescriptions"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#6BA3BE] hover:text-white"
              >
                {stats?.total_prescriptions ?? 0} Rx files
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Proportional Practice Overview Bar */}
      {totalSummaryVisits > 0 && (
        <GlassPanel padding="p-5" className="rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#D7E5EC]">
            <span>Practice Appointment Distribution</span>
            <span className="text-[#89AAB9]">{totalSummaryVisits} tracked visits</span>
          </div>
          <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[#031716]/70">
            {todayCount > 0 && (
              <div
                style={{ width: `${(todayCount / totalSummaryVisits) * 100}%` }}
                className="bg-[#0C969C]"
                title={`Today: ${todayCount}`}
              />
            )}
            {upcomingCount > 0 && (
              <div
                style={{ width: `${(upcomingCount / totalSummaryVisits) * 100}%` }}
                className="bg-[#6BA3BE]"
                title={`Upcoming: ${upcomingCount}`}
              />
            )}
            {completedCount > 0 && (
              <div
                style={{ width: `${(completedCount / totalSummaryVisits) * 100}%` }}
                className="bg-emerald-400"
                title={`Completed: ${completedCount}`}
              />
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#B8CDD7]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0C969C]" />
              Today ({todayCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#6BA3BE]" />
              Upcoming ({upcomingCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Completed ({completedCount})
            </span>
          </div>
        </GlassPanel>
      )}

      {/* Main Grid: Appointment Queue + Schedule Calendar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h2 className="text-lg font-bold text-white">
              {selectedCalDate ? `Queue on ${selectedCalDate}` : "Appointment Queue"}
            </h2>

            <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#6BA3BE]/25 bg-[#032F30]/65 p-1 shadow-glass-sm backdrop-blur-xl">
              {SCOPE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveScope(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-150 ${
                    activeScope === tab.id
                      ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                      : "text-[#B8CDD7] hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {status === "loading" && <LoadingState label="Loading appointments..." />}

            {status === "empty" || (status === "success" && visibleAppointments.length === 0) ? (
              <EmptyState
                title={
                  selectedCalDate
                    ? `No ${activeScope} visits on ${selectedCalDate}`
                    : `No ${activeScope} appointments`
                }
                description={
                  selectedCalDate
                    ? "Select another highlighted date or clear the calendar filter."
                    : activeScope === "today"
                    ? "You have no appointments scheduled for today."
                    : activeScope === "upcoming"
                    ? "No upcoming future appointments scheduled."
                    : activeScope === "pending"
                    ? "No pending unconfirmed appointments."
                    : "No completed appointments yet."
                }
                action={
                  selectedCalDate ? (
                    <Button variant="secondary" size="sm" onClick={() => setSelectedCalDate("")}>
                      Clear date filter
                    </Button>
                  ) : null
                }
              />
            ) : null}

            {status === "success" && visibleAppointments.length > 0 && (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={staggerFast}
                className="space-y-3"
              >
                {visibleAppointments.map((appt) => (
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

        {/* Modern Schedule Calendar */}
        <div className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Clinic Calendar</h2>
            {selectedCalDate && (
              <button
                type="button"
                onClick={() => setSelectedCalDate("")}
                className="text-xs font-semibold text-[#0C969C] hover:text-white"
              >
                Show all
              </button>
            )}
          </div>

          <GlassCalendar
            compact
            value={selectedCalDate}
            onChange={(d) => setSelectedCalDate((prev) => (prev === d ? "" : d))}
            highlightedDates={appointmentDates}
            legend={
              <div className="flex items-center justify-between text-[11px] text-[#89AAB9]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0C969C]" />
                  Visits in {activeScope}
                </span>
                <span>Click date to filter</span>
              </div>
            }
          />
        </div>
      </div>
    </div>
  );
}
