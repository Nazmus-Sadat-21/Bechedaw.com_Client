import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CheckoutView } from "@/components/checkout/CheckoutView"
import { requireBuyerSession } from "@/lib/session"
import { serverGet } from "@/lib/server-api"
import type { Listing } from "@/types"

export const metadata: Metadata = {
  title: "Secure Checkout",
  description: "Confirm your delivery details and pay securely for your Bechedaw purchase.",
}

export default async function CheckoutPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params
  const session = await requireBuyerSession()
  const response = await serverGet<Listing>(`/listings/${encodeURIComponent(listingId)}`)

  if (!response) notFound()

  return (
    <CheckoutView
      listing={response.data}
      buyerId={session.user.id}
      buyerName={session.user.name ?? ""}
    />
  )
}
