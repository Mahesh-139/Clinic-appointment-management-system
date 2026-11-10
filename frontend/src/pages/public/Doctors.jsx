import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Filter, Calendar as CalendarIcon, ArrowUpDown, Stethoscope } from "lucide-react";
import DoctorCard from "../../components/DoctorCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Input from "../../components/Input.jsx";
import { searchDoctors } from "../../services/doctorService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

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

export default function Doctors() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [query, setQuery] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [availableDay, setAvailableDay] = useState("");
  const [status, setStatus] = useState("loading");

  const fetchDoctors = useCallback(async () => {
    setStatus("loading");
    try {
      const params = {};
      if (query.trim()) params.q = query.trim();
      if (specialization.trim()) params.specialization = specialization.trim();
      if (sortBy) params.sort_by = sortBy;
      if (availableDay !== "") params.available_day = parseInt(availableDay, 10);

      const data = await searchDoctors(params);
      setDoctors(data || []);
      setStatus((data || []).length ? "success" : "empty");
    } catch {
      setStatus("error");
    }
  }, [query, specialization, sortBy, availableDay]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDoctors();
    }, 250);

    return () => clearTimeout(timer);
  }, [fetchDoctors]);

  return (
    <div className="min-h-screen bg-slate-50 py-12 sm:py-16">
      <div className="section-container">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-clinic-200 bg-clinic-50 px-3.5 py-1 text-xs font-semibold text-clinic-700">
            <Stethoscope className="h-3.5 w-3.5" />
            Medical Directory
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Find the right doctor for your care
          </h1>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Browse certified physicians, search by clinical discipline or availability, and schedule your appointment online.
          </p>
        </div>

        {/* Filter Glass Panel */}
        <div className="mt-10 rounded-3xl border border-white/60 bg-white/80 p-6 shadow-glass backdrop-blur-md">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="doctor-search" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Doctor Name
              </label>
              <Input
                id="doctor-search"
                placeholder="Search Dr. Name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div>
              <label htmlFor="doctor-specialization" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Specialization
              </label>
              <Input
                id="doctor-specialization"
                placeholder="Cardiology, Dermatology..."
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                leftIcon={<Filter className="h-4 w-4" />}
              />
            </div>
            <div>
              <label htmlFor="doctor-sort" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Sort Experience
              </label>
              <div className="relative">
                <select
                  id="doctor-sort"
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
              <label htmlFor="doctor-day" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Weekly Schedule
              </label>
              <div className="relative">
                <select
                  id="doctor-day"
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

        {/* Directory Results */}
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-slate-700">
              {status === "success" ? `${doctors.length} Doctors Available` : "Directory"}
            </h2>
          </div>

          {status === "loading" && <LoadingState label="Searching verified doctors..." />}

          {status === "error" && (
            <ErrorState
              title="Failed to load doctors"
              description="We couldn't retrieve the doctor directory from the server. Please check your connection."
              onRetry={fetchDoctors}
            />
          )}

          {status === "empty" && (
            <EmptyState
              title="No doctors matched your criteria"
              description={
                query || specialization || availableDay !== ""
                  ? "Try loosening your search terms or clearing day filters to see more medical practitioners."
                  : "No registered doctor profiles are currently available in the clinic."
              }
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
                    onViewProfile={() => navigate(`/doctors/${doctor.id}`)}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
