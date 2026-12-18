"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { paymentService } from "@/services/payments"
import { sellerService } from "@/services/seller"
import type { Payment } from "@/types"

const columns: Column<Payment>[] = [
  { header: "Transaction", cell: (p) => <span className="font-mono text-xs">{p.transactionId}</span> },
  { header: "Order", cell: (p) => <span className="font-mono text-xs">{shortOrderId(p.orderId)}</span> },
  { header: "Amount", cell: (p) => <span className="font-mono">{formatCurrency(p.amount)}</span> },
  { header: "Method", cell: (p) => <span className="capitalize">{p.method}</span> },
  { header: "Status", cell: (p) => <StatusBadge status={p.status} kind="transaction" /> },
  { header: "Date", cell: (p) => <span className="whitespace-nowrap text-xs">{formatDate(p.createdAt)}</span> },
]

export function PaymentsTable({ source = "mine" }: { source?: "mine" | "seller" }) {
  const [page, setPage] = React.useState(1)
  const query = useQuery({
    queryKey: ["payments", source, page],
    queryFn: async () => {
      if (source === "seller") return sellerService.getPayments({ page, limit: 10 })
      const res = await paymentService.listMine()
      return res
    },
  })
  return (
    <DataTable
      columns={columns}
      rows={query.data?.data}
      rowKey={(p) => p._id}
      isLoading={query.isPending}
      isError={query.isError}
      onRetry={() => query.refetch()}
      emptyTitle="No payments yet"
      emptyDescription="Your payment history will appear here."
      meta={query.data?.meta}
      onPageChange={setPage}
    />
  )
}
