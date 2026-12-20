import type { Metadata } from "next"

import { PaymentSuccessView } from "@/components/payment/PaymentSuccessView"

export const metadata: Metadata = {
  title: "Payment Confirmed",
  description: "Your Bechedaw payment has been verified and your order is confirmed.",
}

type SearchParams = { orderId?: string | string[] }

export default async function PaymentSuccessPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams
  const orderId = Array.isArray(query.orderId) ? query.orderId[0] : query.orderId
  return <PaymentSuccessView orderId={orderId ?? null} />
}
