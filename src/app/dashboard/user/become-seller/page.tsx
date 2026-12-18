import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { SellerApplicationFlow } from "@/components/seller/SellerApplicationFlow"

export default function BecomeSellerDashboardPage() {
  return (
    <>
      <DashboardPageHeader title="Become a Seller" description="Apply to sell on Bechedaw. Applications are reviewed by our team." />
      <SellerApplicationFlow />
    </>
  )
}
