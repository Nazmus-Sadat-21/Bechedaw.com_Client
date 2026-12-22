import type { Metadata } from "next"

import { AdminReviews } from "@/components/admin/AdminReviews"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Reviews" }

export default function AdminReviewsPage() {
  return (
    <>
      <DashboardPageHeader title="Reviews" description="Remove abusive or misleading reviews." />
      <AdminReviews />
    </>
  )
}
