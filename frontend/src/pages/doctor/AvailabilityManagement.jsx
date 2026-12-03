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
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import GlassCalendar from "../../components/GlassCalendar.jsx";
import GlassTimeSelect from "../../components/GlassTimeSelect.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import { getAvailability, setAvailability } from "../../services/doctorService.js";
import { getLocalTodayIso } from "../../utils/constants.js";
import { fadeInUp } from "../../components/animations/variants.js";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_INDEX_MAP = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
const INDEX_DAY_MAP = { 0: "Mon", 1: "Tue", 2: "Wed", 3: "Thu", 4: "Fri", 5: "Sat", 6: "Sun" };

export default function AvailabilityManagement() {
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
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

  const loadAvailability = () => {
    setIsLoading(true);
    setFetchError(false);
    return getAvailability()
      .then((data) => {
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
      .catch(() => setFetchError(true))
      .finally(() => setIsLoading(false));
  };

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
      .catch(() => isMounted && setFetchError(true))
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

  function addUnavailableDate(dateToAdd = newUnavailableDate) {
    if (!dateToAdd) return;
    setUnavailableDates((dates) => [...new Set([...dates, dateToAdd])].sort());
    setNewUnavailableDate("");
  }

  function removeUnavailableDate(date) {
    setUnavailableDates((dates) => dates.filter((d) => d !== date));
  }

  function handleCalendarToggle(dateIso) {
    if (unavailableDates.includes(dateIso)) {
      removeUnavailableDate(dateIso);
    } else {
      setNewUnavailableDate(dateIso);
    }
  }

  async function handleSave() {
    setSaveSuccess("");
    setSaveError("");

    if (workingDays.length > 0) {
      if (startTime >= endTime) {
        setSaveError("Shift start time must be earlier than shift end time.");
        return;
      }
      if (breakStart && breakEnd) {
        if (breakStart >= breakEnd) {
          setSaveError("Break start time must be earlier than break end time.");
          return;
        }
        if (breakStart < startTime || breakEnd > endTime) {
          setSaveError("Break window must fall within your daily working hours.");
          return;
        }
      }
    }

    setIsSaving(true);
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
      const message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail) && detail[0]?.msg
          ? detail[0].msg
          : "Failed to update availability. Please check the values.";
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading physician availability..." />;

  if (fetchError) {
    return (
      <div className="max-w-3xl space-y-6">
        <PageHeader title="Availability Management" />
        <ErrorState
          title="Unable to load availability"
          description="We could not retrieve your clinic schedule from the server."
          onRetry={loadAvailability}
        />
      </div>
    );
  }

  const todayStr = getLocalTodayIso();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Availability Management"
        subtitle="Configure active clinic days, daily shifts, rest breaks, and blocked personal leave dates."
      />

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-4 text-xs font-semibold text-emerald-100 shadow-glass-sm sm:text-sm"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
          <span>{saveSuccess}</span>
        </motion.div>
      )}

      {saveError && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-4 text-xs font-semibold text-rose-100 shadow-glass-sm sm:text-sm"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-300" />
          <span>{saveError}</span>
        </motion.div>
      )}

      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-8" tone="strong" className="space-y-7">
          {/* Working Days */}
          <div>
            <label className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Calendar className="h-4 w-4 text-[#0C969C]" />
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
                        ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow"
                        : "border border-[#6BA3BE]/25 bg-[#031716]/50 text-[#B8CDD7] hover:border-[#0C969C]/60 hover:text-white"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Operating Hours with Modern GlassTimeSelect */}
          <div className="border-t border-[#6BA3BE]/20 pt-5">
            <label className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Clock className="h-4 w-4 text-[#0C969C]" />
              Daily Working Hours
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <GlassTimeSelect
                id="startTime"
                label="Shift Start"
                value={startTime}
                onChange={setStartTime}
              />
              <GlassTimeSelect
                id="endTime"
                label="Shift End"
                value={endTime}
                onChange={setEndTime}
              />
            </div>
          </div>

          {/* Break Hours with Modern GlassTimeSelect */}
          <div className="border-t border-[#6BA3BE]/20 pt-5">
            <label className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Coffee className="h-4 w-4 text-[#6BA3BE]" />
              Rest / Lunch Break
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <GlassTimeSelect
                id="breakStart"
                label="Break Begins"
                value={breakStart}
                onChange={setBreakStart}
              />
              <GlassTimeSelect
                id="breakEnd"
                label="Break Ends"
                value={breakEnd}
                onChange={setBreakEnd}
              />
            </div>
          </div>

          {/* Consultation Duration */}
          <div className="border-t border-[#6BA3BE]/20 pt-5">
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

          {/* Modern Calendar for Blocked Dates */}
          <div className="border-t border-[#6BA3BE]/20 pt-5">
            <label className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <CalendarX className="h-4 w-4 text-[#6BA3BE]" />
              Blocked Leave &amp; Holidays
            </label>

            <div className="grid gap-5 md:grid-cols-12">
              <div className="md:col-span-7">
                <GlassCalendar
                  compact
                  value={newUnavailableDate}
                  minDate={todayStr}
                  highlightedDates={unavailableDates}
                  onChange={handleCalendarToggle}
                  legend={
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#89AAB9]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#0C969C]" />
                        Blocked date
                      </span>
                      <span>Click date, then Add Date</span>
                    </div>
                  }
                />
              </div>

              <div className="flex flex-col justify-between space-y-4 md:col-span-5">
                <div className="space-y-3 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/45 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]">
                    Selected Date
                  </p>
                  <p className="text-sm font-bold text-white">
                    {newUnavailableDate || "Pick a date from the calendar"}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    disabled={!newUnavailableDate}
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() => addUnavailableDate()}
                  >
                    Add Blocked Date
                  </Button>
                </div>

                {unavailableDates.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#89AAB9]">
                      Blocked Dates ({unavailableDates.length})
                    </p>
                    <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto pr-1">
                      {unavailableDates.map((date) => (
                        <span
                          key={date}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#274D60]/45 px-3 py-1.5 text-xs font-semibold text-[#E4F0F5]"
                        >
                          <span>{date}</span>
                          <button
                            type="button"
                            onClick={() => removeUnavailableDate(date)}
                            className="text-[#89AAB9] transition-colors hover:text-rose-300"
                            title="Remove date"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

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
        </GlassPanel>
      </motion.div>
    </div>
  );
}
