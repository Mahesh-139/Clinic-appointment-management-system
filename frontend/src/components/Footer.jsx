import React from "react";
import { Link } from "react-router-dom";
import { HeartPulse, Phone, Mail, Clock, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-[#6BA3BE]/20 bg-[#031716]/85 text-[#B8CDD7] backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="group flex w-fit items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] shadow-teal-glow">
                <HeartPulse className="h-4.5 w-4.5 text-white" strokeWidth={2.25} />
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                Clinic<span className="text-[#6BA3BE]">Care</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-[#89AAB9] leading-relaxed">
              Book appointments, manage your care, and stay connected with your doctor —
              all in one place.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-white">Navigation</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { to: "/about", label: "About Us" },
                { to: "/services", label: "Services" },
                { to: "/doctors", label: "Find Doctors" },
                { to: "/contact", label: "Contact" },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#89AAB9] transition-colors hover:text-[#6BA3BE]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h4 className="text-sm font-semibold text-white">Hours</h4>
            <ul className="mt-4 space-y-2.5">
              <li className="flex items-start gap-2.5 text-sm text-[#89AAB9]">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#0C969C]" />
                <span>Mon – Sat: 9:00 AM – 7:00 PM</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-[#89AAB9]">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#6BA3BE]/60" />
                <span>Sunday: Closed</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white">Contact</h4>
            <ul className="mt-4 space-y-2.5">
              <li className="flex items-start gap-2.5 text-sm text-[#89AAB9]">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#0C969C]" />
                <span>Melinpete,Hosakote,Bengaluru-562114</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-[#89AAB9]">
                <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#6BA3BE]" />
                <span>+91 9110229139</span>
              </li>
              <li className="flex items-start gap-2.5 text-sm text-[#89AAB9]">
                <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#0C969C]" />
                <span>contact@cliniccare.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#6BA3BE]/15 pt-6 sm:flex-row">
          <p className="text-xs text-[#6BA3BE]/70">
            © {new Date().getFullYear()} ClinicCare. All rights reserved.
          </p>
          <p className="text-xs text-[#6BA3BE]/70">Clinic Appointment Management System</p>
        </div>
      </div>
    </footer>
  );
}
