import { AdminCategories } from "@/components/admin/AdminCategories"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export default function AdminCategoriesPage() {
  return (
    <>
      <DashboardPageHeader title="Categories" description="Create and organise marketplace categories." />
      <AdminCategories />
    </>
  )
}
