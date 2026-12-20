import type { Metadata } from "next"

import { PaymentFailureView } from "@/components/payment/PaymentFailureView"

export const metadata: Metadata = {
  title: "Payment Cancelled",
  description: "Retry or cancel a checkout session that was cancelled on Bechedaw.",
}

type SearchParams = { orderId?: string | string[] }

export default async function PaymentCancelledPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams
  const orderId = Array.isArray(query.orderId) ? query.orderId[0] : query.orderId
  return <PaymentFailureView orderId={orderId ?? null} variant="cancelled" />
}
