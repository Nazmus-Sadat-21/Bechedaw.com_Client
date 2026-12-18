import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { SellerApplicationFlow } from "@/components/seller/SellerApplicationFlow"

export function SellerGate({ status }: { status?: string }) {
  return (
    <>
      <DashboardPageHeader
        title="Seller approval"
        description={
          status === "rejected"
            ? "Your seller application needs changes before you can list items."
            : "Complete and track your seller application. Seller tools unlock once an admin approves it."
        }
      />
      <SellerApplicationFlow />
    </>
  )
}
