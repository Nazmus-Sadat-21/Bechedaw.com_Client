import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { PaymentsTable } from "@/components/orders/PaymentsTable"

export const metadata: Metadata = { title: "Payments" }

export default function UserPaymentsPage() {
  return (
    <>
      <DashboardPageHeader title="Payments" description="Every payment you have made, with receipts." />
      <PaymentsTable ordersPath="/dashboard/user/orders" />
    </>
  )
}
