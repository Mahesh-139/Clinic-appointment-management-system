import React from "react";
import NotificationsView from "../../components/NotificationsView.jsx";

export default function Notifications() {
  return (
    <NotificationsView
      title="Notifications"
      subtitle="Real-time updates regarding appointment confirmations, schedule changes, and doctor notes."
      emptyDescription="No notifications right now. New updates about your visits will appear here."
    />
  );
}
