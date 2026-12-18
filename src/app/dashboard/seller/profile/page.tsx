import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ProfileForm } from "@/components/dashboard/ProfileForm"

export default function SellerProfilePage() {
  return (
    <>
      <DashboardPageHeader title="Profile" description="Your business profile and contact details." />
      <ProfileForm business />
    </>
  )
}
