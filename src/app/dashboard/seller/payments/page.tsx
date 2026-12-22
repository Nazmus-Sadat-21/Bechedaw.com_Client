import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { PaymentsTable } from "@/components/orders/PaymentsTable"

export const metadata: Metadata = { title: "Payments" }

export default function SellerPaymentsPage() {
  return (
    <>
      <DashboardPageHeader title="Payments" description="Payment history for your orders." />
      <PaymentsTable source="seller" />
    </>
  )
}
