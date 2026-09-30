"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CheckCheck,
  CircleAlert,
  Clock3,
  Inbox,
  Loader2,
  Search,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import {
  getAdminNotificationStats,
  getAdminNotifications,
  markAdminNotificationAsRead,
  markAllAdminNotificationsAsRead,
  clearReadAdminNotifications,
  type AdminNotification,
  type AdminNotificationPriority,
  type AdminNotificationStat,
  type AdminNotificationsReadFilter,
} from "@/lib/api/admin-notifications-api";

const priorityOptions: Array<{
  label: string;
  value: AdminNotificationPriority | "";
}> = [
  { label: "All Priorities", value: "" },
  { label: "Urgent", value: "urgent" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

const readOptions: Array<{
  label: string;
  value: AdminNotificationsReadFilter | "";
}> = [
  { label: "All Status", value: "" },
  { label: "Unread", value: "0" },
  { label: "Read", value: "1" },
];

function formatTypeLabel(type: string) {
  return type
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getSafeDestination(link: string | null | undefined) {
  if (!link || link === "null") return "/admin";

  const serviceMatch = link.match(/\/admin\/services\/([^/?#]+)/);

  if (serviceMatch?.[1]) {
    return `/admin/services?service=${serviceMatch[1]}`;
  }

  const orderMatch = link.match(/\/admin\/orders\/([^/?#]+)/);

  if (orderMatch?.[1]) {
    return `/admin/orders?order=${orderMatch[1]}`;
  }

  const promotionMatch = link.match(/\/admin\/promotions\/([^/?#]+)/);

  if (promotionMatch?.[1]) {
    return `/admin/promotions?promotion=${promotionMatch[1]}`;
  }

  return link;
}

export function AdminNotificationsPageContent() {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [stats, setStats] = useState<AdminNotificationStat[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [clearingRead, setClearingRead] = useState(false);

  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<AdminNotificationPriority | "">("");
  const [readStatus, setReadStatus] = useState<AdminNotificationsReadFilter | "">(
    ""
  );

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const uniqueTypes = useMemo(() => {
    const types = stats.map((item) => item.type);
    return Array.from(new Set(types));
  }, [stats]);

  const [type, setType] = useState("");

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return notifications;

    return notifications.filter((notification) =>
      [
        notification.title,
        notification.message,
        notification.type,
        notification.priority,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [notifications, search]);

  const loadNotifications = async () => {
    if (!token) return;

    try {
      setLoading(true);

      const [notificationsResponse, statsResponse] = await Promise.all([
        getAdminNotifications(token, {
          page,
          limit,
          type: type || undefined,
          priority: priority || undefined,
          is_read: readStatus || undefined,
        }),
        getAdminNotificationStats(token),
      ]);

      setNotifications(notificationsResponse.data.data);
      setTotalPages(notificationsResponse.data.pagination.total_pages);
      setUnreadCount(statsResponse.data.total_unread);
      setStats(statsResponse.data.stats);
    } catch (error) {
      console.error("Failed to load notifications:", error);
      showToast("Could not load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, page, type, priority, readStatus]);

  const handleMarkAsRead = async (notification: AdminNotification) => {
    if (!token) return;

    const destination = getSafeDestination(notification.link);

    try {
      if (!notification.isRead) {
        await markAdminNotificationAsRead(token, notification.uuid);

        setNotifications((prev) =>
          prev.map((item) =>
            item.uuid === notification.uuid
              ? {
                  ...item,
                  isRead: true,
                  readAt: item.readAt ?? new Date().toISOString(),
                }
              : item
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      window.location.href = destination;
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      window.location.href = destination;
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!token || unreadCount === 0) return;

    try {
      setMarkingAll(true);

      await markAllAdminNotificationsAsRead(token);

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
          readAt: notification.readAt ?? new Date().toISOString(),
        }))
      );

      setUnreadCount(0);
      showToast("All notifications marked as read");
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
      showToast("Could not mark all notifications as read");
    } finally {
      setMarkingAll(false);
    }
  };

  const handleFilterChange = (callback: () => void) => {
    setPage(1);
    callback();
  };

  const handleClearRead = async () => {
    if (!token) return;

    try {
        setClearingRead(true);

        const response = await clearReadAdminNotifications(token);

        setNotifications((prev) =>
        prev.filter((notification) => !notification.isRead)
        );

        showToast(
        response.data.message || "Read notifications cleared"
        );

        await loadNotifications();
    } catch (error) {
        console.error("Failed to clear read notifications:", error);

        showToast("Could not clear read notifications");
    } finally {
        setClearingRead(false);
    }
    };

  return (
    <div className="space-y-6 pb-10">
        <section className="rounded-4xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-6 backdrop-blur-xl">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                <div className="max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                    Notification Center
                </p>

                <h1 className="mt-3 font-heading text-3xl font-semibold text-slate-950 dark:text-white md:text-4xl">
                    Admin Notifications
                </h1>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-white/55">
                    Monitor platform events, order alerts, payment issues, user activity,
                    and important system updates.
                </p>
                </div>

                <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto xl:shrink-0">
                    <button
                        type="button"
                        onClick={handleClearRead}
                        disabled={clearingRead}
                        className="inline-flex min-h-12 flex-1 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-5 py-3 text-sm font-semibold text-slate-600 dark:text-white/65 transition-colors hover:text-red-600 dark:text-red-300 disabled:pointer-events-none disabled:opacity-50 xl:flex-none"
                    >
                        {clearingRead ? "Clearing..." : "Clear read"}
                    </button>

                    <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0 || markingAll}
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-50 xl:flex-none"
                    >
                        {markingAll ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                        <CheckCheck className="h-4 w-4" />
                        )}
                        {markingAll ? "Marking..." : "Mark all as read"}
                    </button>
                </div>
            </div>
        </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500 dark:text-white/45">Unread Notifications</p>
              <h2 className="mt-2 font-heading text-3xl font-semibold text-slate-950 dark:text-white">
                {unreadCount}
              </h2>
            </div>

            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
              <Bell className="h-5 w-5" />
            </div>
          </div>
        </article>

        <article className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500 dark:text-white/45">Notification Types</p>
              <h2 className="mt-2 font-heading text-3xl font-semibold text-slate-950 dark:text-white">
                {stats.length}
              </h2>
            </div>

            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow-500/10 text-amber-700 dark:text-yellow-300 ring-1 ring-yellow-500/15">
              <Inbox className="h-5 w-5" />
            </div>
          </div>
        </article>

        <article className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 p-5 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500 dark:text-white/45">Urgent Alerts</p>
              <h2 className="mt-2 font-heading text-3xl font-semibold text-slate-950 dark:text-white">
                {
                  stats.filter(
                    (item) => item.priority === "urgent" && Number(item.unread) > 0
                  ).length
                }
              </h2>
            </div>

            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-300 ring-1 ring-red-500/15">
              <CircleAlert className="h-5 w-5" />
            </div>
          </div>
        </article>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.4fr]">
        <aside className="h-fit rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 p-5 backdrop-blur-xl">
          <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
            Notification Stats
          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
            Summary grouped by type and priority.
          </p>

          <div className="mt-5 space-y-3">
            {stats.map((item) => (
              <div
                key={`${item.type}-${item.priority}`}
                className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">
                    {formatTypeLabel(item.type)}
                  </p>

                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.08em]",
                      item.priority === "urgent" && "bg-red-500/15 text-red-600 dark:text-red-300",
                      item.priority === "high" &&
                        "bg-yellow-500/15 text-amber-700 dark:text-yellow-300",
                      item.priority === "medium" &&
                        "bg-blue-500/15 text-blue-700 dark:text-blue-300",
                      item.priority === "low" && "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-white/45"
                    )}
                  >
                    {item.priority}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-white/45">
                  <span>Total: {item.total}</span>
                  <span>Unread: {item.unread}</span>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 backdrop-blur-xl">
          <div className="space-y-4 border-b border-slate-200/90 dark:border-white/10 px-5 py-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                  All Notifications
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                  Page {page} of {totalPages}
                </p>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search loaded notifications..."
                  className="h-11 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 pl-11 pr-4 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15 sm:w-80"
                />
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <select
                value={type}
                onChange={(event) =>
                  handleFilterChange(() => setType(event.target.value))
                }
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
              >
                <option value="">All Types</option>
                {uniqueTypes.map((item) => (
                  <option key={item} value={item}>
                    {formatTypeLabel(item)}
                  </option>
                ))}
              </select>

              <select
                value={priority}
                onChange={(event) =>
                  handleFilterChange(() =>
                    setPriority(event.target.value as AdminNotificationPriority | "")
                  )
                }
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
              >
                {priorityOptions.map((option) => (
                  <option key={option.label} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={readStatus}
                onChange={(event) =>
                  handleFilterChange(() =>
                    setReadStatus(event.target.value as AdminNotificationsReadFilter | "")
                  )
                }
                className="h-11 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
              >
                {readOptions.map((option) => (
                  <option key={option.label} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="min-h-112 p-3">
            {loading ? (
              <div className="flex min-h-96 flex-col items-center justify-center text-center">
                <Loader2 className="mb-4 h-7 w-7 animate-spin text-primary" />
                <p className="text-sm text-slate-500 dark:text-white/45">Loading notifications...</p>
              </div>
            ) : filteredNotifications.length > 0 ? (
              <div className="space-y-3">
                {filteredNotifications.map((notification) => (
                  <button
                    key={notification.uuid}
                    type="button"
                    onClick={() => handleMarkAsRead(notification)}
                    className={cn(
                      "w-full rounded-2xl border p-4 text-left transition-colors",
                      notification.isRead
                        ? "border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 hover:bg-white/90 dark:hover:bg-white/4"
                        : "border-primary/20 bg-primary/10 hover:bg-primary/15"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {!notification.isRead && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                          )}

                          <h3 className="line-clamp-1 text-sm font-semibold text-slate-950 dark:text-white">
                            {notification.title}
                          </h3>
                        </div>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500 dark:text-white/50">
                          {notification.message}
                        </p>
                      </div>

                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.08em]",
                          notification.priority === "urgent" &&
                            "bg-red-500/15 text-red-600 dark:text-red-300",
                          notification.priority === "high" &&
                            "bg-yellow-500/15 text-amber-700 dark:text-yellow-300",
                          notification.priority === "medium" &&
                            "bg-blue-500/15 text-blue-700 dark:text-blue-300",
                          notification.priority === "low" &&
                            "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-white/45"
                        )}
                      >
                        {notification.priority}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 text-xs text-slate-400 dark:text-white/35">
                      <span>{formatTypeLabel(notification.type)}</span>

                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-3.5 w-3.5" />
                        {notification.time}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex min-h-96 flex-col items-center justify-center text-center">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4.5 text-slate-500 dark:text-white/45">
                  <Inbox className="h-6 w-6" />
                </div>

                <h3 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                  No notifications found
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-white/45">
                  Try changing the filters or check again later for new platform
                  activity.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/90 dark:border-white/10 px-5 py-4 text-sm text-slate-500 dark:text-white/45">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-4 py-2 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
            >
              Previous
            </button>

            <span>
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-4 py-2 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </section>
      </section>
    </div>
  );
}
