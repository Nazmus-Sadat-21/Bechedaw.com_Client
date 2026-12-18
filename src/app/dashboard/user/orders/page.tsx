import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { OrderList } from "@/components/orders/OrderList"

export default function UserOrdersPage() {
  return (
    <>
      <DashboardPageHeader title="My Orders" description="Track every purchase you have made." />
      <OrderList basePath="/dashboard/user/orders" />
    </>
  )
}
