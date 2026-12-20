"use client"

import * as React from "react"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { useRole } from "@/hooks/useRole"
import { apiError } from "@/lib/api"
import { notificationService } from "@/services/notifications"

const seenByUser = new Map<string, Set<string>>()
const initializedUsers = new Set<string>()

interface UseNotificationsOptions {
  page?: number
  limit?: number
  toastNew?: boolean
}

/** Shared feed: polling, unread count, read mutations and one global "new event" toast. */
export function useNotifications({
  page = 1,
  limit = 10,
  toastNew = true,
}: UseNotificationsOptions = {}) {
  const queryClient = useQueryClient()
  const { session } = useRole()
  const userId = session?.user.id ?? "anonymous"

  const feed = useQuery({
    queryKey: ["notifications", { page, limit }],
    queryFn: () => notificationService.list(page, limit),
    refetchInterval: 30_000,
    placeholderData: keepPreviousData,
  })

  function refresh() {
    void queryClient.invalidateQueries({ queryKey: ["notifications"] })
  }

  const markRead = useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: refresh,
    onError: (error) => toast.error(apiError(error)),
  })

  const markAllRead = useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      toast.success("All notifications marked as read")
      refresh()
    },
    onError: (error) => toast.error(apiError(error)),
  })

  React.useEffect(() => {
    const items = feed.data?.data.items
    if (!items) return

    const seen = seenByUser.get(userId) ?? new Set<string>()
    seenByUser.set(userId, seen)
    const unread = items.filter((item) => !item.isRead)
    const fresh = unread.filter((item) => !seen.has(item._id))

    if (!initializedUsers.has(userId)) {
      unread.forEach((item) => seen.add(item._id))
      initializedUsers.add(userId)
      return
    }
    if (fresh.length === 0) return

    fresh.forEach((item) => seen.add(item._id))
    if (!toastNew) return

    fresh.slice(0, 3).forEach((item) => {
      toast(item.title, { description: item.message })
    })
    // UC-28: order status changes arrive as notifications, so refresh order views.
    void queryClient.invalidateQueries({ queryKey: ["orders"] })
  }, [feed.data, queryClient, toastNew, userId])

  return {
    ...feed,
    items: feed.data?.data.items ?? [],
    unread: feed.data?.data.unread ?? 0,
    meta: feed.data?.meta,
    markRead,
    markAllRead,
  }
}
