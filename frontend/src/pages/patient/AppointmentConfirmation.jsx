import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Calendar,
  Clock,
  User,
  ArrowRight,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { getAppointmentDetails } from "../../services/appointmentService.js";
import { fadeInUp, scaleIn } from "../../components/animations/variants.js";

export default function AppointmentConfirmation() {
  const { appointmentId } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    getAppointmentDetails(appointmentId)
      .then((data) => isMounted && setAppointment(data))
      .finally(() => isMounted && setIsLoading(false));
    return () => {
      isMounted = false;
    };
  }, [appointmentId]);

  if (isLoading) return <LoadingState label="Confirming your appointment booking..." />;

  const counterpartName =
    appointment?.counterpart_name || appointment?.counterpartName || "Your Doctor";
  const dateStr =
    appointment?.appointment_date || appointment?.appointmentDate || appointment?.date || "—";
  const timeStr = String(
    appointment?.appointment_time || appointment?.appointmentTime || appointment?.time || "—"
  ).slice(0, 5);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="mx-auto max-w-lg py-4"
    >
      <div className="rounded-3xl border border-white/60 bg-white/85 p-8 shadow-glass text-center backdrop-blur-md">
        {/* Animated Celebration Icon */}
        <motion.div
          variants={scaleIn}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-clinic-50 ring-8 ring-clinic-50/50 text-clinic-600 shadow-clinic"
        >
          <CheckCircle2 className="h-8 w-8 text-clinic-600" />
        </motion.div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
          <Sparkles className="h-3 w-3" />
          Booking Confirmed
        </span>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">Appointment Booked!</h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          A confirmation alert has been added to your notifications feed.
        </p>

        {/* Ticket-style Summary Panel */}
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-left space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <User className="h-3.5 w-3.5" />
              Doctor
            </span>
            <span className="text-sm font-bold text-slate-900">Dr. {counterpartName}</span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              Date
            </span>
            <span className="text-sm font-bold text-slate-900">{dateStr}</span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Time Slot
            </span>
            <span className="text-sm font-bold text-slate-900">{timeStr}</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-slate-500">Status</span>
            <StatusBadge status={appointment?.status || "booked"} />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/patient/appointments" className="w-full sm:w-auto">
            <Button variant="primary" size="md" className="w-full" rightIcon={<ArrowRight className="h-4 w-4" />}>
              View My Appointments
            </Button>
          </Link>
          <Link to="/patient/dashboard" className="w-full sm:w-auto">
            <Button variant="secondary" size="md" className="w-full" leftIcon={<LayoutDashboard className="h-4 w-4" />}>
              Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
