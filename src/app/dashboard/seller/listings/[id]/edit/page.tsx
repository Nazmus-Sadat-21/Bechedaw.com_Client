import type { Metadata } from "next"

import { EditListing } from "@/components/seller/EditListing"

export const metadata: Metadata = { title: "Edit Listing" }

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <EditListing id={id} />
}
