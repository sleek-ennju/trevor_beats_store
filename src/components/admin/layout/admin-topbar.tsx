"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Menu, } from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { AdminMobileSidebar } from "@/components/admin/layout/admin-mobile-sidebar";
import Image from "@/components/ui/smart-image";
import { getAdminDashboardPhoto } from "@/lib/api/admin-dashboard-api";
import {
  getRecentAdminNotifications,
  getAdminNotificationStats,
  markAdminNotificationAsRead,
  markAllAdminNotificationsAsRead,
  type AdminNotification,
} from "@/lib/api/admin-notifications-api";
import { Link } from "@/i18n/navigation";
import { ThemeToggleCompact } from "@/components/ui/theme-toggle-compact";

function getSafeAdminNotificationDestination(link: string | null | undefined) {
  if (!link || link === "null") return "/admin";

  if (link.includes("?")) return link;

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

export function AdminTopbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);

  const [markingAllAsRead, setMarkingAllAsRead] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const admin = useAdminAuthStore((state) => state.admin);
  const token = useAdminAuthStore((state) => state.token);

  const setAdminPhoto = useAdminAuthStore((state) => state.setAdminPhoto);

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        setLoadingNotifications(true);

        const [recentResponse, statsResponse] = await Promise.all([
          getRecentAdminNotifications(token, 5),
          getAdminNotificationStats(token),
        ]);

        if (!isMounted) return;

        setNotifications(recentResponse.data.data);

        setUnreadCount(statsResponse.data.total_unread);
      } catch (error) {
        console.error("Failed to load admin notifications:", error);
      } finally {
        if (!isMounted) return;

        setLoadingNotifications(false);
      }
    };

    fetchNotifications();

    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!dropdownRef.current) return;

      if (!dropdownRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  useEffect(() => {
    if (!token) return;

    let isMounted = true;

    const fetchAdminPhoto = async () => {
      try {
        setPhotoLoading(true);

        const response = await getAdminDashboardPhoto(token);

        if (!isMounted) return;

        setAdminPhoto(response.data.photo ?? null);
      } catch (error) {
        console.error("Failed to load admin photo:", error);
      } finally {
        if (!isMounted) return;

        setPhotoLoading(false);
      }
    };

    fetchAdminPhoto();

    return () => {
      isMounted = false;
    };
  }, [token, setAdminPhoto]);

  const handleNotificationClick = async ( notification: AdminNotification ) => {
    if (!token) return;

    const destination = getSafeAdminNotificationDestination(notification.link);

    try {
      if (!notification.isRead) {
        await markAdminNotificationAsRead(
          token,
          notification.uuid
        );

        setNotifications((prev) =>
          prev.map((item) =>
            item.uuid === notification.uuid
              ? {
                  ...item,
                  isRead: true,
                  readAt: new Date().toISOString(),
                }
              : item
          )
        );

        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      window.location.href = destination;
    } catch (error) {
      console.error(
        "Failed to mark notification as read:",
        error
      );

      window.location.href = destination;
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!token || unreadCount === 0) return;

    try {
      setMarkingAllAsRead(true);

      await markAllAdminNotificationsAsRead(token);

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
          readAt: notification.readAt ?? new Date().toISOString(),
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    } finally {
      setMarkingAllAsRead(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 px-4 py-4 backdrop-blur-2xl dark:border-white/10 dark:bg-[#050706]/75 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-primary">
              Dashboard
            </p>

            <h1 className="mt-1 font-heading text-xl font-semibold text-slate-950 dark:text-white">
              Welcome back{admin?.name ? `, ${admin.name}` : ""}
            </h1>
          </div>
          

          <div className="flex items-center gap-3">
            <ThemeToggleCompact className="h-11 w-11 rounded-2xl bg-white shadow-sm dark:bg-white/4 dark:shadow-none" />
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen((prev) => !prev)}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-700 dark:text-white/70 transition-colors hover:text-primary"
                aria-label="Open notifications"
              >
                <Bell className="h-5 w-5" />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.65rem] font-bold text-white shadow-[0_0_16px_rgba(34,197,94,0.55)]">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-[min(92vw,24rem)] overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#07100b]/95 shadow-2xl backdrop-blur-2xl">
                  <div className="flex items-start justify-between gap-4 border-b border-slate-200/90 dark:border-white/10 px-5 py-4">
                    <div>
                      <h2 className="font-heading text-base font-semibold text-slate-950 dark:text-white">
                        Notifications
                      </h2>

                      <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                        {unreadCount} unread notification
                        {unreadCount === 1 ? "" : "s"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href="/admin/notifications"
                        onClick={() => setNotificationsOpen(false)}
                        className="rounded-lg border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-white/55 transition-colors hover:border-primary/25 hover:text-primary"
                      >
                        View all
                      </Link>

                      <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0 || markingAllAsRead}
                        className="rounded-lg border border-primary/15 bg-primary/10 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 disabled:pointer-events-none disabled:border-slate-200/90 dark:disabled:border-white/10 disabled:bg-slate-100/70 dark:disabled:bg-white/3 disabled:text-slate-400 dark:disabled:text-white/30"
                      >
                        {markingAllAsRead ? "Marking..." : "Mark all read"}
                      </button>
                    </div>
                  </div>

                  <div className="max-h-96 overflow-y-auto p-2">
                    {loadingNotifications ? (
                      <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-white/45">
                        Loading notifications...
                      </div>
                    ) : notifications.length > 0 ? (
                      <div className="space-y-2">
                        {notifications.map((notification) => (
                          <button
                            key={notification.uuid}
                            type="button"
                            onClick={() => handleNotificationClick(notification)}
                            className={cn(
                              "block w-full rounded-2xl border px-4 py-3 text-left transition-colors",
                              notification.isRead
                                ? "border-slate-200/70 dark:border-white/5 bg-slate-50/70 dark:bg-white/2.5 hover:bg-slate-100 dark:hover:bg-white/4.5"
                                : "border-primary/15 bg-primary/10 hover:bg-primary/15"
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="line-clamp-1 text-sm font-semibold text-slate-950 dark:text-white">
                                {notification.title}
                              </h3>

                              {!notification.isRead && (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />
                              )}
                            </div>

                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-white/50">
                              {notification.message}
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-3">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.08em]",
                                  notification.priority === "urgent" && "bg-red-500/15 text-red-600 dark:text-red-300",
                                  notification.priority === "high" && "bg-yellow-500/15 text-amber-700 dark:text-yellow-300",
                                  notification.priority === "medium" && "bg-blue-500/15 text-blue-700 dark:text-blue-300",
                                  notification.priority === "low" && "bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-white/45"
                                )}
                              >
                                {notification.priority}
                              </span>

                              <span className="text-xs text-slate-400 dark:text-white/35">{notification.time}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-white/45">
                        No notifications yet.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="hidden items-center gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-3 py-2 sm:flex">
              <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-primary text-sm font-bold text-white">
                {admin?.photo ? (
                  <Image
                    src={admin.photo}
                    alt={admin?.name ?? "Admin"}
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                ) : (
                  <span>{admin?.name?.charAt(0).toUpperCase() ?? "A"}</span>
                )}

                {photoLoading && (
                  <span className="absolute inset-0 bg-slate-100/80 dark:bg-black/25" />
                )}
              </div>

              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-950 dark:text-white">
                  {admin?.name ?? "Admin"}
                </p>
                <p className="text-xs text-slate-500 dark:text-white/40">
                  {admin?.roles ?? "Administrator"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-700 dark:text-white/70 transition-colors hover:text-primary lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AdminMobileSidebar
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
}
