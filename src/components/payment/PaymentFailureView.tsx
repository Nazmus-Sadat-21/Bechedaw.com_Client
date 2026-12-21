"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Ban, CircleAlert } from "lucide-react"
import { toast } from "sonner"

import { ProcessingScreen } from "@/components/shared/ProcessingScreen"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useRole } from "@/hooks/useRole"
import { apiError, apiErrorCode } from "@/lib/api"
import { formatCurrency, shortOrderId } from "@/lib/format"
import { orderService } from "@/services/orders"
import { paymentService } from "@/services/payments"

interface PaymentFailureViewProps {
  orderId: string | null
  variant: "failed" | "cancelled"
}

export function PaymentFailureView({ orderId, variant }: PaymentFailureViewProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { role } = useRole()
  const notified = React.useRef(false)
  const [redirecting, setRedirecting] = React.useState(false)
  const { data: order, isPending, isError, refetch } = useQuery({
    queryKey: ["orders", "detail", orderId],
    queryFn: async () => (await orderService.get(orderId as string)).data,
    enabled: Boolean(orderId),
  })

  const ordersHref = role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"
  const successHref = `/payment/success?orderId=${orderId ?? ""}`
  const isPaid = order?.paymentStatus === "paid"

  React.useEffect(() => {
    if (!isPaid || !orderId || notified.current) return
    notified.current = true
    toast.success("This order is already paid.")
    router.replace(successHref)
  }, [isPaid, orderId, router, successHref])

  const retry = useMutation({
    mutationFn: () => paymentService.createCheckoutSession(orderId as string),
    onSuccess: ({ data }) => {
      const url = data?.url
      if (typeof url !== "string" || !url) {
        toast.error("Payment session did not return a checkout link. Please try again.")
        return
      }
      if (!/^https:\/\//.test(url)) {
        toast.error("Received an invalid checkout link. Please try again.")
        return
      }
      setRedirecting(true)
      window.location.assign(url)
    },
    onError: (error) => {
      if (apiErrorCode(error) === "ALREADY_PAID" && orderId) {
        setRedirecting(true)
        router.replace(successHref)
        return
      }
      toast.error(apiError(error))
    },
  })

  const cancel = useMutation({
    mutationFn: () => orderService.cancel(orderId as string),
    onSuccess: () => {
      toast.success("Order cancelled")
      void queryClient.invalidateQueries({ queryKey: ["orders"] })
      router.replace(ordersHref)
    },
    onError: (error) => toast.error(apiError(error)),
  })

  if (!orderId) {
    return (
      <EmptyState
        title="No order to retry"
        description="Open this page from your payment confirmation link so we can find the order."
        action={<Link href="/listings" className={buttonVariants()}>Browse listings</Link>}
      />
    )
  }

  if (redirecting || isPaid) {
    return <ProcessingScreen title="Opening secure payment" message="Stripe will open in this tab. Do not close it." />
  }

  if (isPending) return <Skeleton className="mx-auto h-80 w-full max-w-2xl rounded-xl" />
  if (isError || !order) {
    return (
      <ErrorState
        title="We couldn't load this order"
        message="Check your order list, or try again."
        onRetry={() => void refetch()}
      />
    )
  }

  const canPay = order.status === "pending" && order.paymentStatus !== "paid"
  const copy = variant === "failed"
    ? {
        label: "UC-23 - Payment failed",
        title: "Your payment didn't go through",
        message: "The payment could not be completed. No money has been taken for this order. You can retry the payment below.",
      }
    : {
        label: "UC-23 - Checkout cancelled",
        title: "You cancelled checkout",
        message: "The Stripe session was cancelled before payment. You can try again whenever you're ready.",
      }

  return (
    <section className="mx-auto max-w-2xl rounded-xl border border-bone-300 bg-bone-50 p-6 shadow-brand md:p-8">
      <div className="mb-5 flex size-12 items-center justify-center rounded-full bg-ignition-100 text-graphite">
        {variant === "failed" ? <CircleAlert className="size-6" aria-hidden="true" /> : <Ban className="size-6" aria-hidden="true" />}
      </div>
      <p className="mono-label text-graphite-muted">{copy.label}</p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-[-0.03em] text-graphite md:text-4xl">
        {copy.title}
      </h1>
      <p className="mt-2 max-w-xl text-sm text-graphite-muted md:text-base">{copy.message}</p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-bone-300 bg-bone p-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-graphite-muted">Order</p>
          <p className="mt-1 font-mono text-lg font-semibold text-graphite">{shortOrderId(order._id)}</p>
        </div>
        <p className="font-mono text-lg font-semibold text-graphite">{formatCurrency(order.amount)}</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {canPay ? (
          <Button onClick={() => retry.mutate()} disabled={retry.isPending || redirecting} className="w-full sm:w-auto">
            {retry.isPending ? <Spinner aria-hidden="true" /> : null}
            {retry.isPending ? "Opening Stripe..." : "Retry payment"}
          </Button>
        ) : null}
        {canPay ? (
          <ConfirmDialog
            trigger="Cancel order"
            title="Cancel this order?"
            description="This releases the item and cannot be undone."
            confirmLabel="Cancel order"
            pending={cancel.isPending}
            onConfirm={async () => { await cancel.mutateAsync() }}
          />
        ) : null}
        <Link href="/listings" className={buttonVariants({ variant: "outline", className: "w-full sm:w-auto" })}>
          Continue browsing
        </Link>
      </div>
    </section>
  )
}
