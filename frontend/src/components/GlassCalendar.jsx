import React, { useMemo, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getLocalTodayIso } from "../utils/constants.js";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function pad2(n) {
  return String(n).padStart(2, "0");
}

function toIsoDate(year, monthIndex, day) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

function parseIsoDate(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { year: y, monthIndex: m - 1, day: d };
}

/**
 * Modern dark-teal frosted glass calendar for appointment booking, rescheduling,
 * availability management, and dashboard date visualization.
 */
export default function GlassCalendar({
  value = "",
  onChange,
  minDate = "",
  maxDate = "",
  highlightedDates = [],
  disabledDates = [],
  compact = false,
  allowYearSelect = false,
  yearRange,
  legend,
  className = "",
}) {
  const todayIso = useMemo(() => getLocalTodayIso(), []);

  const initialRef = useMemo(() => {
    const parsedVal = parseIsoDate(value);
    if (parsedVal) return parsedVal;
    const parsedMin = parseIsoDate(minDate);
    if (parsedMin && minDate > todayIso) return parsedMin;
    return parseIsoDate(todayIso);
  }, [value, minDate, todayIso]);

  const [viewYear, setViewYear] = useState(initialRef.year);
  const [viewMonth, setViewMonth] = useState(initialRef.monthIndex);

  useEffect(() => {
    const parsed = parseIsoDate(value);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.monthIndex);
    }
  }, [value]);

  const highlightSet = useMemo(() => new Set(highlightedDates || []), [highlightedDates]);
  const disabledSet = useMemo(() => new Set(disabledDates || []), [disabledDates]);

  const currentYear = new Date().getFullYear();
  const minYear = yearRange ? yearRange[0] : currentYear - 100;
  const maxYear = yearRange ? yearRange[1] : currentYear + 5;

  const yearOptions = useMemo(() => {
    const arr = [];
    for (let y = maxYear; y >= minYear; y -= 1) arr.push(y);
    return arr;
  }, [minYear, maxYear]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push({ type: "empty", key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = toIsoDate(viewYear, viewMonth, day);
      const isBeforeMin = Boolean(minDate && iso < minDate);
      const isAfterMax = Boolean(maxDate && iso > maxDate);
      const isExplicitDisabled = disabledSet.has(iso);
      cells.push({
        type: "day",
        key: iso,
        day,
        iso,
        disabled: isBeforeMin || isAfterMax || isExplicitDisabled,
        isToday: iso === todayIso,
        isSelected: iso === value,
        isHighlighted: highlightSet.has(iso),
      });
    }
    return cells;
  }, [viewYear, viewMonth, minDate, maxDate, disabledSet, todayIso, value, highlightSet]);

  function handlePrevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  return (
    <div
      className={`rounded-2xl border border-[#6BA3BE]/25 bg-[#031716]/55 ${
        compact ? "p-3.5" : "p-4 sm:p-5"
      } backdrop-blur-xl shadow-glass-sm ${className}`}
    >
      {/* Header: Month & Year Navigation */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#6BA3BE]/20 bg-[#274D60]/35 text-[#B8CDD7] transition-colors hover:border-[#0C969C]/60 hover:bg-[#0A7075]/40 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {allowYearSelect ? (
            <>
              <select
                aria-label="Select month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="rounded-lg border border-[#6BA3BE]/25 bg-[#032F30]/90 px-2 py-1 text-xs font-semibold text-white focus:border-[#0C969C] focus:outline-none"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                aria-label="Select year"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="rounded-lg border border-[#6BA3BE]/25 bg-[#032F30]/90 px-2 py-1 text-xs font-semibold text-white focus:border-[#0C969C] focus:outline-none"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <span className="font-display text-sm font-bold tracking-tight text-white">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#6BA3BE]/20 bg-[#274D60]/35 text-[#B8CDD7] transition-colors hover:border-[#0C969C]/60 hover:bg-[#0A7075]/40 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Weekday Labels */}
      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_HEADERS.map((wd) => (
          <span
            key={wd}
            className="py-1 text-[11px] font-semibold uppercase tracking-wider text-[#6BA3BE]"
          >
            {wd}
          </span>
        ))}
      </div>

      {/* Day Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell) => {
          if (cell.type === "empty") {
            return <span key={cell.key} className="h-9" />;
          }

          const baseBtn =
            "relative flex h-9 w-full flex-col items-center justify-center rounded-xl text-xs font-semibold transition-all duration-150";

          let stateClass =
            "text-[#E4F0F5] hover:bg-[#0A7075]/35 hover:text-white border border-transparent hover:border-[#0C969C]/40";

          if (cell.disabled) {
            stateClass =
              "text-[#548196]/45 cursor-not-allowed border border-transparent";
          } else if (cell.isSelected) {
            stateClass =
              "bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow border border-[#6BA3BE]/45";
          } else if (cell.isHighlighted) {
            stateClass =
              "border border-[#6BA3BE]/40 bg-[#274D60]/55 text-white hover:bg-[#0A7075]/45";
          } else if (cell.isToday) {
            stateClass =
              "border border-[#0C969C]/65 bg-[#032F30]/80 text-[#6BA3BE] hover:bg-[#0A7075]/35 hover:text-white";
          }

          return (
            <button
              key={cell.key}
              type="button"
              disabled={cell.disabled || !onChange}
              onClick={() => !cell.disabled && onChange && onChange(cell.iso)}
              aria-label={cell.iso}
              aria-pressed={cell.isSelected}
              className={`${baseBtn} ${stateClass} ${!onChange ? "cursor-default" : ""}`}
            >
              <span>{cell.day}</span>
              {cell.isHighlighted && (
                <span
                  className={`mt-0.5 h-1 w-1 rounded-full ${
                    cell.isSelected ? "bg-white" : "bg-[#0C969C]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Optional Legend */}
      {legend && <div className="mt-3 border-t border-[#6BA3BE]/15 pt-2.5">{legend}</div>}
    </div>
  );
}
