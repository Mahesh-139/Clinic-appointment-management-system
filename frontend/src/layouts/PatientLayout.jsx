import React from "react";
import {
  LayoutDashboard,
  Search,
  CalendarCheck,
  FileText,
  Pill,
  Bell,
  Bug,
  User,
} from "lucide-react";
import PortalShell from "../components/PortalShell.jsx";

const LINKS = [
  { to: "/patient/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/patient/find-doctors", label: "Find Doctors", icon: Search },
  { to: "/patient/appointments", label: "My Appointments", icon: CalendarCheck },
  { to: "/patient/medical-records", label: "Medical Records", icon: FileText },
  { to: "/patient/prescriptions", label: "Prescriptions", icon: Pill },
  { to: "/patient/notifications", label: "Notifications", icon: Bell },
  { to: "/patient/report-bugs", label: "Report Bugs", icon: Bug },
  { to: "/patient/profile", label: "Profile", icon: User },
];

export default function PatientLayout() {
  return (
    <PortalShell
      links={LINKS}
      portalLabel="Patient portal"
      roleLabel="Patient"
      RoleIcon={User}
      fallbackName="Patient"
    />
  );
}
