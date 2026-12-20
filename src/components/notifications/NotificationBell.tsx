"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell } from "lucide-react"

import { notificationMeta, notificationToneClass } from "@/components/notifications/notification-meta"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useNotifications } from "@/hooks/useNotifications"
import { useRole } from "@/hooks/useRole"
import { formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AppNotification, Role } from "@/types"

function notificationsHref(role: Role | null) {
  if (role === "seller") return "/dashboard/seller/notifications"
  if (role === "admin") return "/dashboard/admin/notifications"
  return "/dashboard/user/notifications"
}

function dashboardHref(role: Role | null) {
  if (role === "seller") return "/dashboard/seller"
  if (role === "admin") return "/dashboard/admin"
  return "/dashboard/user"
}

export function NotificationBell() {
  const router = useRouter()
  const { role } = useRole()
  const [open, setOpen] = React.useState(false)
  const {
    items,
    unread,
    isPending,
    isError,
    refetch,
    markRead,
    markAllRead,
  } = useNotifications({ limit: 10 })

  async function openNotification(item: AppNotification) {
    try {
      if (!item.isRead) await markRead.mutateAsync(item._id)
    } catch {
      // The mutation already shows an error toast.
    }
    setOpen(false)
    const link = item.link
    const href = link?.startsWith("/") && !link.startsWith("//") ? link : dashboardHref(role)
    router.push(href)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          />
        }
      >
        <Bell aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex min-w-4.5 items-center justify-center rounded-full bg-ignition px-1 font-mono text-[0.65rem] leading-4 font-bold text-ink">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-bone-300 px-4 py-3">
          <div>
            <PopoverTitle className="text-base font-black tracking-[-0.02em]">Notifications</PopoverTitle>
            <p className="mono-label text-graphite-muted">{unread} unread</p>
          </div>
          <Button
            variant="link"
            size="xs"
            disabled={unread === 0 || markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            {markAllRead.isPending ? <Spinner aria-hidden="true" /> : null}
            Mark all read
          </Button>
        </div>

        <div className="max-h-80 overflow-y-auto">
          {isPending ? (
            <ul className="flex flex-col gap-2 p-3">
              {[0, 1, 2].map((index) => <Skeleton key={index} className="h-16 rounded-lg" />)}
            </ul>
          ) : isError ? (
            <div className="p-6 text-center">
              <p className="text-sm font-semibold text-graphite">Could not load notifications</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => void refetch()}>
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="p-6 text-center">
              <p className="text-sm font-semibold text-graphite">You&apos;re all caught up</p>
              <p className="mt-1 text-xs text-graphite-muted">Order and listing updates will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-bone-200">
              {items.map((item) => {
                const meta = notificationMeta(item.type)
                const Icon = meta.icon
                return (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => void openNotification(item)}
                      className={cn(
                        "flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-bone-200/60",
                        !item.isRead && "bg-ignition-100/40"
                      )}
                    >
                      <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", notificationToneClass(meta.tone))}>
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-graphite">{item.title}</span>
                          {!item.isRead ? <span className="size-2 shrink-0 rounded-full bg-ignition" aria-label="Unread" /> : null}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-graphite-muted">{item.message}</span>
                        <span className="mt-1 block font-mono text-[0.65rem] text-graphite-muted">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <Link
          href={notificationsHref(role)}
          onClick={() => setOpen(false)}
          className="border-t border-bone-300 px-4 py-3 text-center text-xs font-semibold text-graphite underline decoration-ignition underline-offset-4"
        >
          View all notifications
        </Link>
      </PopoverContent>
    </Popover>
  )
}
