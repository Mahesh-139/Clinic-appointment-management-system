import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, CheckCheck, Clock, Check, AlertCircle } from "lucide-react";
import Button from "./Button.jsx";
import PageHeader from "./PageHeader.jsx";
import LoadingState from "./LoadingState.jsx";
import EmptyState from "./EmptyState.jsx";
import ErrorState from "./ErrorState.jsx";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/notificationService.js";
import { fadeInUp, staggerFast } from "./animations/variants.js";

/**
 * Shared dark-teal glass notifications list used by Patient & Doctor portals.
 */
export default function NotificationsView({ title, subtitle, emptyDescription }) {
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState("loading");
  const [actionError, setActionError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    setStatus("loading");
    getNotifications()
      .then((data) => {
        if (!isMounted) return;
        setNotifications(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => isMounted && setStatus("error"));
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  async function handleMarkRead(id) {
    setActionError("");
    try {
      await markNotificationRead(id);
      setNotifications((list) =>
        list.map((n) => (n.id === id ? { ...n, isRead: true, is_read: true } : n))
      );
    } catch {
      setActionError("Unable to mark notification as read. Please try again.");
    }
  }

  async function handleMarkAllRead() {
    setActionError("");
    try {
      await markAllNotificationsRead();
      setNotifications((list) =>
        list.map((n) => ({ ...n, isRead: true, is_read: true }))
      );
    } catch {
      setActionError("Unable to mark all notifications as read. Please try again.");
    }
  }

  const hasUnread = notifications.some((n) => !(n.is_read ?? n.isRead));

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        badge={
          hasUnread ? (
            <span className="rounded-full border border-[#0C969C]/45 bg-[#0A7075]/40 px-3 py-0.5 text-xs font-bold text-[#E4F0F5]">
              New Alerts
            </span>
          ) : null
        }
        subtitle={subtitle}
        action={
          hasUnread ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleMarkAllRead}
              leftIcon={<CheckCheck className="h-4 w-4" />}
            >
              Mark all as read
            </Button>
          ) : null
        }
      />

      {actionError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 p-3 text-xs font-medium text-rose-100">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="space-y-3">
        {status === "loading" && <LoadingState label="Loading notifications..." />}

        {status === "error" && (
          <ErrorState
            title="Failed to load notifications"
            description="We couldn't fetch your clinic notifications right now."
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        )}

        {status === "empty" && (
          <EmptyState
            title="You're all caught up"
            description={emptyDescription}
            icon={Bell}
          />
        )}

        {status === "success" && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerFast}
            className="space-y-3"
          >
            {notifications.map((n) => {
              const isRead = n.is_read ?? n.isRead;
              const dateStr = n.created_at || n.createdAt;
              const formattedDate = dateStr
                ? new Date(dateStr).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "—";

              return (
                <motion.div
                  key={n.id}
                  variants={fadeInUp}
                  className={`rounded-2xl border p-5 backdrop-blur-xl transition-all duration-200 ${
                    isRead
                      ? "border-[#6BA3BE]/20 bg-[#032F30]/45 opacity-80 shadow-glass-sm"
                      : "border-[#0C969C]/40 border-l-4 border-l-[#0C969C] bg-[#032F30]/75 shadow-glass"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isRead
                            ? "bg-[#274D60]/40 text-[#89AAB9]"
                            : "bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-sm"
                        }`}
                      >
                        <Bell className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2
                            className={`text-sm ${
                              isRead ? "font-semibold text-[#D7E5EC]" : "font-bold text-white"
                            }`}
                          >
                            {n.title}
                          </h2>
                          {!isRead && (
                            <span className="h-2 w-2 rounded-full bg-[#0C969C]" />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#B8CDD7] leading-relaxed sm:text-sm">
                          {n.message}
                        </p>
                        <span className="mt-2 flex items-center gap-1 text-[11px] font-medium text-[#89AAB9]">
                          <Clock className="h-3 w-3" />
                          {formattedDate}
                        </span>
                      </div>
                    </div>

                    {!isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(n.id)}
                        className="flex shrink-0 items-center gap-1 rounded-xl border border-[#6BA3BE]/30 bg-[#274D60]/40 px-3 py-1.5 text-xs font-semibold text-[#E4F0F5] transition-colors hover:border-[#0C969C] hover:bg-[#0A7075]/45"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
