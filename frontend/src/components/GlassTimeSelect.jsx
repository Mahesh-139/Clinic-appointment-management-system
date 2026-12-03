import React from "react";
import { Clock } from "lucide-react";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

/**
 * Modern dark-glass 24-hour HH:MM time selector replacing raw browser time popups.
 */
export default function GlassTimeSelect({ id, label, value = "09:00", onChange }) {
  const [rawHour = "09", rawMin = "00"] = String(value || "09:00").split(":");
  const minuteOptions = MINUTES.includes(rawMin) ? MINUTES : [...MINUTES, rawMin].sort();

  function handleHourChange(e) {
    onChange(`${e.target.value}:${rawMin}`);
  }

  function handleMinuteChange(e) {
    onChange(`${rawHour}:${e.target.value}`);
  }

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={`${id}-hour`}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
        >
          {label}
        </label>
      )}
      <div className="flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#031716]/60 px-3 py-2 backdrop-blur-md">
        <Clock className="h-4 w-4 shrink-0 text-[#6BA3BE]" />
        <select
          id={`${id}-hour`}
          aria-label={`${label || "Time"} hour`}
          value={rawHour}
          onChange={handleHourChange}
          className="w-full cursor-pointer rounded-lg bg-[#032F30]/90 px-2 py-1 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#0C969C]"
        >
          {HOURS.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
        <span className="text-sm font-bold text-[#6BA3BE]">:</span>
        <select
          id={`${id}-minute`}
          aria-label={`${label || "Time"} minute`}
          value={rawMin}
          onChange={handleMinuteChange}
          className="w-full cursor-pointer rounded-lg bg-[#032F30]/90 px-2 py-1 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-[#0C969C]"
        >
          {minuteOptions.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
