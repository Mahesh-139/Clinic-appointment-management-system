import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Filter, ArrowUpDown, Calendar as CalendarIcon } from "lucide-react";
import Input from "../../components/Input.jsx";
import DoctorCard from "../../components/DoctorCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import { searchDoctors } from "../../services/doctorService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

const SPECIALIZATIONS = [
  "General Practice",
  "Cardiology",
  "Dermatology",
  "Endocrinology",
  "Gastroenterology",
  "Neurology",
  "Oncology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Radiology",
  "Surgery",
  "Urology",
];

const DAYS = [
  { value: "", label: "Any day" },
  { value: "0", label: "Monday" },
  { value: "1", label: "Tuesday" },
  { value: "2", label: "Wednesday" },
  { value: "3", label: "Thursday" },
  { value: "4", label: "Friday" },
  { value: "5", label: "Saturday" },
  { value: "6", label: "Sunday" },
];

export default function FindDoctors() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [availableDay, setAvailableDay] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [status, setStatus] = useState("loading");
  const debounceRef = useRef(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      let isMounted = true;
      setStatus("loading");
      const params = {};
      if (query.trim()) params.q = query.trim();
      if (specialization.trim()) params.specialization = specialization.trim();
      if (sortBy) params.sort_by = sortBy;
      if (availableDay !== "") params.available_day = parseInt(availableDay, 10);

      searchDoctors(params)
        .then((data) => {
          if (!isMounted) return;
          setDoctors(data || []);
          setStatus((data || []).length ? "success" : "empty");
        })
        .catch(() => isMounted && setStatus("error"));
      return () => {
        isMounted = false;
      };
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, specialization, sortBy, availableDay]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Find a Doctor</h1>
          <span className="rounded-full bg-clinic-50 px-2.5 py-0.5 text-xs font-semibold text-clinic-700 border border-clinic-200">
            Certified Physicians
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Search qualified practitioners by medical specialization, sort by clinical experience, or filter by weekly availability.
        </p>
      </div>

      {/* Filter Glass Panel */}
      <div className="rounded-2xl border border-white/60 bg-white/80 p-5 shadow-glass-sm backdrop-blur-md">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="search-input" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Doctor Name
            </label>
            <Input
              id="search-input"
              placeholder="Search Dr. Name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div>
            <label htmlFor="spec-select" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Specialization
            </label>
            <div className="relative">
              <select
                id="spec-select"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="input-field cursor-pointer"
              >
                <option value="">All specializations</option>
                {SPECIALIZATIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                <Filter className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="sort-select" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Sort By
            </label>
            <div className="relative">
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input-field cursor-pointer"
              >
                <option value="">Default order</option>
                <option value="experience_desc">Experience: High to Low</option>
                <option value="experience_asc">Experience: Low to High</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                <ArrowUpDown className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="day-select" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Available Day
            </label>
            <div className="relative">
              <select
                id="day-select"
                value={availableDay}
                onChange={(e) => setAvailableDay(e.target.value)}
                className="input-field cursor-pointer"
              >
                {DAYS.map((d) => (
                  <option key={d.label} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                <CalendarIcon className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Doctor Cards List */}
      <div className="space-y-3">
        {status === "loading" && <LoadingState label="Loading doctors..." />}

        {status === "error" && (
          <ErrorState
            title="Failed to load doctors"
            description="We couldn't retrieve the doctor directory. Please try again."
            onRetry={() => setQuery((q) => q)}
          />
        )}

        {status === "empty" && (
          <EmptyState
            title="No doctors found"
            description="Try adjusting your search criteria, specialty, or schedule day."
          />
        )}

        {status === "success" && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="space-y-3"
          >
            {doctors.map((doctor) => (
              <motion.div key={doctor.id} variants={fadeInUp}>
                <DoctorCard
                  doctor={doctor}
                  onViewProfile={() => navigate(`/patient/doctors/${doctor.id}`)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
