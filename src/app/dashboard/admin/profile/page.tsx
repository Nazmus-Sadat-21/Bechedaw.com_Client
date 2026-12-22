import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export const metadata: Metadata = { title: "Profile" }

export default function AdminProfilePage() {
  return (
    <>
      <DashboardPageHeader title="Profile" description="Your name and photo, as shown across the admin area." />
      <ProfileForm role="admin" />
    </>
  )
}
