import type { Metadata } from "next"

import { SellerOverview } from "@/components/seller/SellerOverview"

export const metadata: Metadata = { title: "Overview" }

export default function SellerDashboardPage() {
  return <SellerOverview />
}
