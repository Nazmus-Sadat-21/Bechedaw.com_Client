import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { OrderList } from "@/components/orders/OrderList"

export const metadata: Metadata = { title: "My Orders" }

export default function UserOrdersPage() {
  return (
    <>
      <DashboardPageHeader title="My Orders" description="Track every purchase you have made." />
      <OrderList basePath="/dashboard/user/orders" />
    </>
  )
}
