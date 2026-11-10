import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, CheckCheck, Clock, Check } from "lucide-react";
import Button from "../../components/Button.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../../services/notificationService.js";
import { fadeInUp, staggerFast } from "../../components/animations/variants.js";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let isMounted = true;
    getNotifications()
      .then((data) => {
        if (!isMounted) return;
        setNotifications(data || []);
        setStatus((data || []).length ? "success" : "empty");
      })
      .catch(() => isMounted && setStatus("empty"));
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleMarkRead(id) {
    await markNotificationRead(id);
    setNotifications((list) =>
      list.map((n) => (n.id === id ? { ...n, isRead: true, is_read: true } : n))
    );
  }

  async function handleMarkAllRead() {
    await markAllNotificationsRead();
    setNotifications((list) =>
      list.map((n) => ({ ...n, isRead: true, is_read: true }))
    );
  }

  const hasUnread = notifications.some((n) => !(n.is_read ?? n.isRead));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Doctor Notifications</h1>
            {hasUnread && (
              <span className="rounded-full bg-clinic-100 px-2.5 py-0.5 text-xs font-bold text-clinic-700">
                New Alerts
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Real-time updates regarding new patient bookings, cancellations, and clinic alerts.
          </p>
        </div>

        {hasUnread && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleMarkAllRead}
            leftIcon={<CheckCheck className="h-4 w-4" />}
          >
            Mark all as read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {status === "loading" && <LoadingState label="Loading notifications..." />}

        {status === "empty" && (
          <EmptyState
            title="You're all caught up"
            description="No notifications right now. New alerts about patient visits will appear here."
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
                  className={`rounded-2xl border p-5 transition-all duration-200 ${
                    isRead
                      ? "border-slate-200/80 bg-white/70 opacity-80 shadow-glass-sm"
                      : "border-clinic-300 bg-white shadow-glass border-l-4 border-l-clinic-600"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isRead ? "bg-slate-100 text-slate-400" : "bg-clinic-50 text-clinic-600"
                        }`}
                      >
                        <Bell className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2
                            className={`text-sm ${
                              isRead ? "font-semibold text-slate-700" : "font-bold text-slate-900"
                            }`}
                          >
                            {n.title}
                          </h2>
                          {!isRead && (
                            <span className="h-2 w-2 rounded-full bg-clinic-600 animate-pulse" />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed sm:text-sm">
                          {n.message}
                        </p>
                        <span className="mt-2 flex items-center gap-1 text-[11px] font-medium text-slate-400">
                          <Clock className="h-3 w-3" />
                          {formattedDate}
                        </span>
                      </div>
                    </div>

                    {!isRead && (
                      <button
                        onClick={() => handleMarkRead(n.id)}
                        className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-clinic-700 hover:bg-clinic-50 transition-colors shrink-0"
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
