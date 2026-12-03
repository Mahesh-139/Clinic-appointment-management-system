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
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import GlassCalendar from "../../components/GlassCalendar.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import { getAvailableSlots, bookAppointment } from "../../services/appointmentService.js";
import { getLocalTodayIso } from "../../utils/constants.js";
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
        err.response?.data?.detail ||
          "That slot is no longer available. Please choose a different time."
      );
      setSlotsStatus("loading");
      getAvailableSlots(doctorId, date)
        .then((data) => {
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
        .catch(() => setSlotsStatus("error"));
    } finally {
      setIsBooking(false);
    }
  }

  const todayStr = getLocalTodayIso();

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/65 px-3.5 py-2 text-sm font-semibold text-[#E4F0F5] backdrop-blur-md transition-colors hover:border-[#0C969C] hover:bg-[#0A7075]/40 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <PageHeader
        title="Book an Appointment"
        subtitle="Select a date from the calendar and choose an available consultation time slot."
      />

      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-8" tone="strong">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Step 1: Modern Glass Calendar */}
            <div className="space-y-3 lg:col-span-5">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-xs font-bold text-white shadow-teal-glow">
                  1
                </span>
                Select Consultation Date
              </div>

              <GlassCalendar
                value={date}
                minDate={todayStr}
                onChange={(d) => setDate(d)}
                legend={
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#89AAB9]">
                    <span className="flex items-center gap-1.5">
                      <CalendarIcon className="h-3.5 w-3.5 text-[#0C969C]" />
                      {date ? `Selected: ${date}` : "Pick an upcoming date"}
                    </span>
                    <span>Past dates disabled</span>
                  </div>
                }
              />
            </div>

            {/* Step 2 & 3: Time Slots + Reason */}
            <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-xs font-bold text-white shadow-teal-glow">
                      2
                    </span>
                    Choose Time Slot
                  </div>
                  {date && (
                    <span className="text-xs text-[#89AAB9]">
                      Dimmed slots are already booked
                    </span>
                  )}
                </div>

                {!date && (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#6BA3BE]/25 bg-[#031716]/40 px-6 py-12 text-center">
                    <Clock className="h-7 w-7 text-[#6BA3BE]" />
                    <p className="text-sm font-semibold text-white">No date selected yet</p>
                    <p className="text-xs text-[#89AAB9]">
                      Choose a date on the calendar to inspect open consultation times.
                    </p>
                  </div>
                )}

                {date && slotsStatus === "loading" && (
                  <LoadingState label="Checking real-time doctor availability..." />
                )}

                {date && slotsStatus === "empty" && (
                  <EmptyState
                    title="No slots available"
                    description="The physician is not scheduled on this day. Please select another date."
                  />
                )}

                {date && slotsStatus === "error" && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-xs font-medium text-rose-100">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                    <span>Unable to load availability. Please select another date or retry.</span>
                  </div>
                )}

                {date && slotsStatus === "success" && (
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
                              ? "cursor-not-allowed border border-[#6BA3BE]/15 bg-[#031716]/40 text-[#548196]/60 opacity-60"
                              : isSelected
                              ? "border border-[#6BA3BE]/60 bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                              : "border border-[#6BA3BE]/25 bg-[#031716]/55 text-[#E4F0F5] hover:border-[#0C969C] hover:bg-[#0A7075]/35"
                          }`}
                        >
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 opacity-80" />
                            {slotObj.time}
                          </span>
                          {!slotObj.available && (
                            <span className="mt-0.5 text-[10px] font-medium text-[#548196]">
                              Booked
                            </span>
                          )}
                          {isSelected && (
                            <span className="mt-0.5 text-[10px] font-semibold text-[#E4F0F5]">
                              Selected
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Step 3: Reason for Visit */}
                {selectedSlot && (
                  <div className="space-y-4 border-t border-[#6BA3BE]/20 pt-5">
                    <label
                      htmlFor="reason"
                      className="flex items-center gap-2 text-sm font-bold text-white"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-xs font-bold text-white shadow-teal-glow">
                        3
                      </span>
                      Reason for Visit{" "}
                      <span className="text-xs font-normal text-[#89AAB9]">(optional)</span>
                    </label>
                    <Input
                      id="reason"
                      placeholder="e.g. Annual physical, persistent cough, follow-up on test results"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      leftIcon={<FileEdit className="h-4 w-4" />}
                    />

                    <div className="flex items-center justify-between rounded-2xl border border-[#0C969C]/40 bg-[#0A7075]/25 p-4">
                      <div>
                        <p className="text-xs font-semibold text-[#97C3D6]">
                          Selected appointment slot:
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-white">
                          {date} at {selectedSlot}
                        </p>
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-[#0C969C]" />
                    </div>
                  </div>
                )}

                {bookingError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3.5 text-xs font-medium text-rose-100">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
                    <span>{bookingError}</span>
                  </div>
                )}
              </div>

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
            </div>
          </div>
        </GlassPanel>
      </motion.div>
    </div>
  );
}
