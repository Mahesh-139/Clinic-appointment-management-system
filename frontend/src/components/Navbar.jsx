import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, HeartPulse, LayoutDashboard, LogOut, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import Button from "./Button.jsx";

const PUBLIC_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/doctors", label: "Doctors" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { isAuthenticated, role, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const dashboardPath =
    role === "admin"
      ? "/admin/dashboard"
      : role === "doctor"
      ? "/doctor/dashboard"
      : "/patient/dashboard";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#6BA3BE]/20 bg-[#031716]/85 shadow-glass backdrop-blur-xl"
          : "border-b border-[#6BA3BE]/15 bg-[#031716]/55 backdrop-blur-lg"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand Logo */}
        <Link to="/" className="group flex items-center gap-2.5" aria-label="ClinicCare home">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] shadow-teal-glow transition-transform duration-200 group-hover:scale-105">
            <HeartPulse className="h-4.5 w-4.5 text-white" strokeWidth={2.25} />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Clinic<span className="text-[#6BA3BE]">Care</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 rounded-full border border-[#6BA3BE]/20 bg-[#032F30]/55 p-1 backdrop-blur-md md:flex">
          {!isAuthenticated &&
            PUBLIC_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow font-semibold"
                      : "text-[#B8CDD7] hover:bg-white/[0.08] hover:text-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

          {isAuthenticated && (
            <NavLink
              to={dashboardPath}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow font-semibold"
                    : "text-[#B8CDD7] hover:bg-white/[0.08] hover:text-white"
                }`
              }
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
          )}
        </div>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Button
              variant="glass"
              size="sm"
              onClick={handleLogout}
              leftIcon={<LogOut className="h-4 w-4" />}
            >
              Log out
            </Button>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[#D7E5EC] transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                Log in
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Book appointment
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/60 text-white transition-colors hover:bg-[#0A7075]/40 md:hidden"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-[#6BA3BE]/20 bg-[#031716]/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1.5 p-4">
              {!isAuthenticated &&
                PUBLIC_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-gradient-to-r from-[#0A7075] to-[#0C969C] text-white font-semibold"
                          : "text-[#B8CDD7] hover:bg-white/[0.08] hover:text-white"
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}

              {isAuthenticated ? (
                <>
                  <Link
                    to={dashboardPath}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#0C969C]" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setMenuOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-rose-300 hover:bg-rose-500/15"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </>
              ) : (
                <div className="mt-2 flex flex-col gap-2 border-t border-[#6BA3BE]/15 pt-3">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl border border-[#6BA3BE]/30 bg-[#274D60]/40 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#0A7075]/35"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl bg-gradient-to-r from-[#0A7075] to-[#0C969C] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-teal-glow"
                  >
                    Book appointment
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
