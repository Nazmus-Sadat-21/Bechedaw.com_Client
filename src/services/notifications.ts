import type { ApiResponse, AppNotification } from "@/types"

import { api, result } from "@/services/http"

export interface NotificationListData {
  items: AppNotification[]
  unread: number
}

export const notificationService = {
  list: (page = 1, limit = 20) =>
    result<NotificationListData>(
      api.get<ApiResponse<NotificationListData>>("/notifications", { params: { page, limit } })
    ),

  markRead: (id: string) =>
    result<AppNotification>(
      api.patch<ApiResponse<AppNotification>>(`/notifications/${id}/read`)
    ),

  markAllRead: () =>
    result<{ updated: number }>(
      api.patch<ApiResponse<{ updated: number }>>("/notifications/read-all")
    ),
}
