"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import { notificationMeta, notificationToneClass } from "@/components/notifications/notification-meta"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useNotifications } from "@/hooks/useNotifications"
import { useRole } from "@/hooks/useRole"
import { formatRelativeTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AppNotification } from "@/types"

function dashboardHref(role: string | null) {
  if (role === "seller") return "/dashboard/seller"
  if (role === "admin") return "/dashboard/admin"
  return "/dashboard/user"
}

export function NotificationsList({ page }: { page: number }) {
  const pathname = usePathname()
  const router = useRouter()
  const { role } = useRole()
  const {
    items,
    unread,
    meta,
    isPending,
    isError,
    refetch,
    markRead,
    markAllRead,
  } = useNotifications({ page, limit: 10, toastNew: false })

  const totalPages = Math.max(meta?.totalPages ?? 1, 1)
  const pageStart = Math.max(1, Math.min(page - 2, totalPages - 4))
  const pageNumbers = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => pageStart + index)
  const hrefFor = (target: number) => `${pathname}?page=${target}`

  async function openNotification(item: AppNotification) {
    try {
      if (!item.isRead) await markRead.mutateAsync(item._id)
    } catch {
      toast.error("Notification could not be marked as read")
    }
    const link = item.link
    const href = link?.startsWith("/") && !link.startsWith("//") ? link : dashboardHref(role)
    router.push(href)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-bone-300 bg-bone-50 p-4">
        <div>
          <p className="mono-label text-graphite-muted">Inbox</p>
          <p className="mt-1 text-sm text-graphite">
            {unread} unread notification{unread === 1 ? "" : "s"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={unread === 0 || markAllRead.isPending}
          onClick={() => markAllRead.mutate()}
        >
          {markAllRead.isPending ? <Spinner aria-hidden="true" /> : null}
          Mark all as read
        </Button>
      </div>

      {isPending ? (
        <ul className="grid gap-3">
          {[0, 1, 2, 3].map((index) => (
            <li key={index}><Skeleton className="h-24 w-full rounded-xl" /></li>
          ))}
        </ul>
      ) : isError ? (
        <ErrorState
          title="Could not load notifications"
          message="Please try again in a moment."
          onRetry={() => void refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Order, listing and review updates will appear here."
          action={<Link href="/listings" className={buttonVariants()}>Browse listings</Link>}
        />
      ) : (
        <ul className="grid gap-3">
          {items.map((item) => {
            const meta = notificationMeta(item.type)
            const Icon = meta.icon
            return (
              <li key={item._id}>
                <button
                  type="button"
                  onClick={() => void openNotification(item)}
                  className={cn(
                    "flex w-full gap-3 rounded-xl border border-bone-300 bg-bone-50 p-4 text-left shadow-brand transition-all hover:-translate-y-0.5 md:gap-4 md:p-5",
                    !item.isRead && "border-l-2 border-l-ignition bg-ignition-100/30"
                  )}
                >
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full md:size-10", notificationToneClass(meta.tone))}>
                    <Icon className="size-4 md:size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-black tracking-[-0.01em] text-graphite md:text-base">{item.title}</span>
                      <Badge variant="outline">{meta.label}</Badge>
                      {!item.isRead ? <span className="size-2 rounded-full bg-ignition" aria-label="Unread" /> : null}
                    </span>
                    <span className="mt-1 block text-sm text-graphite-muted">{item.message}</span>
                    <span className="mt-2 block font-mono text-xs text-graphite-muted">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {totalPages > 1 ? (
        <Pagination>
          <PaginationContent>
            {page > 1 ? (
              <PaginationItem><PaginationPrevious href={hrefFor(page - 1)} /></PaginationItem>
            ) : null}
            {pageNumbers.map((number) => (
              <PaginationItem key={number}>
                <PaginationLink href={hrefFor(number)} isActive={number === page}>
                  {number}
                </PaginationLink>
              </PaginationItem>
            ))}
            {page < totalPages ? (
              <PaginationItem><PaginationNext href={hrefFor(page + 1)} /></PaginationItem>
            ) : null}
          </PaginationContent>
        </Pagination>
      ) : null}
    </div>
  )
}
