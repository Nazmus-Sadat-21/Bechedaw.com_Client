import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { SalesTable } from "@/components/seller/SalesTable"

export const metadata: Metadata = { title: "My Sales" }

export default function SellerSalesPage() {
  return (
    <>
      <DashboardPageHeader title="My Sales" description="Ship and deliver orders placed on your listings." />
      <SalesTable />
    </>
  )
}
