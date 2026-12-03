import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Calendar as CalendarIcon,
  ArrowUpDown,
  Stethoscope,
} from "lucide-react";
import DoctorCard from "../../components/DoctorCard.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import ErrorState from "../../components/ErrorState.jsx";
import Input from "../../components/Input.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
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
    <div className="min-h-screen py-12 sm:py-16">
      <div className="section-container">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 px-4 py-1.5 text-xs font-semibold text-[#6BA3BE] backdrop-blur-md">
            <Stethoscope className="h-3.5 w-3.5 text-[#0C969C]" />
            Medical Directory
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Find the right doctor for your care
          </h1>
          <p className="mt-4 text-base text-[#B8CDD7] leading-relaxed">
            Browse registered physicians, search by clinical discipline or availability, and
            schedule your appointment online.
          </p>
        </div>

        {/* Frosted Glass Filter Panel */}
        <GlassPanel padding="p-6" className="mt-10">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              id="doctor-search"
              label="Doctor Name"
              placeholder="Search Dr. Name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />

            <Input
              id="doctor-specialization"
              label="Specialization"
              placeholder="Cardiology, Dermatology..."
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              leftIcon={<Filter className="h-4 w-4" />}
            />

            <div>
              <label
                htmlFor="doctor-sort"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
                Sort Experience
              </label>
              <div className="relative">
                <select
                  id="doctor-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field cursor-pointer pr-10"
                >
                  <option value="">Default order</option>
                  <option value="experience_desc">Experience: High to Low</option>
                  <option value="experience_asc">Experience: Low to High</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#6BA3BE]">
                  <ArrowUpDown className="h-4 w-4" />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="doctor-day"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
                Weekly Schedule
              </label>
              <div className="relative">
                <select
                  id="doctor-day"
                  value={availableDay}
                  onChange={(e) => setAvailableDay(e.target.value)}
                  className="input-field cursor-pointer pr-10"
                >
                  {DAYS.map((d) => (
                    <option key={d.label} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#6BA3BE]">
                  <CalendarIcon className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </GlassPanel>

        {/* Directory Results */}
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-[#97C3D6]">
              {status === "success"
                ? `${doctors.length} ${doctors.length === 1 ? "Doctor" : "Doctors"} Available`
                : "Directory"}
            </h2>
          </div>

          {status === "loading" && <LoadingState label="Searching doctors..." />}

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
