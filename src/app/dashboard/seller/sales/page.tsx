import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { SalesTable } from "@/components/seller/SalesTable"

export default function SellerSalesPage() {
  return (
    <>
      <DashboardPageHeader title="My Sales" description="Ship and deliver orders placed on your listings." />
      <SalesTable />
    </>
  )
}
