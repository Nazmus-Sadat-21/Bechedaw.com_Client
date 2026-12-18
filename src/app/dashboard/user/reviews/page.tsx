import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { MyReviews } from "@/components/dashboard/MyReviews"

export default function UserReviewsPage() {
  return (
    <>
      <DashboardPageHeader title="My Reviews" description="Reviews you have submitted for sellers." />
      <MyReviews />
    </>
  )
}
