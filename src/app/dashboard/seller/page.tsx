import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { SellerOverview } from "@/components/seller/SellerOverview"

export default function SellerDashboardPage() {
  return (
    <>
      <DashboardPageHeader title="Overview" description="Your listings, sales and revenue." />
      <SellerOverview />
    </>
  )
}
