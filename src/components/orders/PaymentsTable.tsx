"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { CreditCard, Eye, ReceiptText } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { IconAction } from "@/components/shared/IconAction"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { useOrderActions } from "@/hooks/useOrderActions"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { paymentService } from "@/services/payments"
import { sellerService } from "@/services/seller"
import type { Payment } from "@/types"

function PaymentActions({ payment, ordersPath }: { payment: Payment; ordersPath?: string }) {
  const { receipt } = useOrderActions(payment.orderId)
  return (
    <div className="flex items-center gap-1.5">
      {ordersPath ? (
        <IconAction label="View order" icon={<Eye aria-hidden="true" />} href={`${ordersPath}/${payment.orderId}`} />
      ) : null}
      {payment.status === "paid" ? (
        <IconAction
          label="Open receipt"
          icon={<ReceiptText aria-hidden="true" />}
          onClick={() => receipt.mutate()}
          disabled={receipt.isPending}
        />
      ) : null}
    </div>
  )
}

const paymentColumns = (ordersPath?: string): Column<Payment>[] => [
  {
    header: "Payment",
    primary: true,
    cell: (p) => (
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-paper dark:bg-bone-300">
          <CreditCard className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-base font-bold">Order {shortOrderId(p.orderId)}</span>
          <span className="block truncate text-sm text-graphite-muted">{p.transactionId}</span>
        </span>
      </div>
    ),
  },
  { header: "Amount", cell: (p) => <span className="font-display text-base font-bold tabular-nums">{formatCurrency(p.amount)}</span> },
  { header: "Method", cell: (p) => <span className="capitalize">{p.method}</span> },
  { header: "Status", cell: (p) => <StatusBadge status={p.status} kind="transaction" /> },
  { header: "Date", cell: (p) => <span className="text-graphite-muted">{formatDate(p.createdAt)}</span> },
  { header: "Actions", cell: (p) => <PaymentActions payment={p} ordersPath={ordersPath} /> },
]

export function PaymentsTable({
  source = "mine",
  ordersPath,
}: {
  source?: "mine" | "seller"
  /** Adds a link to each payment's order. */
  ordersPath?: string
}) {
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
      columns={paymentColumns(ordersPath)}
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
