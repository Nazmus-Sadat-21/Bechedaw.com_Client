import { AdminOverview } from "@/components/admin/AdminOverview"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export default function AdminDashboardPage() {
  return (
    <>
      <DashboardPageHeader title="Overview" description="Platform health at a glance." />
      <AdminOverview />
    </>
  )
}
