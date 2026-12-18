"use client"

import * as React from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { apiError } from "@/lib/api"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { orderService } from "@/services/orders"
import { sellerService } from "@/services/seller"
import type { Order } from "@/types"

export function salesColumns(actions?: Column<Order>): Column<Order>[] {
  const base: Column<Order>[] = [
    { header: "Order", cell: (o) => <span className="font-mono text-xs">{shortOrderId(o._id)}</span> },
    { header: "Buyer", cell: (o) => <span className="font-medium">{o.buyer?.name ?? o.shippingAddress?.fullName}</span> },
    { header: "Phone", cell: (o) => <span className="font-mono text-xs">{o.buyer?.phone ?? o.shippingAddress?.phone}</span> },
    {
      header: "Shipping address",
      cell: (o) => <span className="line-clamp-2 max-w-48 text-xs">{o.shippingAddress?.address}, {o.shippingAddress?.city}</span>,
    },
    { header: "Amount", cell: (o) => <span className="font-mono">{formatCurrency(o.amount)}</span> },
    { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} kind="payment" /> },
    { header: "Status", cell: (o) => <StatusBadge status={o.status} kind="order" /> },
    { header: "Date", cell: (o) => <span className="whitespace-nowrap text-xs">{formatDate(o.createdAt)}</span> },
  ]
  return actions ? [...base, actions] : base
}

export function SalesTable() {
  const queryClient = useQueryClient()
  const [page, setPage] = React.useState(1)
  const query = useQuery({
    queryKey: ["seller", "sales", page],
    queryFn: () => sellerService.getSales({ page, limit: 10 }),
  })
  const action = useMutation({
    mutationFn: ({ id, type }: { id: string; type: "ship" | "deliver" }) =>
      type === "ship" ? orderService.markShipped(id) : orderService.markDelivered(id),
    onSuccess: (_, { type }) => {
      toast.success(type === "ship" ? "Order marked as shipped" : "Order marked as delivered")
      queryClient.invalidateQueries({ queryKey: ["seller"] })
    },
    onError: (e) => toast.error(apiError(e)),
  })

  const actions: Column<Order> = {
    header: "Actions",
    cell: (o) =>
      o.status === "confirmed" ? (
        <ConfirmDialog
          trigger="Mark as Shipped"
          triggerSize="sm"
          destructive={false}
          title="Mark as shipped?"
          description="The buyer will be notified that the item is on its way."
          confirmLabel="Mark shipped"
          pending={action.isPending}
          onConfirm={async () => { await action.mutateAsync({ id: o._id, type: "ship" }) }}
        />
      ) : o.status === "shipped" ? (
        <ConfirmDialog
          trigger="Mark as Delivered"
          triggerSize="sm"
          destructive={false}
          title="Mark as delivered?"
          description="Confirm that the item reached the buyer."
          confirmLabel="Mark delivered"
          pending={action.isPending}
          onConfirm={async () => { await action.mutateAsync({ id: o._id, type: "deliver" }) }}
        />
      ) : (
        <span className="text-xs text-graphite-muted">—</span>
      ),
  }

  return (
    <DataTable
      columns={salesColumns(actions)}
      rows={query.data?.data}
      rowKey={(o) => o._id}
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => query.refetch()}
      emptyTitle="No sales yet"
      emptyDescription="Orders for your listings will appear here."
      meta={query.data?.meta}
      onPageChange={setPage}
    />
  )
}
