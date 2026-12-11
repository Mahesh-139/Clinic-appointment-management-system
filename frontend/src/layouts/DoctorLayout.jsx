import React from "react";
import {
  LayoutDashboard,
  CalendarCheck,
  Clock,
  FileText,
  Pill,
  Bell,
  Bug,
  User,
  Stethoscope,
} from "lucide-react";
import PortalShell from "../components/PortalShell.jsx";

const LINKS = [
  { to: "/doctor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/doctor/appointments", label: "Appointments", icon: CalendarCheck },
  { to: "/doctor/availability", label: "Availability", icon: Clock },
  { to: "/doctor/medical-records", label: "Medical Records", icon: FileText },
  { to: "/doctor/prescriptions", label: "Prescriptions", icon: Pill },
  { to: "/doctor/notifications", label: "Notifications", icon: Bell },
  { to: "/doctor/report-bugs", label: "Report Bugs", icon: Bug },
  { to: "/doctor/profile", label: "Profile", icon: User },
];

export default function DoctorLayout() {
  return (
    <PortalShell
      links={LINKS}
      portalLabel="Doctor portal"
      roleLabel="Doctor"
      RoleIcon={Stethoscope}
      namePrefix="Dr."
      fallbackName="Doctor"
    />
  );
}
