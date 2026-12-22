import type { Metadata } from "next"

import { AdminOrders } from "@/components/admin/AdminOrders"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Orders" }

export default function AdminOrdersPage() {
  return (
    <>
      <DashboardPageHeader title="Orders" description="Monitor every order and handle refunds." />
      <AdminOrders />
    </>
  )
}
