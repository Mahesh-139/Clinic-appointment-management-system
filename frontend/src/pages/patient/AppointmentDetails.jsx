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
import StatusBadge from "../../components/StatusBadge.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import Modal from "../../components/Modal.jsx";
import Input from "../../components/Input.jsx";
import {
  getAppointmentDetails,
  cancelAppointment,
  rescheduleAppointment,
  getAvailableSlots,
} from "../../services/appointmentService.js";
import { getRecordByAppointment } from "../../services/patientService.js";
import { APPOINTMENT_STATUS } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function AppointmentDetails() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [appointment, setAppointment] = useState(null);
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  async function handleCancel() {
    setIsSubmitting(true);
    try {
      const updated = await cancelAppointment(appointmentId);
      setAppointment(updated);
      setIsCancelOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function loadSlotsForDate(date) {
    setNewDate(date);
    setSelectedSlot(null);
    if (!date) return;
    const docId = appointment?.doctor_id || appointment?.doctorId;
    const data = await getAvailableSlots(docId, date);
    const normalized = (data?.all_slots || data?.slots || data || [])
      .map((s) => (typeof s === "object" ? s.time : typeof s === "string" ? s.slice(0, 5) : s));
    setSlots(normalized);
  }

  async function handleReschedule() {
    if (!selectedSlot) return;
    setIsSubmitting(true);
    try {
      const formattedSlot = selectedSlot.length === 5 ? `${selectedSlot}:00` : selectedSlot;
      const updated = await rescheduleAppointment(appointmentId, {
        date: newDate,
        slot: formattedSlot,
      });
      setAppointment(updated);
      setIsRescheduleOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading appointment details..." />;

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
              <Stethoscope className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Dr. {counterpartName}</h1>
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
              Reason for Consultation
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {appointment?.reason_for_visit || appointment?.reasonForVisit}
            </p>
          </div>
        )}

        {canModify && (
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => setIsRescheduleOpen(true)}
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
      </motion.div>

      {/* Completed Consultation Information */}
      {medicalRecord && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-clinic-600" />
              <h2 className="text-base font-bold text-slate-900">Consultation Notes &amp; Diagnosis</h2>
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
              <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Follow-up Recommended</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-800">
                {medicalRecord.followUpDate || medicalRecord.follow_up_date || "As needed"}
              </dd>
            </div>
          </dl>

          {medicalRecord.notes && (
            <div className="mt-4 rounded-2xl border border-clinic-100 bg-clinic-50/40 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-clinic-700">Doctor's Guidance</p>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">{medicalRecord.notes}</p>
            </div>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4 flex flex-wrap justify-between items-center gap-2">
            <Link to="/patient/medical-records" className="text-xs font-semibold text-clinic-700 hover:underline">
              View all medical records →
            </Link>
            <Link to="/patient/prescriptions" className="text-xs font-semibold text-clinic-700 hover:underline">
              Check prescription files →
            </Link>
          </div>
        </motion.div>
      )}

      {/* Patient Cancel Modal */}
      <Modal isOpen={isCancelOpen} onClose={() => setIsCancelOpen(false)} title="Cancel appointment">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-800">Are you sure you want to cancel this visit?</p>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              This action releases your reserved time slot for other patients and cannot be undone.
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="ghost" size="sm" onClick={() => setIsCancelOpen(false)}>
            Keep appointment
          </Button>
          <Button variant="danger" size="sm" disabled={isSubmitting} loading={isSubmitting} onClick={handleCancel}>
            {isSubmitting ? "Cancelling..." : "Yes, cancel appointment"}
          </Button>
        </div>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={isRescheduleOpen}
        onClose={() => setIsRescheduleOpen(false)}
        title="Reschedule appointment"
      >
        <div className="space-y-4">
          <Input
            id="reschedule-date"
            label="Select New Date"
            type="date"
            value={newDate}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => loadSlotsForDate(e.target.value)}
          />

          {slots.length > 0 && (
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Available Slots
              </label>
              <div className="grid grid-cols-3 gap-2">
                {slots.map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`rounded-xl border p-2 text-xs font-bold transition-all ${
                        isSelected
                          ? "border-clinic-600 bg-clinic-50 text-clinic-800 ring-2 ring-clinic-400"
                          : "border-slate-200 text-slate-700 hover:border-clinic-300 hover:bg-slate-50"
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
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
