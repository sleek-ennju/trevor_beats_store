import { apiClient } from "@/lib/api/api-client";

export type AdminNotificationPriority = "low" | "medium" | "high" | "urgent";

export type AdminNotification = {
  uuid: string;
  type: string;
  title: string;
  message: string;
  data: Record<string, unknown>;
  link: string;
  isRead: boolean;
  priority: AdminNotificationPriority;
  time: string;
  createdAt: string;
  readAt: string | null;
};

export type AdminNotificationsPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type RecentAdminNotificationsData = {
  success: boolean;
  data: AdminNotification[];
  pagination: AdminNotificationsPagination;
  unread_count: number;
};

export async function getRecentAdminNotifications(
  token: string,
  limit = 5
) {
  return apiClient<RecentAdminNotificationsData>(
    `/admin/notifications/recent?limit=${limit}`,
    {
      method: "GET",
      token,
    }
  );
}


// Notification Stat
export type AdminNotificationStat = {
  type: string;
  priority: AdminNotificationPriority;
  total: number;
  unread: string;
};

export type AdminNotificationStatsData = {
  success: boolean;
  stats: AdminNotificationStat[];
  total_unread: number;
};

export async function getAdminNotificationStats(token: string) {
  return apiClient<AdminNotificationStatsData>("/admin/notifications/stats", {
    method: "GET",
    token,
  });
}


// Notification Read
export type MarkAdminNotificationAsReadData = {
  success: boolean;
  message: string;
};

export async function markAdminNotificationAsRead(
  token: string,
  notificationUuid: string
) {
  return apiClient<MarkAdminNotificationAsReadData>(
    `/admin/notifications/${notificationUuid}/read`,
    {
      method: "PATCH",
      token,
    }
  );
}



// Mark All as Read
export type MarkAllAdminNotificationsAsReadData = {
  success: boolean;
  message: string;
};

export async function markAllAdminNotificationsAsRead(token: string) {
  return apiClient<MarkAllAdminNotificationsAsReadData>(
    "/admin/notifications/mark-all-read",
    {
      method: "PATCH",
      token,
    }
  );
}


// Get all Notifications
export type AdminNotificationsReadFilter = "0" | "1";

export type GetAdminNotificationsParams = {
  page?: number;
  limit?: number;
  type?: string;
  priority?: AdminNotificationPriority;
  is_read?: AdminNotificationsReadFilter;
};

export type GetAdminNotificationsData = {
  success: boolean;
  data: AdminNotification[];
  pagination: AdminNotificationsPagination;
  unread_count: number;
};

function buildNotificationQuery(params: GetAdminNotificationsParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.type) searchParams.set("type", params.type);
  if (params.priority) searchParams.set("priority", params.priority);
  if (params.is_read) searchParams.set("is_read", params.is_read);

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getAdminNotifications(
  token: string,
  params: GetAdminNotificationsParams = {}
) {
  return apiClient<GetAdminNotificationsData>(
    `/admin/notifications${buildNotificationQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}



// Clear read notifications
export type ClearReadNotificationsResponse = {
  success: boolean;
  message: string;
};

export async function clearReadAdminNotifications(token: string) {
  return apiClient<ClearReadNotificationsResponse>(
    "/admin/notifications/clear-read",
    {
      method: "DELETE",
      token,
    }
  );
}