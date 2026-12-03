import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Clock,
  AlertTriangle,
  RefreshCw,
  XCircle,
  FileCheck2,
  Stethoscope,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import GlassCalendar from "../../components/GlassCalendar.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Modal from "../../components/Modal.jsx";
import {
  getAppointmentDetails,
  cancelAppointment,
  rescheduleAppointment,
  getAvailableSlots,
} from "../../services/appointmentService.js";
import { getRecordByAppointment } from "../../services/patientService.js";
import { APPOINTMENT_STATUS, getLocalTodayIso } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function AppointmentDetails() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [actionError, setActionError] = useState("");
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [rescheduleError, setRescheduleError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  async function handleCancel() {
    setIsSubmitting(true);
    setActionError("");
    try {
      const updated = await cancelAppointment(appointmentId);
      setAppointment(updated);
      setIsCancelOpen(false);
    } catch (err) {
      setActionError(err.response?.data?.detail || "Unable to cancel appointment. Please try again.");
      setIsCancelOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function loadSlotsForDate(date) {
    setNewDate(date);
    setSelectedSlot(null);
    setRescheduleError("");
    setSlots([]);
    if (!date) return;
    setSlotsLoading(true);
    try {
      const docId = appointment?.doctor_id || appointment?.doctorId;
      const data = await getAvailableSlots(docId, date);
      const normalized = (data?.all_slots || data?.slots || data || []).map((s) =>
        typeof s === "object" ? s : { time: typeof s === "string" ? s.slice(0, 5) : String(s), available: true }
      );
      setSlots(normalized);
      if (normalized.length === 0) {
        setRescheduleError("No consultation slots available on this date.");
      }
    } catch (err) {
      setRescheduleError(err.response?.data?.detail || "Failed to load available time slots.");
    } finally {
      setSlotsLoading(false);
    }
  }

  async function handleReschedule() {
    if (!selectedSlot || !newDate) return;
    setIsSubmitting(true);
    setRescheduleError("");
    try {
      const formattedSlot = selectedSlot.length === 5 ? `${selectedSlot}:00` : selectedSlot;
      const updated = await rescheduleAppointment(appointmentId, {
        date: newDate,
        slot: formattedSlot,
      });
      setAppointment(updated);
      setIsRescheduleOpen(false);
    } catch (err) {
      setRescheduleError(
        err.response?.data?.detail || "Unable to reschedule to that slot. Please pick another time."
      );
      await loadSlotsForDate(newDate);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading appointment details..." />;

  if (hasError || !appointment) {
    return (
      <div className="max-w-2xl space-y-6">
        <ErrorState
          title="Appointment not found"
          description="We could not retrieve details for this appointment."
          onRetry={loadAppointment}
        />
      </div>
    );
  }

  const canModify =
    appointment?.status === APPOINTMENT_STATUS.BOOKED ||
    appointment?.status === APPOINTMENT_STATUS.CONFIRMED;

  const counterpartName =
    appointment?.counterpart_name || appointment?.counterpartName || "Doctor";
  const dateStr =
    appointment?.appointment_date || appointment?.appointmentDate || appointment?.date || "—";
  const timeStr = String(
    appointment?.appointment_time || appointment?.appointmentTime || appointment?.time || "—"
  ).slice(0, 5);
  const todayStr = getLocalTodayIso();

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
                <Stethoscope className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Dr. {counterpartName}</h1>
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
                Reason for Consultation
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

          {canModify && (
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#6BA3BE]/20 pt-5">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => {
                  setActionError("");
                  setRescheduleError("");
                  setNewDate("");
                  setSlots([]);
                  setSelectedSlot(null);
                  setIsRescheduleOpen(true);
                }}
              >
                Reschedule
              </Button>
              <Button
                variant="danger"
                size="sm"
                leftIcon={<XCircle className="h-4 w-4" />}
                onClick={() => setIsCancelOpen(true)}
              >
                Cancel Appointment
              </Button>
            </div>
          )}
        </GlassPanel>
      </motion.div>

      {/* Consultation Record */}
      {medicalRecord && (
        <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
          <GlassPanel padding="p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-[#6BA3BE]/20 pb-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#0C969C]" />
                <h2 className="text-base font-bold text-white">
                  Consultation Notes &amp; Diagnosis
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
                  Follow-up Recommended
                </dt>
                <dd className="mt-1 text-sm font-semibold text-white">
                  {medicalRecord.followUpDate || medicalRecord.follow_up_date || "As needed"}
                </dd>
              </div>
            </dl>

            {medicalRecord.notes && (
              <div className="mt-4 rounded-2xl border border-[#0C969C]/35 bg-[#0A7075]/20 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6BA3BE]">
                  Doctor's Guidance
                </p>
                <p className="mt-1 text-xs text-[#E4F0F5] sm:text-sm">{medicalRecord.notes}</p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#6BA3BE]/20 pt-4">
              <Link
                to="/patient/medical-records"
                className="text-xs font-semibold text-[#0C969C] hover:text-[#6BA3BE] hover:underline"
              >
                View all medical records →
              </Link>
              <Link
                to="/patient/prescriptions"
                className="text-xs font-semibold text-[#0C969C] hover:text-[#6BA3BE] hover:underline"
              >
                Check prescription files →
              </Link>
            </div>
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
              Are you sure you want to cancel this visit?
            </p>
            <p className="mt-1 text-xs text-[#B8CDD7] leading-relaxed">
              This action releases your reserved time slot for other patients and cannot be undone.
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
            disabled={isSubmitting}
            loading={isSubmitting}
            onClick={handleCancel}
          >
            {isSubmitting ? "Cancelling..." : "Yes, cancel appointment"}
          </Button>
        </div>
      </Modal>

      {/* Modern Reschedule Modal with GlassCalendar */}
      <Modal
        isOpen={isRescheduleOpen}
        onClose={() => setIsRescheduleOpen(false)}
        title="Reschedule appointment"
        size="lg"
      >
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#B8CDD7]">
              Select New Date
            </label>
            <GlassCalendar
              compact
              value={newDate}
              minDate={todayStr}
              onChange={(d) => loadSlotsForDate(d)}
            />
          </div>

          {slotsLoading && <LoadingState label="Loading slots..." />}

          {rescheduleError && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs font-medium text-rose-100">
              {rescheduleError}
            </div>
          )}

          {!slotsLoading && slots.length > 0 && (
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#B8CDD7]">
                Available Slots
              </label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((slotObj) => {
                  const slotTime = typeof slotObj === "object" ? slotObj.time : slotObj;
                  const isAvail = typeof slotObj === "object" ? slotObj.available !== false : true;
                  const isSelected = selectedSlot === slotTime;
                  return (
                    <button
                      key={slotTime}
                      type="button"
                      disabled={!isAvail}
                      onClick={() => isAvail && setSelectedSlot(slotTime)}
                      className={`rounded-xl border p-2.5 text-xs font-bold transition-all ${
                        !isAvail
                          ? "cursor-not-allowed border-[#6BA3BE]/15 bg-[#031716]/40 text-[#548196]/60"
                          : isSelected
                          ? "border-[#6BA3BE]/60 bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                          : "border-[#6BA3BE]/25 bg-[#031716]/55 text-[#E4F0F5] hover:border-[#0C969C] hover:bg-[#0A7075]/35"
                      }`}
                    >
                      {slotTime}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3 border-t border-[#6BA3BE]/20 pt-4">
            <Button variant="ghost" size="sm" onClick={() => setIsRescheduleOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!selectedSlot || isSubmitting}
              loading={isSubmitting}
              onClick={handleReschedule}
            >
              {isSubmitting ? "Rescheduling..." : "Confirm New Slot"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
