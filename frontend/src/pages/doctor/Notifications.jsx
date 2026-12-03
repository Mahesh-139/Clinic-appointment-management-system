import React from "react";
import NotificationsView from "../../components/NotificationsView.jsx";

export default function Notifications() {
  return (
    <NotificationsView
      title="Doctor Notifications"
      subtitle="Real-time updates regarding new patient bookings, cancellations, and clinic alerts."
      emptyDescription="No notifications right now. New alerts about patient visits will appear here."
    />
  );
}
