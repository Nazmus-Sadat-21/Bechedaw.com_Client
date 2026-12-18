import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { PaymentsTable } from "@/components/orders/PaymentsTable"

export default function UserPaymentsPage() {
  return (
    <>
      <DashboardPageHeader title="Payments" description="Your payment history." />
      <PaymentsTable />
    </>
  )
}
