"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface CheckoutNoticeProps {
  listingId: string
  notice?: string
}

export function CheckoutNotice({ listingId, notice }: CheckoutNoticeProps) {
  const router = useRouter()

  React.useEffect(() => {
    if (notice !== "unavailable") return
    toast.error("That listing is no longer available for checkout.")
    router.replace(`/listings/${listingId}`)
  }, [listingId, notice, router])

  return null
}
