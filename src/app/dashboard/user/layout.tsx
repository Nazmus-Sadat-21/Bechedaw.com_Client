import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: { default: "My Dashboard", template: "%s · My Dashboard | Bechedaw.com" },
  robots: { index: false, follow: false },
}

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireRole("user")
  return (
    <DashboardShell role="user" user={{ name: user.name, email: user.email, image: user.image }}>
      {children}
    </DashboardShell>
  )
}
