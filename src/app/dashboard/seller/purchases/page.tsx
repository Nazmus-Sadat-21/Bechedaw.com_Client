import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { OrderList } from "@/components/orders/OrderList"

export const metadata: Metadata = { title: "My Purchases" }

export default function SellerPurchasesPage() {
  return (
    <>
      <DashboardPageHeader title="My Purchases" description="Items you bought as a buyer." />
      <OrderList basePath="/dashboard/seller/purchases" />
    </>
  )
}
