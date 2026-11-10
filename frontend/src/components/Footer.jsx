import React from "react";
import { Link } from "react-router-dom";
import { Heart, Phone, Mail, Clock, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-gradient-to-b from-white to-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 group w-fit">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-clinic-600">
                <Heart className="h-4 w-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-lg font-bold">
                <span className="text-clinic-700">Clinic</span>
                <span className="text-slate-800">Care</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-slate-500 leading-relaxed">
              Book appointments, manage your care, and stay connected with your doctor —
              all in one place.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Navigation</h4>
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
                    className="text-slate-500 transition-colors hover:text-clinic-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Working Hours */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Hours</h4>
            <ul className="mt-4 space-y-2.5">
              <li className="flex items-start gap-2 text-sm text-slate-500">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-clinic-400" />
                <span>Mon – Sat: 9:00 AM – 7:00 PM</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-500">
                <Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-300" />
                <span>Sunday: Closed</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-slate-900">Contact</h4>
            <ul className="mt-4 space-y-2.5">
              <li className="flex items-start gap-2 text-sm text-slate-500">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-clinic-400" />
                <span>123 Wellness Avenue, Your City</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-500">
                <Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-clinic-400" />
                <span>+1 (555) 010-2030</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-slate-500">
                <Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-clinic-400" />
                <span>contact@cliniccare.example</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} ClinicCare. All rights reserved.
          </p>
          <p className="flex items-center gap-1 text-xs text-slate-400">
            Built with
            <Heart className="h-3 w-3 text-red-400" fill="currentColor" />
            as an academic project
          </p>
        </div>
      </div>
    </footer>
  );
}
