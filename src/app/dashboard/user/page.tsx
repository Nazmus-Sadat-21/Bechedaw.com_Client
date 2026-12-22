import type { Metadata } from "next"

import { UserOverview } from "@/components/dashboard/UserOverview"

export const metadata: Metadata = { title: "Overview" }

export default function UserDashboardPage() {
  return <UserOverview />
}
