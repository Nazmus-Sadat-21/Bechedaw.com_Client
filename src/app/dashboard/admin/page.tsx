import type { Metadata } from "next"

import { AdminOverview } from "@/components/admin/AdminOverview"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Overview" }

export default function AdminDashboardPage() {
  return (
    <>
      <DashboardPageHeader title="Overview" description="Platform health at a glance." />
      <AdminOverview />
    </>
  )
}
