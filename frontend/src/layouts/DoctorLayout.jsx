import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  CalendarCheck,
  Clock,
  FileText,
  Pill,
  Bell,
  User,
  LogOut,
  Heart,
  Menu,
  X,
  ChevronRight,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import { pageTransition, sidebarSlide } from "../components/animations/variants.js";

const LINKS = [
  { to: "/doctor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/doctor/appointments", label: "Appointments", icon: CalendarCheck },
  { to: "/doctor/availability", label: "Availability", icon: Clock },
  { to: "/doctor/medical-records", label: "Medical Records", icon: FileText },
  { to: "/doctor/prescriptions", label: "Prescriptions", icon: Pill },
  { to: "/doctor/notifications", label: "Notifications", icon: Bell },
  { to: "/doctor/profile", label: "Profile", icon: User },
];

export default function DoctorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const doctorName = user?.full_name || user?.fullName || "Doctor";
  const initials = doctorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-100">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-clinic-600 shadow-clinic">
          <Heart className="h-4 w-4 text-white" strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-sm font-bold">
            <span className="text-clinic-700">Clinic</span>
            <span className="text-slate-800">Care</span>
          </p>
          <p className="text-xs text-slate-400">Doctor portal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 p-3 flex-1">
        {LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-clinic-600 text-white shadow-clinic"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-4 w-4 flex-shrink-0" strokeWidth={isActive ? 2.5 : 1.75} />
                  <span>{link.label}</span>
                  {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-60" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User info + Logout */}
      <div className="border-t border-slate-100 p-3">
        <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-clinic-100 text-xs font-bold text-clinic-700">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900">Dr. {doctorName}</p>
            <p className="flex items-center gap-1 text-xs text-slate-400">
              <Stethoscope className="h-3 w-3" />
              Doctor
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white shadow-glass-sm sm:flex">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm sm:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              variants={sidebarSlide}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white shadow-glass-lg sm:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-clinic-600">
              <Heart className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-sm font-bold">
              <span className="text-clinic-700">Clinic</span>
              <span className="text-slate-800">Care</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Page content */}
        <motion.main
          className="flex-1 px-4 py-6 sm:px-8 sm:py-8"
          variants={pageTransition}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </motion.main>
      </div>
    </div>
  );
}
