import type { Metadata } from "next"

import { AdminCategories } from "@/components/admin/AdminCategories"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Categories" }

export default function AdminCategoriesPage() {
  return (
    <>
      <DashboardPageHeader title="Categories" description="Create and organise marketplace categories." />
      <AdminCategories />
    </>
  )
}
