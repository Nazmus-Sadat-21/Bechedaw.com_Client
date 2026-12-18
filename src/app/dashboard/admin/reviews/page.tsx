import { AdminReviews } from "@/components/admin/AdminReviews"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export default function AdminReviewsPage() {
  return (
    <>
      <DashboardPageHeader title="Reviews" description="Remove abusive or misleading reviews." />
      <AdminReviews />
    </>
  )
}
