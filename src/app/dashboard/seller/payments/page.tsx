import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { PaymentsTable } from "@/components/orders/PaymentsTable"

export default function SellerPaymentsPage() {
  return (
    <>
      <DashboardPageHeader title="Payments" description="Payment history for your orders." />
      <PaymentsTable source="seller" />
    </>
  )
}
