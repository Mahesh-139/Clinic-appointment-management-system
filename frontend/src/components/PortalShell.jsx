import React, { useState } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { HeartPulse, LogOut, Menu, X, ChevronRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import AtmosphereBackground from "./AtmosphereBackground.jsx";
import { pageTransition, sidebarSlide } from "./animations/variants.js";

/**
 * Shared Dark Teal Glassmorphism Portal Shell for Patient and Doctor portals,
 * inspired by Image 1's frosted glass sidebar + top account bar.
 */
export default function PortalShell({
  links,
  portalLabel,
  roleLabel,
  RoleIcon,
  namePrefix = "",
  fallbackName = "User",
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const rawName = user?.full_name || user?.fullName || fallbackName;
  const displayName =
    namePrefix && !rawName.startsWith(namePrefix) ? `${namePrefix} ${rawName}` : rawName;

  const initials = rawName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-[#6BA3BE]/20 px-5 py-5">
        <Link
          to="/"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] shadow-teal-glow"
          aria-label="ClinicCare home"
        >
          <HeartPulse className="h-4.5 w-4.5 text-white" strokeWidth={2.25} />
        </Link>
        <div className="min-w-0">
          <p className="font-display text-sm font-bold tracking-tight text-white">
            Clinic<span className="text-[#6BA3BE]">Care</span>
          </p>
          <p className="text-xs font-medium text-[#89AAB9]">{portalLabel}</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3.5" aria-label={portalLabel}>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : "nav-link-inactive"}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-4 w-4 flex-shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
                  <span className="truncate">{link.label}</span>
                  {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-80" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Account Footer */}
      <div className="border-t border-[#6BA3BE]/20 p-3.5">
        <div className="mb-2.5 flex items-center gap-3 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/55 px-3 py-2.5">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-xs font-bold text-white shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{displayName}</p>
            <p className="flex items-center gap-1 text-[11px] font-medium text-[#6BA3BE]">
              {RoleIcon && <RoleIcon className="h-3 w-3 text-[#0C969C]" />}
              {roleLabel}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#B8CDD7] transition-colors hover:bg-rose-500/15 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen">
      <AtmosphereBackground />

      {/* Desktop Frosted Teal Glass Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 flex-shrink-0 flex-col border-r border-[#6BA3BE]/20 bg-[#032F30]/65 shadow-glass backdrop-blur-xl sm:flex">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-[#031716]/75 backdrop-blur-sm sm:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              variants={sidebarSlide}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#6BA3BE]/25 bg-[#032F30]/95 shadow-glass-lg backdrop-blur-xl sm:hidden"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="absolute right-3 top-4 flex h-8 w-8 items-center justify-center rounded-xl text-[#B8CDD7] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Portal Utility Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#6BA3BE]/20 bg-[#031716]/70 px-4 py-3 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-2.5 sm:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C]">
              <HeartPulse className="h-4 w-4 text-white" strokeWidth={2.25} />
            </div>
            <div>
              <span className="font-display text-sm font-bold text-white">
                Clinic<span className="text-[#6BA3BE]">Care</span>
              </span>
              <p className="text-[10px] font-medium leading-none text-[#89AAB9]">{portalLabel}</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-xs font-medium text-[#89AAB9] sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#0C969C]" />
            <span>{portalLabel}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2.5 rounded-full border border-[#6BA3BE]/25 bg-[#032F30]/65 py-1 pl-1.5 pr-3.5 sm:flex">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-[10px] font-bold text-white">
                {initials}
              </div>
              <span className="max-w-[160px] truncate text-xs font-semibold text-[#E4F0F5]">
                {displayName}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/65 text-white hover:bg-[#0A7075]/40 sm:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Page Outlet */}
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
