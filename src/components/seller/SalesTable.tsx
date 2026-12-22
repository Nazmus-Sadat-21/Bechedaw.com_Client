"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { ItemCell } from "@/components/dashboard/ItemCell"
import { SaleActions } from "@/components/seller/SaleActions"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { sellerService } from "@/services/seller"
import type { Order } from "@/types"

/** Sale details without seller actions, also used on the admin user page. */
export const saleInfoColumns: Column<Order>[] = [
  {
    header: "Item",
    primary: true,
    cell: (o) => <ItemCell image={o.listing.images?.[0]} title={o.listing.title} detail={shortOrderId(o._id)} />,
  },
  {
    header: "Buyer",
    cell: (o) => (
      <span className="block min-w-0 @max-4xl:text-right">
        <span className="block font-semibold">{o.shippingAddress?.fullName ?? o.buyer?.name}</span>
        <span className="block text-sm text-graphite-muted">{o.shippingAddress?.city}</span>
      </span>
    ),
  },
  { header: "Amount", cell: (o) => <span className="font-display text-base font-bold tabular-nums">{formatCurrency(o.amount)}</span> },
  { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} kind="payment" /> },
  { header: "Status", cell: (o) => <StatusBadge status={o.status} kind="order" /> },
  { header: "Date", cell: (o) => <span className="text-graphite-muted">{formatDate(o.createdAt)}</span> },
]

export const salesColumns: Column<Order>[] = [
  ...saleInfoColumns,
  { header: "Actions", cell: (o) => <SaleActions order={o} /> },
]

export function SalesTable() {
  const [page, setPage] = React.useState(1)
  const query = useQuery({
    queryKey: ["seller", "sales", page],
    queryFn: () => sellerService.getSales({ page, limit: 10 }),
  })

  return (
    <DataTable
      columns={salesColumns}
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
