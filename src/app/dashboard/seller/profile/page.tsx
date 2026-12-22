import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export const metadata: Metadata = { title: "Profile" }

export default function SellerProfilePage() {
  return (
    <>
      <DashboardPageHeader title="Profile" description="Your business profile and contact details." />
      <ProfileForm role="seller" />
    </>
  )
}
