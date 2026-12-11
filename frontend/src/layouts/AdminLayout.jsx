import React from "react";
import {
  LayoutDashboard,
  UserCheck,
  MessageSquare,
  Bug,
  History,
  ShieldCheck,
} from "lucide-react";
import PortalShell from "../components/PortalShell.jsx";

const LINKS = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/doctor-approvals", label: "Doctor Approvals", icon: UserCheck },
  { to: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
  { to: "/admin/bugs", label: "Reported Bugs", icon: Bug },
  { to: "/admin/activity-logs", label: "Activity Logs", icon: History },
  { to: "/admin/profile", label: "Admin Profile", icon: ShieldCheck },
];

export default function AdminLayout() {
  return (
    <PortalShell
      links={LINKS}
      portalLabel="Admin portal"
      roleLabel="Administrator"
      RoleIcon={ShieldCheck}
      fallbackName="Administrator"
    />
  );
}
