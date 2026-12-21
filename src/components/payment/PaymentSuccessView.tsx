"use client"

import * as React from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { CheckCircle2, CircleAlert } from "lucide-react"

import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useRole } from "@/hooks/useRole"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { orderService } from "@/services/orders"

export function PaymentSuccessView({ orderId }: { orderId: string | null }) {
  const { role } = useRole()
  const [checks, setChecks] = React.useState(0)
  const { data: order, isPending, isError, refetch } = useQuery({
    queryKey: ["orders", "detail", orderId],
    queryFn: async () => (await orderService.get(orderId as string)).data,
    enabled: Boolean(orderId),
  })

  const paymentStatus = order?.paymentStatus
  React.useEffect(() => {
    if (!orderId || paymentStatus !== "unpaid" || checks >= 5) return
    const timer = window.setTimeout(() => {
      void refetch()
      setChecks((value) => value + 1)
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [checks, orderId, paymentStatus, refetch])

  const ordersHref = role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"
  const orderHref = `${ordersHref}/${order?._id ?? ""}`

  if (!orderId) {
    return (
      <EmptyState
        title="No order to show"
        description="Open this page from the payment confirmation link so we can find your order."
        action={<Link href="/listings" className={buttonVariants()}>Browse listings</Link>}
      />
    )
  }

  if (isPending) return <Skeleton className="mx-auto h-80 w-full max-w-2xl rounded-xl" />
  if (isError || !order) {
    return (
      <ErrorState
        title="We couldn't load this order"
        message="Your payment may still have gone through. Please try again."
        onRetry={() => { setChecks(0); void refetch() }}
      />
    )
  }

  if (paymentStatus === "paid") {
    return (
      <section className="mx-auto max-w-2xl rounded-xl border border-bone-300 bg-bone-50 p-6 shadow-brand md:p-8">
        <div className="mb-5 flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </div>
        <p className="mono-label text-graphite-muted">UC-23 - Payment confirmed</p>
        <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.03em] text-graphite md:text-4xl">
          Your order is confirmed.
        </h1>
        <p className="mt-2 text-sm text-graphite-muted md:text-base">
          We notified the seller. You can track the delivery from your order page.
        </p>

        <div className="mt-6 rounded-lg border border-bone-300 bg-bone p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-widest text-graphite-muted">Order</p>
              <p className="mt-1 font-mono text-xl font-semibold text-graphite">{shortOrderId(order._id)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={order.status} kind="order" />
              <StatusBadge status={order.paymentStatus} kind="payment" />
            </div>
          </div>
          <dl className="mt-4 grid gap-3 border-t border-bone-300 pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-graphite-muted">Item</dt>
              <dd className="font-semibold text-graphite">{order.listing?.title ?? "Removed listing"}</dd>
            </div>
            <div>
              <dt className="text-graphite-muted">Amount paid</dt>
              <dd className="font-mono text-lg font-semibold text-graphite">{formatCurrency(order.amount)}</dd>
            </div>
            <div>
              <dt className="text-graphite-muted">Placed</dt>
              <dd>{formatDate(order.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-graphite-muted">Ship to</dt>
              <dd>{order.shippingAddress.city}, {order.shippingAddress.fullName}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href={orderHref} className={buttonVariants({ className: "w-full sm:w-auto" })}>
            View order
          </Link>
          <Link href="/listings" className={buttonVariants({ variant: "outline", className: "w-full sm:w-auto" })}>
            Continue browsing
          </Link>
        </div>
      </section>
    )
  }

  const isProblem = paymentStatus === "failed" || paymentStatus === "refunded" || order.status === "cancelled"

  return (
    <section className="mx-auto max-w-2xl rounded-xl border border-bone-300 bg-bone-50 p-6 text-center md:p-8">
      <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-ignition-100 text-graphite">
        {isProblem ? <CircleAlert className="size-6" aria-hidden="true" /> : <Spinner className="size-6" />}
      </div>
      <p className="mono-label text-graphite-muted">UC-51 - Server verification</p>
      <h1 className="mt-2 font-display text-2xl font-black tracking-[-0.03em] text-graphite md:text-3xl">
        {isProblem ? "Payment needs attention" : "Confirming your payment"}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-graphite-muted">
        {isProblem
          ? "The payment was not completed. Open the order to try again or review its status."
          : `We are checking with Stripe. This is check ${Math.min(checks + 1, 5)} of 5.`}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {checks >= 5 && !isProblem ? (
          <Button variant="outline" onClick={() => { setChecks(0); void refetch() }}>Check again</Button>
        ) : null}
        {isProblem ? (
          <Link href={orderHref} className={buttonVariants()}>View order</Link>
        ) : null}
        <Link href="/listings" className={buttonVariants({ variant: "outline" })}>Continue browsing</Link>
      </div>
    </section>
  )
}
