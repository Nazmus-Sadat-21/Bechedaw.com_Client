import { AdminUsers } from "@/components/admin/AdminUsers"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export default function AdminUsersPage() {
  return (
    <>
      <DashboardPageHeader title="Users" description="Search, ban and promote accounts." />
      <AdminUsers />
    </>
  )
}
