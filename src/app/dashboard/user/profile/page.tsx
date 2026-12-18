import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export default function UserProfilePage() {
  return (
    <>
      <DashboardPageHeader title="Profile" description="Update your personal details." />
      <ProfileForm />
    </>
  )
}
