import type { Metadata } from "next"

import { AdminListings } from "@/components/admin/AdminListings"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"

export const metadata: Metadata = { title: "Listings" }

export default function AdminListingsPage() {
  return (
    <>
      <DashboardPageHeader title="Listings" description="Moderate listings before and after they go live." />
      <AdminListings />
    </>
  )
}
