import type { Metadata } from "next"

import { AdminUsers } from "@/components/admin/AdminUsers"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Users" }

export default function AdminUsersPage() {
  return (
    <>
      <DashboardPageHeader title="Users" description="Search, ban and promote accounts." />
      <AdminUsers />
    </>
  )
}
