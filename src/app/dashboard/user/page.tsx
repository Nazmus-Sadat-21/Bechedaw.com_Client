import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { UserOverview } from "@/components/dashboard/UserOverview"

export default function UserDashboardPage() {
  return (
    <>
      <DashboardPageHeader title="Overview" description="Your orders, spending and saved items at a glance." />
      <UserOverview />
    </>
  )
}
