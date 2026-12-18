"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Download } from "lucide-react"
import { toast } from "sonner"

import { OrderTimeline } from "@/components/dashboard/OrderTimeline"
import { ReviewDialog } from "@/components/orders/ReviewDialog"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { ErrorState } from "@/components/shared/ErrorState"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { apiError } from "@/lib/api"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { orderService } from "@/services/orders"
import { paymentService } from "@/services/payments"

export function OrderDetailView({ id, backHref }: { id: string; backHref: string }) {
  const queryClient = useQueryClient()
  const [reviewOpen, setReviewOpen] = React.useState(false)
  const { data: order, isPending, isError, refetch } = useQuery({
    queryKey: ["orders", "detail", id],
    queryFn: async () => (await orderService.get(id)).data,
  })

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["orders"] })
  }
  const deliver = useMutation({
    mutationFn: () => orderService.markDelivered(id),
    onSuccess: () => { toast.success("Order marked as delivered"); refresh() },
    onError: (e) => toast.error(apiError(e)),
  })
  const cancel = useMutation({
    mutationFn: () => orderService.cancel(id),
    onSuccess: () => { toast.success("Order cancelled"); refresh() },
    onError: (e) => toast.error(apiError(e)),
  })
  const payNow = useMutation({
    mutationFn: () => paymentService.createCheckoutSession(id),
    onSuccess: ({ data }) => { window.location.href = data.url },
    onError: (e) => toast.error(apiError(e)),
  })
  const receipt = useMutation({
    mutationFn: () => paymentService.getReceipt(id),
    onSuccess: ({ data }) => window.open(data.url, "_blank", "noopener"),
    onError: (e) => toast.error(apiError(e, "Receipt is not available yet")),
  })

  if (isPending) return <Skeleton className="h-96 w-full rounded-xl" />
  if (isError || !order) return <ErrorState title="Order not found" message="We couldn't load this order." onRetry={() => refetch()} />

  const image = order.listing?.images?.[0]
  const canPay = order.status === "pending" && order.paymentStatus === "unpaid"

  return (
    <div className="flex flex-col gap-6">
      <Link href={backHref} className={buttonVariants({ variant: "ghost", size: "sm", className: "w-fit" })}>
        <ArrowLeft aria-hidden="true" /> Back to orders
      </Link>

      <section className="flex flex-col gap-4 rounded-xl border border-bone-300 bg-bone-50 p-4 md:flex-row md:p-5">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-bone-200 md:w-56">
          {image ? <Image src={image} alt={order.listing.title} fill sizes="224px" className="object-cover" /> : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="mono-label text-graphite-muted">Order {shortOrderId(order._id)}</p>
          <h1 className="text-xl font-black tracking-[-0.02em] md:text-2xl">{order.listing?.title ?? "Removed listing"}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} kind="order" />
            <StatusBadge status={order.paymentStatus} kind="payment" />
            <span className="font-mono text-lg font-bold">{formatCurrency(order.amount)}</span>
          </div>
          <dl className="grid gap-x-6 gap-y-1 pt-2 text-sm sm:grid-cols-2">
            <div><dt className="text-graphite-muted">Placed</dt><dd>{formatDate(order.createdAt)}</dd></div>
            {order.seller ? (
              <div><dt className="text-graphite-muted">Seller</dt><dd>{order.seller.businessName ?? order.seller.name}</dd></div>
            ) : null}
            {order.buyer ? (
              <div><dt className="text-graphite-muted">Buyer</dt><dd>{order.buyer.name}</dd></div>
            ) : null}
            <div className="sm:col-span-2">
              <dt className="text-graphite-muted">Ship to</dt>
              <dd>
                {order.shippingAddress.fullName}, {order.shippingAddress.phone}, {order.shippingAddress.address}, {order.shippingAddress.city}
                {order.shippingAddress.postalCode ? ` ${order.shippingAddress.postalCode}` : ""}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="rounded-xl border border-bone-300 bg-bone-50 p-4 md:p-5">
        <h2 className="mb-4 text-base font-extrabold">Progress</h2>
        <OrderTimeline order={order} />
      </section>

      <div className="flex flex-wrap gap-2">
        {canPay ? (
          <Button onClick={() => payNow.mutate()} disabled={payNow.isPending}>{payNow.isPending ? "Redirecting..." : "Pay now"}</Button>
        ) : null}
        {order.status === "shipped" ? (
          <ConfirmDialog
            trigger="Mark as Delivered"
            triggerVariant="default"
            destructive={false}
            title="Confirm delivery?"
            description="Only confirm once you have received the item."
            confirmLabel="Yes, delivered"
            pending={deliver.isPending}
            onConfirm={async () => { await deliver.mutateAsync() }}
          />
        ) : null}
        {order.status === "delivered" && !order.hasReview ? (
          <Button onClick={() => setReviewOpen(true)}>Leave a Review</Button>
        ) : null}
        {canPay ? (
          <ConfirmDialog
            trigger="Cancel Order"
            title="Cancel this order?"
            description="This cannot be undone."
            confirmLabel="Cancel order"
            cancelLabel="Keep order"
            pending={cancel.isPending}
            onConfirm={async () => { await cancel.mutateAsync() }}
          />
        ) : null}
        {order.paymentStatus === "paid" ? (
          <Button variant="outline" onClick={() => receipt.mutate()} disabled={receipt.isPending}>
            <Download aria-hidden="true" /> Download Receipt
          </Button>
        ) : null}
      </div>
      <ReviewDialog orderId={order._id} open={reviewOpen} onOpenChange={setReviewOpen} />
    </div>
  )
}
