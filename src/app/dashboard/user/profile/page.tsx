import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export const metadata: Metadata = { title: "Profile" }

export default function UserProfilePage() {
  return (
    <>
      <DashboardPageHeader title="Profile" description="Your tag in the shop. Keep it up to date so sellers can reach you." />
      <ProfileForm />
    </>
  )
}
