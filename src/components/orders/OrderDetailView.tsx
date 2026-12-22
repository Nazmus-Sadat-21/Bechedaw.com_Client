"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowLeft, MapPin, PackageCheck, ReceiptText, Star, Store, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { OrderTimeline } from "@/components/dashboard/OrderTimeline"
import { ReviewDialog } from "@/components/orders/ReviewDialog"
import { Barcode } from "@/components/shared/Barcode"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { ErrorState } from "@/components/shared/ErrorState"
import { humanizeStatus } from "@/components/shared/StatusBadge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useOrderActions, useReviewedOrders } from "@/hooks/useOrderActions"
import { apiError } from "@/lib/api"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { cn } from "@/lib/utils"
import { orderService } from "@/services/orders"
import { paymentService } from "@/services/payments"

export function OrderDetailView({ id, backHref }: { id: string; backHref: string }) {
  const [reviewOpen, setReviewOpen] = React.useState(false)
  const { data: order, isPending, isError, refetch } = useQuery({
    queryKey: ["orders", "detail", id],
    queryFn: async () => (await orderService.get(id)).data,
  })

  const { cancel, receipt, refresh } = useOrderActions(id)
  const reviewed = useReviewedOrders()
  const deliver = useMutation({
    mutationFn: () => orderService.markDelivered(id),
    onSuccess: () => { toast.success("Order marked as delivered"); refresh() },
    onError: (e) => toast.error(apiError(e)),
  })
  const payNow = useMutation({
    mutationFn: () => paymentService.createCheckoutSession(id),
    onSuccess: ({ data }) => { window.location.href = data.url },
    onError: (e) => toast.error(apiError(e)),
  })
  if (isPending) return <Skeleton className="h-96 w-full rounded-xl" />
  if (isError || !order) return <ErrorState title="Order not found" message="We couldn't load this order." onRetry={() => refetch()} />

  const image = order.listing?.images?.[0]
  const canPay = order.status === "pending" && order.paymentStatus === "unpaid"

  return (
    <div className="flex flex-col gap-6">
      <Link href={backHref} className={cn(buttonVariants({ variant: "ghost" }), "-ml-3 w-fit rounded-full shadow-none")}>
        <ArrowLeft aria-hidden="true" /> Back to orders
      </Link>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="relative flex min-h-64 flex-col justify-end overflow-hidden rounded-[2rem] bg-ink p-6 text-paper md:min-h-80 md:p-8">
            {image ? (
              <Image src={image} alt={order.listing.title} fill sizes="(min-width: 1280px) 60vw, 100vw" className="object-cover" />
            ) : null}
            <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-transparent" />
            <div className="relative">
              <h1 className="display-wide text-3xl break-words text-paper md:text-5xl lg:text-5xl">
                {order.listing?.title ?? "Removed listing"}
              </h1>
              <p className="mt-3 text-paper/80">
                Order {shortOrderId(order._id)}, placed {formatDate(order.createdAt)}
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-bone-300 bg-bone-50 p-5 shadow-brand md:p-8">
            <h2 className="mb-6 text-xl md:text-2xl">Progress</h2>
            <OrderTimeline order={order} />
          </section>

          <section className="grid gap-6 rounded-3xl border border-bone-300 bg-bone-50 p-5 shadow-brand sm:grid-cols-2 md:p-8">
            <div className="flex gap-4">
              <MapPin className="mt-1 size-6 shrink-0 text-ignition" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="text-lg md:text-lg">Ship to</h2>
                <p className="mt-1 break-words text-graphite-muted">
                  {order.shippingAddress.fullName}
                  <br />
                  {order.shippingAddress.phone}
                  <br />
                  {order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.postalCode ?? ""}
                </p>
              </div>
            </div>
            {order.seller || order.buyer ? (
              <div className="flex gap-4">
                <Store className="mt-1 size-6 shrink-0 text-ignition" aria-hidden="true" />
                <dl className="flex min-w-0 flex-col gap-3">
                  {order.seller ? (
                    <div><dt className="text-sm text-graphite-muted">Seller</dt><dd className="font-semibold">{order.seller.businessName ?? order.seller.name}</dd></div>
                  ) : null}
                  {order.buyer ? (
                    <div><dt className="text-sm text-graphite-muted">Buyer</dt><dd className="font-semibold">{order.buyer.name}</dd></div>
                  ) : null}
                </dl>
              </div>
            ) : null}
          </section>
        </div>

        <aside aria-label="Order summary" className="flex flex-col gap-5 xl:sticky xl:top-20">
          <div className="drop-shadow-xl">
            <div className="hang-tag flex flex-col bg-ignition px-7 pt-20 pb-7 text-ink">
              <p className="font-semibold">Total</p>
              <p className="display-wide text-5xl break-words tabular-nums">{formatCurrency(order.amount)}</p>
              <dl className="mt-5 flex flex-col gap-2 border-t-2 border-dashed border-ink/30 pt-5">
                <div className="flex justify-between gap-3"><dt>Order</dt><dd className="font-bold">{humanizeStatus(order.status)}</dd></div>
                <div className="flex justify-between gap-3"><dt>Payment</dt><dd className="font-bold">{humanizeStatus(order.paymentStatus)}</dd></div>
              </dl>
              <Barcode className="mt-6" />
            </div>
          </div>
          <div className="flex flex-col gap-2 empty:hidden">
          {canPay ? (
            <Button size="lg" className="rounded-full" onClick={() => payNow.mutate()} disabled={payNow.isPending}>{payNow.isPending ? "Redirecting..." : "Pay now"}</Button>
          ) : null}
          {order.status === "shipped" ? (
            <ConfirmDialog
              trigger={<><PackageCheck aria-hidden="true" /> Mark as delivered</>}
              triggerVariant="default"
              triggerSize="lg"
              triggerClassName="rounded-full"
              destructive={false}
              title="Confirm delivery?"
              description="Only confirm once you have received the item."
              confirmLabel="Yes, delivered"
              pending={deliver.isPending}
              onConfirm={async () => { await deliver.mutateAsync() }}
            />
          ) : null}
          {order.status === "delivered" && !order.hasReview && reviewed.ready && !reviewed.has(order._id) ? (
            <Button size="lg" className="rounded-full" onClick={() => setReviewOpen(true)}>
              <Star aria-hidden="true" /> Leave a review</Button>
          ) : null}
          {canPay ? (
            <ConfirmDialog
              trigger={<><Trash2 aria-hidden="true" /> Cancel order</>}
              triggerSize="lg"
              triggerClassName="rounded-full border-danger/40 text-danger shadow-none hover:bg-danger/10"
              title="Cancel this order?"
              description="This cannot be undone."
              confirmLabel="Cancel order"
              cancelLabel="Keep order"
              pending={cancel.isPending}
              onConfirm={async () => { await cancel.mutateAsync() }}
            />
          ) : null}
          {order.paymentStatus === "paid" ? (
            <Button variant="outline" size="lg" className="rounded-full shadow-none" onClick={() => receipt.mutate()} disabled={receipt.isPending}>
              <ReceiptText aria-hidden="true" /> Open receipt
            </Button>
          ) : null}
        </div>
        </aside>
      </div>
      <ReviewDialog orderId={order._id} open={reviewOpen} onOpenChange={setReviewOpen} />
    </div>
  )
}
