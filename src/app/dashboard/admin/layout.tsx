import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/DashboardShell"
import { requireRole } from "@/lib/session"

export const metadata: Metadata = {
  title: { default: "Admin Dashboard", template: "%s · Admin | Bechedaw.com" },
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireRole("admin")
  return (
    <DashboardShell role="admin" user={{ name: user.name, email: user.email, image: user.image }}>
      {children}
    </DashboardShell>
  )
}
