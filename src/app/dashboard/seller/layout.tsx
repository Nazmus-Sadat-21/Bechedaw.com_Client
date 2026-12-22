import type { Metadata } from "next"

import { SellerGate } from "@/components/seller/SellerGate"
import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: { default: "Seller Dashboard", template: "%s · Seller | Bechedaw.com" },
  robots: { index: false, follow: false },
}

export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireRole("seller")
  const status = (user as { sellerStatus?: string }).sellerStatus
  return (
    <DashboardShell role="seller" user={{ name: user.name, email: user.email, image: user.image }}>
      {status === "approved" ? children : <SellerGate status={status} />}
    </DashboardShell>
  )
}
