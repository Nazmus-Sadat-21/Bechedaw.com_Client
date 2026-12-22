import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { MyReviews } from "@/components/dashboard/MyReviews"

export const metadata: Metadata = { title: "My Reviews" }

export default function UserReviewsPage() {
  return (
    <>
      <DashboardPageHeader title="My Reviews" description="Reviews you have submitted for sellers." />
      <MyReviews />
    </>
  )
}
