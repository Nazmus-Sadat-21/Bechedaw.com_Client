import type { ApiResponse, AppNotification, PageMeta } from "@/types"

import { api, result } from "@/services/http"

export interface NotificationListData {
  items: AppNotification[]
  unread: number
}

type NotificationEnvelope = Omit<ApiResponse<NotificationListData | AppNotification[]>, "meta"> & {
  meta?: PageMeta & { unread?: number }
}

function normalize(payload: NotificationEnvelope): ApiResponse<NotificationListData> {
  const body = payload.data
  const items = Array.isArray(body) ? body : (body?.items ?? [])
  const unread = payload.meta?.unread
    ?? (Array.isArray(body) ? body.filter((item) => !item.isRead).length : (body?.unread ?? 0))

  return {
    success: payload.success,
    message: payload.message,
    data: { items, unread },
    meta: payload.meta,
  }
}

export const notificationService = {
  async list(page = 1, limit = 20) {
    const { data } = await api.get<NotificationEnvelope>("/notifications", {
      params: { page, limit },
    })
    return normalize(data)
  },

  markRead: (id: string) =>
    result<AppNotification>(
      api.patch<ApiResponse<AppNotification>>(`/notifications/${id}/read`)
    ),

  markAllRead: () =>
    result<{ updated: number }>(
      api.patch<ApiResponse<{ updated: number }>>("/notifications/read-all")
    ),
}
