import type { Metadata } from "next"

import { AdminSellers } from "@/components/admin/AdminSellers"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Sellers" }

export default function AdminSellersPage() {
  return (
    <>
      <DashboardPageHeader title="Sellers" description="Review applications and manage seller accounts." />
      <AdminSellers />
    </>
  )
}
