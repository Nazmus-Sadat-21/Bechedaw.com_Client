import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { NotificationsList } from "@/components/notifications/NotificationsList"

export const metadata: Metadata = { title: "Notifications" }

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const query = await searchParams
  const raw = Array.isArray(query.page) ? query.page[0] : query.page
  const page = Math.max(1, Number.parseInt(raw ?? "1", 10) || 1)

  return (
    <>
      <DashboardPageHeader title="Notifications" description="Platform-wide events and moderation updates." />
      <NotificationsList page={page} />
    </>
  )
}
