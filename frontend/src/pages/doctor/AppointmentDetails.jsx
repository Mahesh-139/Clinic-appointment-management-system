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
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import Modal from "../../components/Modal.jsx";
import {
  getAppointmentDetails,
  updateAppointmentStatus,
  cancelAppointment,
} from "../../services/appointmentService.js";
import { getRecordByAppointment } from "../../services/doctorService.js";
import { APPOINTMENT_STATUS } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

// Forward-only transitions matching the lifecycle.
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
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      getAppointmentDetails(appointmentId),
      getRecordByAppointment(appointmentId).catch(() => null),
    ])
      .then(([apptData, recData]) => {
        if (!isMounted) return;
        setAppointment(apptData);
        setMedicalRecord(recData);
      })
      .finally(() => isMounted && setIsLoading(false));
    return () => {
      isMounted = false;
    };
  }, [appointmentId]);

  async function handleAdvanceStatus() {
    const next = NEXT_STATUS[appointment.status];
    if (!next) return;
    setIsUpdating(true);
    try {
      const updated = await updateAppointmentStatus(appointmentId, next);
      setAppointment(updated);
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleCancel() {
    setIsUpdating(true);
    try {
      const updated = await cancelAppointment(appointmentId);
      setAppointment(updated);
      setIsCancelOpen(false);
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading patient appointment..." />;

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
    <div className="space-y-6 max-w-2xl">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Main Glass Appointment Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-clinic-50 text-clinic-600">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{patientName}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {dateStr}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {timeStr}
                </span>
              </div>
            </div>
          </div>
          <StatusBadge status={appointment?.status} />
        </div>

        {(appointment?.reason_for_visit || appointment?.reasonForVisit) && (
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Reported Symptoms / Reason
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {appointment?.reason_for_visit || appointment?.reasonForVisit}
            </p>
          </div>
        )}

        {/* Workflow Action Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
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
              <Button variant="secondary" size="sm" leftIcon={<Stethoscope className="h-4 w-4" />}>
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
      </motion.div>

      {/* Consultation Record Details if available */}
      {medicalRecord && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-clinic-600" />
              <h2 className="text-base font-bold text-slate-900">Clinical Consultation Record</h2>
            </div>
            <span className="text-xs font-semibold text-slate-400">
              {medicalRecord.consultationDate || medicalRecord.consultation_date}
            </span>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Symptoms</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">{medicalRecord.symptoms || "—"}</dd>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Diagnosis</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">{medicalRecord.diagnosis || "—"}</dd>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5 sm:col-span-2">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Treatment Plan</dt>
              <dd className="mt-1 text-sm text-slate-700 leading-relaxed">{medicalRecord.treatment || "—"}</dd>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-3.5">
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Follow-up Recommendation</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {medicalRecord.followUpDate || medicalRecord.follow_up_date || "None specified"}
              </dd>
            </div>
          </dl>

          {medicalRecord.notes && (
            <div className="mt-4 rounded-2xl border border-clinic-100 bg-clinic-50/40 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-clinic-700">Internal Doctor Notes</p>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">{medicalRecord.notes}</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Doctor Cancel Modal */}
      <Modal isOpen={isCancelOpen} onClose={() => setIsCancelOpen(false)} title="Cancel appointment">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Are you sure you want to cancel this appointment?
            </p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              The patient will receive an automated cancellation notification.
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="ghost" size="sm" onClick={() => setIsCancelOpen(false)}>
            Keep appointment
          </Button>
          <Button variant="danger" size="sm" disabled={isUpdating} loading={isUpdating} onClick={handleCancel}>
            {isUpdating ? "Cancelling..." : "Yes, cancel appointment"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
