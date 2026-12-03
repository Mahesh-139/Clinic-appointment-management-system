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
import GlassPanel from "../../components/GlassPanel.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { getAppointmentDetails } from "../../services/appointmentService.js";
import { fadeInUp, scaleIn } from "../../components/animations/variants.js";

export default function AppointmentConfirmation() {
  const { appointmentId } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadAppointment = () => {
    setIsLoading(true);
    setHasError(false);
    return getAppointmentDetails(appointmentId)
      .then((data) => setAppointment(data))
      .catch(() => setHasError(true))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    let isMounted = true;
    getAppointmentDetails(appointmentId)
      .then((data) => {
        if (isMounted) setAppointment(data);
      })
      .catch(() => {
        if (isMounted) setHasError(true);
      })
      .finally(() => isMounted && setIsLoading(false));
    return () => {
      isMounted = false;
    };
  }, [appointmentId]);

  if (isLoading) return <LoadingState label="Confirming your appointment booking..." />;

  if (hasError || !appointment) {
    return (
      <div className="mx-auto max-w-lg py-4">
        <ErrorState
          title="Unable to load booking confirmation"
          description="We could not retrieve this appointment's confirmation details."
          onRetry={loadAppointment}
        />
      </div>
    );
  }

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
      <GlassPanel padding="p-8" className="text-center" tone="strong">
        <motion.div
          variants={scaleIn}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
        >
          <CheckCircle2 className="h-8 w-8" />
        </motion.div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-200">
          <Sparkles className="h-3 w-3" />
          Booking Confirmed
        </span>

        <h1 className="mt-3 text-2xl font-bold text-white">Appointment Booked!</h1>
        <p className="mt-1 text-xs text-[#B8CDD7] sm:text-sm">
          A confirmation alert has been added to your notifications feed.
        </p>

        <div className="mt-6 space-y-3 rounded-2xl border border-dashed border-[#6BA3BE]/30 bg-[#031716]/55 p-5 text-left">
          <div className="flex items-center justify-between border-b border-[#6BA3BE]/20 pb-2.5">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#89AAB9]">
              <User className="h-3.5 w-3.5 text-[#0C969C]" />
              Doctor
            </span>
            <span className="text-sm font-bold text-white">Dr. {counterpartName}</span>
          </div>

          <div className="flex items-center justify-between border-b border-[#6BA3BE]/20 pb-2.5">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#89AAB9]">
              <Calendar className="h-3.5 w-3.5 text-[#6BA3BE]" />
              Date
            </span>
            <span className="text-sm font-bold text-white">{dateStr}</span>
          </div>

          <div className="flex items-center justify-between border-b border-[#6BA3BE]/20 pb-2.5">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#89AAB9]">
              <Clock className="h-3.5 w-3.5 text-[#0C969C]" />
              Time Slot
            </span>
            <span className="text-sm font-bold text-white">{timeStr}</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-[#89AAB9]">Status</span>
            <StatusBadge status={appointment?.status || "booked"} />
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/patient/appointments" className="w-full sm:w-auto">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              View My Appointments
            </Button>
          </Link>
          <Link to="/patient/dashboard" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="md"
              className="w-full"
              leftIcon={<LayoutDashboard className="h-4 w-4" />}
            >
              Dashboard
            </Button>
          </Link>
        </div>
      </GlassPanel>
    </motion.div>
  );
}
