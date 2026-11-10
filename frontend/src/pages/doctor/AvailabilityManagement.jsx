import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Calendar,
  Coffee,
  CalendarX,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import Button from "../../components/Button.jsx";
import Input from "../../components/Input.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import { getAvailability, setAvailability } from "../../services/doctorService.js";
import { fadeInUp } from "../../components/animations/variants.js";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_INDEX_MAP = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
const INDEX_DAY_MAP = { 0: "Mon", 1: "Tue", 2: "Wed", 3: "Thu", 4: "Fri", 5: "Sat", 6: "Sun" };

export default function AvailabilityManagement() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState("");
  const [saveError, setSaveError] = useState("");

  const [workingDays, setWorkingDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [breakStart, setBreakStart] = useState("13:00");
  const [breakEnd, setBreakEnd] = useState("14:00");
  const [slotDuration, setSlotDuration] = useState(30);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [newUnavailableDate, setNewUnavailableDate] = useState("");

  useEffect(() => {
    let isMounted = true;
    getAvailability()
      .then((data) => {
        if (!isMounted) return;
        if (data?.working_days && data.working_days.length > 0) {
          const days = data.working_days.map((w) => INDEX_DAY_MAP[w.day_of_week]).filter(Boolean);
          setWorkingDays(days);

          const first = data.working_days[0];
          if (first.start_time) setStartTime(first.start_time.slice(0, 5));
          if (first.end_time) setEndTime(first.end_time.slice(0, 5));
          if (first.break_start) setBreakStart(first.break_start.slice(0, 5));
          if (first.break_end) setBreakEnd(first.break_end.slice(0, 5));
          if (first.slot_duration_minutes) setSlotDuration(first.slot_duration_minutes);
        }
        if (data?.unavailable_dates) {
          setUnavailableDates(data.unavailable_dates);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function toggleDay(day) {
    setWorkingDays((days) =>
      days.includes(day) ? days.filter((d) => d !== day) : [...days, day]
    );
  }

  function addUnavailableDate() {
    if (!newUnavailableDate) return;
    setUnavailableDates((dates) => [...new Set([...dates, newUnavailableDate])]);
    setNewUnavailableDate("");
  }

  function removeUnavailableDate(date) {
    setUnavailableDates((dates) => dates.filter((d) => d !== date));
  }

  async function handleSave() {
    setIsSaving(true);
    setSaveSuccess("");
    setSaveError("");

    try {
      const formatTime = (t) => {
        if (!t) return null;
        return t.length === 5 ? `${t}:00` : t;
      };

      const working_days = workingDays.map((day) => ({
        day_of_week: DAY_INDEX_MAP[day],
        start_time: formatTime(startTime),
        end_time: formatTime(endTime),
        break_start: formatTime(breakStart),
        break_end: formatTime(breakEnd),
        slot_duration_minutes: parseInt(slotDuration, 10) || 30,
      }));

      await setAvailability({
        working_days,
        unavailable_dates: unavailableDates,
      });

      setSaveSuccess("Availability schedule updated successfully.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setSaveError(detail || "Failed to update availability. Please check the values.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading physician availability..." />;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Availability Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Configure active clinic days, daily shifts, rest breaks, and blocked personal leave dates.
        </p>
      </div>

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 sm:text-sm"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{saveSuccess}</span>
        </motion.div>
      )}

      {saveError && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 sm:text-sm"
        >
          <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
          <span>{saveError}</span>
        </motion.div>
      )}

      {/* Main Form */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-8 shadow-glass backdrop-blur-md space-y-7"
      >
        {/* Working Days */}
        <div>
          <label className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800">
            <Calendar className="h-4 w-4 text-clinic-600" />
            Working Days of Week
          </label>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((day) => {
              const isSelected = workingDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-150 sm:text-sm ${
                    isSelected
                      ? "border border-clinic-600 bg-clinic-600 text-white shadow-clinic"
                      : "border border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Operating Hours */}
        <div className="border-t border-slate-100 pt-5">
          <label className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800">
            <Clock className="h-4 w-4 text-clinic-600" />
            Daily Working Hours
          </label>
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="startTime"
              label="Shift Start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
            <Input
              id="endTime"
              label="Shift End"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        {/* Break Hours */}
        <div className="border-t border-slate-100 pt-5">
          <label className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800">
            <Coffee className="h-4 w-4 text-clinic-600" />
            Rest / Lunch Break
          </label>
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="breakStart"
              label="Break Begins"
              type="time"
              value={breakStart}
              onChange={(e) => setBreakStart(e.target.value)}
            />
            <Input
              id="breakEnd"
              label="Break Ends"
              type="time"
              value={breakEnd}
              onChange={(e) => setBreakEnd(e.target.value)}
            />
          </div>
        </div>

        {/* Consultation Duration */}
        <div className="border-t border-slate-100 pt-5">
          <Input
            id="slotDuration"
            label="Default Appointment Duration (Minutes)"
            type="number"
            min="10"
            max="240"
            value={slotDuration}
            onChange={(e) => setSlotDuration(e.target.value)}
            hint="Defines the standard time interval for each generated booking slot."
          />
        </div>

        {/* Blocked / Unavailable Dates */}
        <div className="border-t border-slate-100 pt-5">
          <label className="mb-2.5 flex items-center gap-2 text-sm font-bold text-slate-800">
            <CalendarX className="h-4 w-4 text-clinic-600" />
            Blocked Leave &amp; Holidays
          </label>
          <div className="flex gap-2">
            <Input
              id="newUnavailableDate"
              type="date"
              value={newUnavailableDate}
              onChange={(e) => setNewUnavailableDate(e.target.value)}
            />
            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={addUnavailableDate}
            >
              Add Date
            </Button>
          </div>

          {unavailableDates.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {unavailableDates.map((date) => (
                <span
                  key={date}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                >
                  <span>{date}</span>
                  <button
                    type="button"
                    onClick={() => removeUnavailableDate(date)}
                    className="text-slate-400 hover:text-red-600"
                    title="Remove date"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Save */}
        <div className="pt-2">
          <Button
            variant="primary"
            size="lg"
            className="w-full justify-center"
            onClick={handleSave}
            disabled={isSaving}
            loading={isSaving}
            leftIcon={<Save className="h-4 w-4" />}
          >
            {isSaving ? "Saving changes..." : "Save Availability Schedule"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
