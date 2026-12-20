import type { Metadata } from "next"

import { PaymentFailureView } from "@/components/payment/PaymentFailureView"

export const metadata: Metadata = {
  title: "Payment Failed",
  description: "Retry a payment that could not be completed on Bechedaw.",
}

type SearchParams = { orderId?: string | string[] }

export default async function PaymentFailedPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams
  const orderId = Array.isArray(query.orderId) ? query.orderId[0] : query.orderId
  return <PaymentFailureView orderId={orderId ?? null} variant="failed" />
}
