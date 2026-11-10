import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar as CalendarIcon,
  Clock,
  FileEdit,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { getAvailableSlots, bookAppointment } from "../../services/appointmentService.js";
import { fadeInUp } from "../../components/animations/variants.js";

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slotsStatus, setSlotsStatus] = useState("idle");
  const [reason, setReason] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    if (!date) return;
    let isMounted = true;
    setSlotsStatus("loading");
    setSelectedSlot(null);
    getAvailableSlots(doctorId, date)
      .then((data) => {
        if (!isMounted) return;
        const normalizedSlots =
          data?.all_slots && data.all_slots.length > 0
            ? data.all_slots
            : (data?.slots || (Array.isArray(data) ? data : [])).map((s) => ({
                time: typeof s === "string" ? s.slice(0, 5) : String(s),
                available: true,
              }));
        setSlots(normalizedSlots);
        setSlotsStatus(normalizedSlots.length ? "success" : "empty");
      })
      .catch(() => isMounted && setSlotsStatus("error"));
    return () => {
      isMounted = false;
    };
  }, [doctorId, date]);

  async function handleConfirm() {
    if (!selectedSlot) return;
    setIsBooking(true);
    setBookingError("");
    try {
      const formattedSlot = selectedSlot.length === 5 ? `${selectedSlot}:00` : selectedSlot;
      const appointment = await bookAppointment({
        doctorId,
        date,
        slot: formattedSlot,
        reasonForVisit: reason,
      });
      navigate(`/patient/appointments/confirmation/${appointment.id}`);
    } catch (err) {
      setBookingError(
        err.response?.data?.detail || "That slot is no longer available. Please choose a different time."
      );
      setSlotsStatus("loading");
      getAvailableSlots(doctorId, date).then((data) => {
        const normalizedSlots =
          data?.all_slots && data.all_slots.length > 0
            ? data.all_slots
            : (data?.slots || (Array.isArray(data) ? data : [])).map((s) => ({
                time: typeof s === "string" ? s.slice(0, 5) : String(s),
                available: true,
              }));
        setSlots(normalizedSlots);
        setSlotsStatus(normalizedSlots.length ? "success" : "empty");
      });
    } finally {
      setIsBooking(false);
    }
  }

  const todayStr = new Date().toISOString().split("T")[0];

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

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Book an Appointment</h1>
        <p className="mt-1 text-sm text-slate-500">
          Select a date and an available consultation time slot to confirm your appointment.
        </p>
      </div>

      {/* Main Glass Booking Form */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md space-y-6"
      >
        {/* Step 1: Select Date */}
        <div>
          <label htmlFor="appointment-date" className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-clinic-600 text-[10px] font-bold text-white">1</span>
            Select Consultation Date
          </label>
          <Input
            id="appointment-date"
            type="date"
            min={todayStr}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            leftIcon={<CalendarIcon className="h-4 w-4" />}
          />
        </div>

        {/* Step 2: Time Slots */}
        {date && (
          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-clinic-600 text-[10px] font-bold text-white">2</span>
                Choose Time Slot
              </label>
              <span className="text-xs text-slate-400">Gray slots are already booked</span>
            </div>

            {slotsStatus === "loading" && <LoadingState label="Checking real-time doctor availability..." />}

            {slotsStatus === "empty" && (
              <EmptyState
                title="No slots available"
                description="The physician is not scheduled on this day. Please select another date."
              />
            )}

            {slotsStatus === "error" && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>Unable to load availability. Please select another date or retry.</span>
              </div>
            )}

            {slotsStatus === "success" && (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {slots.map((slotObj) => {
                  const isSelected = selectedSlot === slotObj.time;
                  return (
                    <button
                      key={slotObj.time}
                      type="button"
                      disabled={!slotObj.available}
                      onClick={() => slotObj.available && setSelectedSlot(slotObj.time)}
                      className={`relative flex flex-col items-center justify-center rounded-xl p-3 text-sm font-bold transition-all duration-150 ${
                        !slotObj.available
                          ? "border border-slate-200 bg-slate-100/70 text-slate-400 cursor-not-allowed opacity-60"
                          : isSelected
                          ? "border-2 border-clinic-600 bg-clinic-50 text-clinic-800 shadow-clinic"
                          : "border border-slate-200/90 bg-white text-slate-700 hover:border-clinic-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3 opacity-60" />
                        {slotObj.time}
                      </span>
                      {!slotObj.available && (
                        <span className="mt-0.5 text-[10px] font-normal text-slate-400">Booked</span>
                      )}
                      {isSelected && (
                        <span className="mt-0.5 text-[10px] font-semibold text-clinic-600">Selected</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Reason for Visit */}
        {selectedSlot && (
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <label htmlFor="reason" className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-clinic-600 text-[10px] font-bold text-white">3</span>
              Reason for Visit <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <Input
              id="reason"
              placeholder="e.g. Annual physical, persistent cough, follow-up on test results"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              leftIcon={<FileEdit className="h-4 w-4" />}
            />

            {/* Selection Summary Pill */}
            <div className="flex items-center justify-between rounded-2xl border border-clinic-200 bg-clinic-50/60 p-4">
              <div>
                <p className="text-xs font-medium text-clinic-700">Selected appointment slot:</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {date} at {selectedSlot}
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 text-clinic-600" />
            </div>
          </div>
        )}

        {bookingError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{bookingError}</span>
          </div>
        )}

        {/* Submit */}
        <div className="pt-2">
          <Button
            variant="primary"
            size="lg"
            className="w-full justify-center"
            disabled={!selectedSlot || isBooking}
            loading={isBooking}
            onClick={handleConfirm}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            {isBooking ? "Confirming slot..." : "Confirm & Book Appointment"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
