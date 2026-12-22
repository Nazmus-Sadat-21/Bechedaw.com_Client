import type { Metadata } from "next"

import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ListingForm } from "@/components/seller/ListingForm"

export const metadata: Metadata = { title: "Create Listing" }

export default function CreateListingPage() {
  return (
    <>
      <DashboardPageHeader title="Create Listing" description="New listings are reviewed by an admin before going live." />
      <ListingForm />
    </>
  )
}
