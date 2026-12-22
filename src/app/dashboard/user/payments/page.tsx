import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { PaymentsTable } from "@/components/orders/PaymentsTable"

export const metadata: Metadata = { title: "Payments" }

export default function UserPaymentsPage() {
  return (
    <>
      <DashboardPageHeader title="Payments" description="Your payment history." />
      <PaymentsTable />
    </>
  )
}
