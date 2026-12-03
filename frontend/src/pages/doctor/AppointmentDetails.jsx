import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  FileText,
  AlertTriangle,
  Stethoscope,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Modal from "../../components/Modal.jsx";
import {
  getAppointmentDetails,
  updateAppointmentStatus,
  cancelAppointment,
} from "../../services/appointmentService.js";
import { getRecordByAppointment } from "../../services/doctorService.js";
import { APPOINTMENT_STATUS } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

const NEXT_STATUS = {
  [APPOINTMENT_STATUS.BOOKED]: APPOINTMENT_STATUS.CONFIRMED,
  [APPOINTMENT_STATUS.CONFIRMED]: APPOINTMENT_STATUS.IN_CONSULTATION,
  [APPOINTMENT_STATUS.IN_CONSULTATION]: APPOINTMENT_STATUS.COMPLETED,
};

const NEXT_LABEL = {
  [APPOINTMENT_STATUS.BOOKED]: "Confirm appointment",
  [APPOINTMENT_STATUS.CONFIRMED]: "Start consultation",
  [APPOINTMENT_STATUS.IN_CONSULTATION]: "Mark as completed",
};

export default function AppointmentDetails() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [actionError, setActionError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const loadAppointment = () => {
    setIsLoading(true);
    setHasError(false);
    return Promise.all([
      getAppointmentDetails(appointmentId),
      getRecordByAppointment(appointmentId).catch(() => null),
    ])
      .then(([apptData, recData]) => {
        setAppointment(apptData);
        setMedicalRecord(recData);
      })
      .catch(() => setHasError(true))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setHasError(false);
    Promise.all([
      getAppointmentDetails(appointmentId),
      getRecordByAppointment(appointmentId).catch(() => null),
    ])
      .then(([apptData, recData]) => {
        if (!isMounted) return;
        setAppointment(apptData);
        setMedicalRecord(recData);
      })
      .catch(() => isMounted && setHasError(true))
      .finally(() => isMounted && setIsLoading(false));
    return () => {
      isMounted = false;
    };
  }, [appointmentId]);

  async function handleAdvanceStatus() {
    const next = NEXT_STATUS[appointment.status];
    if (!next) return;
    setIsUpdating(true);
    setActionError("");
    try {
      const updated = await updateAppointmentStatus(appointmentId, next);
      setAppointment(updated);
    } catch (err) {
      setActionError(err.response?.data?.detail || "Unable to update appointment status.");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleCancel() {
    setIsUpdating(true);
    setActionError("");
    try {
      const updated = await cancelAppointment(appointmentId);
      setAppointment(updated);
      setIsCancelOpen(false);
    } catch (err) {
      setActionError(err.response?.data?.detail || "Unable to cancel appointment.");
      setIsCancelOpen(false);
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading patient appointment..." />;

  if (hasError || !appointment) {
    return (
      <div className="max-w-2xl space-y-6">
        <ErrorState
          title="Appointment not found"
          description="We could not retrieve this patient's appointment details."
          onRetry={loadAppointment}
        />
      </div>
    );
  }

  const nextAction = NEXT_STATUS[appointment?.status];
  const patientId = appointment?.patient_id || appointment?.patientId;
  const canCancel =
    appointment?.status !== APPOINTMENT_STATUS.COMPLETED &&
    appointment?.status !== APPOINTMENT_STATUS.CANCELLED;

  const patientName =
    appointment?.counterpart_name || appointment?.counterpartName || "Patient";
  const dateStr =
    appointment?.appointment_date || appointment?.appointmentDate || appointment?.date || "—";
  const timeStr = String(
    appointment?.appointment_time || appointment?.appointmentTime || appointment?.time || "—"
  ).slice(0, 5);

  return (
    <div className="max-w-2xl space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/65 px-3.5 py-2 text-sm font-semibold text-[#E4F0F5] backdrop-blur-md transition-colors hover:border-[#0C969C] hover:bg-[#0A7075]/40 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Main Appointment Card */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-7" tone="strong">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{patientName}</h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-medium text-[#B8CDD7]">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#0C969C]" />
                    {dateStr}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#6BA3BE]" />
                    {timeStr}
                  </span>
                </div>
              </div>
            </div>
            <StatusBadge status={appointment?.status} />
          </div>

          {(appointment?.reason_for_visit || appointment?.reasonForVisit) && (
            <div className="mt-6 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6BA3BE]">
                Reported Symptoms / Reason
              </p>
              <p className="mt-1 text-sm text-[#EEF5F8]">
                {appointment?.reason_for_visit || appointment?.reasonForVisit}
              </p>
            </div>
          )}

          {actionError && (
            <div className="mt-4 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs font-medium text-rose-100">
              {actionError}
            </div>
          )}

          {/* Workflow Action Bar */}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#6BA3BE]/20 pt-5">
            {nextAction && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleAdvanceStatus}
                disabled={isUpdating}
                loading={isUpdating}
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
              >
                {NEXT_LABEL[appointment.status]}
              </Button>
            )}

            {patientId && (
              <Link to={`/doctor/patients/${patientId}`}>
                <Button variant="secondary" size="sm" leftIcon={<User className="h-4 w-4" />}>
                  Patient History
                </Button>
              </Link>
            )}

            {appointment?.status !== APPOINTMENT_STATUS.CANCELLED && (
              <Link to={`/doctor/appointments/${appointmentId}/consultation`}>
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Stethoscope className="h-4 w-4" />}
                >
                  {medicalRecord ? "Edit Consultation" : "Open Consultation"}
                </Button>
              </Link>
            )}

            {canCancel && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsCancelOpen(true)}
                disabled={isUpdating}
                leftIcon={<XCircle className="h-4 w-4" />}
              >
                Cancel Appointment
              </Button>
            )}
          </div>
        </GlassPanel>
      </motion.div>

      {/* Consultation Record */}
      {medicalRecord && (
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <GlassPanel padding="p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-[#6BA3BE]/20 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#0C969C]" />
                <h2 className="text-base font-bold text-white">
                  Clinical Consultation Record
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#89AAB9]">
                {medicalRecord.consultationDate || medicalRecord.consultation_date}
              </span>
            </div>

            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                  Symptoms
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {medicalRecord.symptoms || "—"}
                </dd>
              </div>

              <div className="rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                  Diagnosis
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {medicalRecord.diagnosis || "—"}
                </dd>
              </div>

              <div className="rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5 sm:col-span-2">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                  Treatment Plan
                </dt>
                <dd className="mt-1 text-sm text-[#D7E5EC] leading-relaxed">
                  {medicalRecord.treatment || "—"}
                </dd>
              </div>

              <div className="rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-3.5">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#89AAB9]">
                  Follow-up Recommendation
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {medicalRecord.followUpDate || medicalRecord.follow_up_date || "None specified"}
                </dd>
              </div>
            </dl>

            {medicalRecord.notes && (
              <div className="mt-4 rounded-2xl border border-[#0C969C]/35 bg-[#0A7075]/20 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6BA3BE]">
                  Internal Doctor Notes
                </p>
                <p className="mt-1 text-xs text-[#E4F0F5] sm:text-sm">{medicalRecord.notes}</p>
              </div>
            )}
          </GlassPanel>
        </motion.div>
      )}

      {/* Cancel Modal */}
      <Modal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        title="Cancel appointment"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
          <div>
            <p className="text-sm font-semibold text-white">
              Are you sure you want to cancel this appointment?
            </p>
            <p className="mt-1 text-xs text-[#B8CDD7] leading-relaxed">
              The patient will receive an automated cancellation notification.
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-[#6BA3BE]/20 pt-4">
          <Button variant="ghost" size="sm" onClick={() => setIsCancelOpen(false)}>
            Keep appointment
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={isUpdating}
            loading={isUpdating}
            onClick={handleCancel}
          >
            {isUpdating ? "Cancelling..." : "Yes, cancel appointment"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
