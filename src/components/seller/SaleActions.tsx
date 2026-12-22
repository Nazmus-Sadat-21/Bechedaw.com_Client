"use client"

import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Eye, PackageCheck, Truck } from "lucide-react"
import { toast } from "sonner"

import { OrderDialog } from "@/components/orders/OrderDialog"
import { ConfirmIconAction } from "@/components/shared/ConfirmIconAction"
import { IconAction } from "@/components/shared/IconAction"
import { apiError } from "@/lib/api"
import { shortOrderId } from "@/lib/format"
import { orderService } from "@/services/orders"
import type { Order } from "@/types"

export function SaleActions({ order }: { order: Order }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = React.useState(false)
  const move = useMutation({
    mutationFn: (type: "ship" | "deliver") =>
      type === "ship" ? orderService.markShipped(order._id) : orderService.markDelivered(order._id),
    onSuccess: (_, type) => {
      toast.success(type === "ship" ? "Order marked as shipped" : "Order marked as delivered")
      queryClient.invalidateQueries({ queryKey: ["seller"] })
    },
    onError: (e) => toast.error(apiError(e)),
  })

  return (
    <div className="flex items-center gap-1.5">
      <IconAction label="View sale" icon={<Eye aria-hidden="true" />} onClick={() => setOpen(true)} />
      {order.status === "confirmed" ? (
        <ConfirmIconAction
          label="Mark as shipped"
          icon={<Truck aria-hidden="true" />}
          tone="accent"
          destructive={false}
          title="Mark as shipped?"
          description="The buyer will be notified that the item is on its way."
          pending={move.isPending}
          onConfirm={async () => { await move.mutateAsync("ship") }}
        />
      ) : null}
      {order.status === "shipped" ? (
        <ConfirmIconAction
          label="Mark as delivered"
          icon={<PackageCheck aria-hidden="true" />}
          tone="accent"
          destructive={false}
          title="Mark as delivered?"
          description="Confirm that the item reached the buyer."
          pending={move.isPending}
          onConfirm={async () => { await move.mutateAsync("deliver") }}
        />
      ) : null}
      <OrderDialog
        order={order}
        open={open}
        onOpenChange={setOpen}
        title={`Sale ${shortOrderId(order._id)}`}
        description="Who bought it and where it goes."
      />
    </div>
  )
}
