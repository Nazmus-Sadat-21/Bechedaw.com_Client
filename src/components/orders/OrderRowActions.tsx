"use client"

import * as React from "react"
import { Eye, ReceiptText, Star, Trash2 } from "lucide-react"

import { ReviewDialog } from "@/components/orders/ReviewDialog"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { IconAction, iconActionClass } from "@/components/shared/IconAction"
import { useOrderActions, useReviewedOrders } from "@/hooks/useOrderActions"
import type { Order } from "@/types"

export function OrderRowActions({ order, href }: { order: Order; href: string }) {
  const [reviewOpen, setReviewOpen] = React.useState(false)
  const { cancel, receipt } = useOrderActions(order._id)
  const reviewed = useReviewedOrders()
  const canReview = order.status === "delivered" && !order.hasReview && reviewed.ready && !reviewed.has(order._id)

  return (
    <div className="flex items-center gap-1.5">
      <IconAction label="View order" icon={<Eye aria-hidden="true" />} href={href} />
      {order.paymentStatus === "paid" ? (
        <IconAction
          label="Open receipt"
          icon={<ReceiptText aria-hidden="true" />}
          onClick={() => receipt.mutate()}
          disabled={receipt.isPending}
        />
      ) : null}
      {canReview ? (
        <>
          <IconAction
            label="Leave a review"
            icon={<Star aria-hidden="true" />}
            tone="accent"
            onClick={() => setReviewOpen(true)}
          />
          <ReviewDialog orderId={order._id} open={reviewOpen} onOpenChange={setReviewOpen} />
        </>
      ) : null}
      {order.status === "pending" && order.paymentStatus === "unpaid" ? (
        <ConfirmDialog
          trigger={<Trash2 aria-hidden="true" />}
          triggerVariant="ghost"
          triggerSize="icon"
          triggerLabel="Cancel order"
          triggerClassName={iconActionClass("danger")}
          title="Cancel this order?"
          description="This cannot be undone."
          confirmLabel="Cancel order"
          cancelLabel="Keep order"
          pending={cancel.isPending}
          onConfirm={async () => { await cancel.mutateAsync() }}
        />
      ) : null}
    </div>
  )
}
