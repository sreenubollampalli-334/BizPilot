import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Bell,
  CheckCheck,
  CreditCard,
  FileText,
  PackageCheck,
  RefreshCw,
  Truck,
  X,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080";

const getTimeAgo = (date) => {
  if (!date) return "";

  const created = new Date(date).getTime();
  const now = Date.now();

  const seconds = Math.max(
    0,
    Math.floor((now - created) / 1000)
  );

  if (seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days}d ago`;
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const getNotificationIcon = (type) => {
  const value = String(type || "").toUpperCase();

  if (value.includes("PAYMENT")) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
        <CreditCard className="h-5 w-5 text-emerald-600" />
      </div>
    );
  }

  if (value.includes("INVOICE")) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
        <FileText className="h-5 w-5 text-indigo-600" />
      </div>
    );
  }

  if (value.includes("DELIVER")) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
        <Truck className="h-5 w-5 text-blue-600" />
      </div>
    );
  }

  if (value.includes("ORDER")) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50">
        <PackageCheck className="h-5 w-5 text-purple-600" />
      </div>
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100">
      <Bell className="h-5 w-5 text-slate-600" />
    </div>
  );
};

export default function CustomerNotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef(null);

  // =========================================================
  // LOAD NOTIFICATIONS
  // =========================================================

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        return;
      }

      const [notificationsResponse, countResponse] =
        await Promise.all([
          axios.get(
            `${API_URL}/api/customer/notifications`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              params: {
                _t: Date.now(),
              },
            }
          ),

          axios.get(
            `${API_URL}/api/customer/notifications/unread-count`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              params: {
                _t: Date.now(),
              },
            }
          ),
        ]);

      setNotifications(
        Array.isArray(
          notificationsResponse.data
        )
          ? notificationsResponse.data
          : []
      );

      setUnreadCount(
        Number(countResponse.data || 0)
      );
    } catch (error) {
      console.error(
        "Notification loading error:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Refresh periodically so successful payments,
    // invoices and orders appear without a page reload.
    const interval = setInterval(
      fetchNotifications,
      30000
    );

    return () => clearInterval(interval);
  }, []);

  // =========================================================
  // CLOSE WHEN CLICKING OUTSIDE
  // =========================================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target
        )
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // =========================================================
  // MARK ONE READ
  // =========================================================

  const markAsRead = async (notification) => {
    if (notification.read) {
      return;
    }

    try {
      const token =
        localStorage.getItem("token");

      await axios.patch(
        `${API_URL}/api/customer/notifications/${notification.id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                read: true,
              }
            : item
        )
      );

      setUnreadCount((count) =>
        Math.max(0, count - 1)
      );
    } catch (error) {
      console.error(
        "Mark notification read error:",
        error
      );
    }
  };

  // =========================================================
  // MARK ALL READ
  // =========================================================

  const markAllAsRead = async () => {
    try {
      const token =
        localStorage.getItem("token");

      await axios.patch(
        `${API_URL}/api/customer/notifications/read-all`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          read: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error(
        "Mark all notifications read error:",
        error
      );
    }
  };

  // =========================================================
  // NOTIFICATION CLICK
  // =========================================================

  const handleNotificationClick = async (
    notification
  ) => {
    await markAsRead(notification);

    const type = String(
      notification.referenceType || ""
    ).toUpperCase();

    const referenceId =
      notification.referenceId;

    if (!referenceId) {
      return;
    }

    if (type === "INVOICE") {
      window.location.href =
        `/customer/invoices/${referenceId}`;
    }

    if (type === "ORDER") {
      window.location.href =
        `/customer/orders/${referenceId}`;
    }
  };

  return (
    <div
      ref={dropdownRef}
      className="relative"
    >
      {/* ================================================= */}
      {/* BELL BUTTON */}
      {/* ================================================= */}

      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);

          if (!open) {
            fetchNotifications();
          }
        }}
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-black text-white ring-2 ring-white">
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>

      {/* ================================================= */}
      {/* DROPDOWN */}
      {/* ================================================= */}

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}

          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div>
              <h3 className="font-bold text-slate-950">
                Notifications
              </h3>

              <p className="mt-0.5 text-xs text-slate-500">
                {unreadCount > 0
                  ? `${unreadCount} unread`
                  : "You're all caught up"}
              </p>
            </div>

            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                >
                  <CheckCheck className="h-4 w-4" />
                  Read all
                </button>
              )}

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Body */}

          <div className="max-h-[440px] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center py-16">
                <RefreshCw className="h-5 w-5 animate-spin text-indigo-500" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                  <Bell className="h-6 w-6 text-slate-400" />
                </div>

                <h4 className="mt-4 font-bold text-slate-900">
                  No notifications
                </h4>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  New invoice, order and payment
                  updates will appear here.
                </p>
              </div>
            ) : (
              notifications
                .slice(0, 20)
                .map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() =>
                      handleNotificationClick(
                        notification
                      )
                    }
                    className={`flex w-full gap-3 border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 ${
                      !notification.read
                        ? "bg-indigo-50/40"
                        : "bg-white"
                    }`}
                  >
                    {getNotificationIcon(
                      notification.type
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={`text-sm ${
                            notification.read
                              ? "font-semibold text-slate-700"
                              : "font-bold text-slate-950"
                          }`}
                        >
                          {notification.title}
                        </p>

                        {!notification.read && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        )}
                      </div>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                        {notification.message}
                      </p>

                      <p className="mt-2 text-[11px] font-medium text-slate-400">
                        {getTimeAgo(
                          notification.createdAt
                        )}
                      </p>
                    </div>
                  </button>
                ))
            )}
          </div>

          {/* Footer */}

          {notifications.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  window.location.href =
                    "/customer/notifications";
                }}
                className="w-full rounded-lg py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}