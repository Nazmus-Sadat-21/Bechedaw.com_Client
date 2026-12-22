import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export const metadata: Metadata = { title: "Profile" }

export default function UserProfilePage() {
  return (
    <>
      <DashboardPageHeader title="Profile" description="Update your personal details." />
      <ProfileForm />
    </>
  )
}
