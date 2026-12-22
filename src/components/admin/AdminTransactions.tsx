"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Package, ReceiptText, Wallet } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ItemCell } from "@/components/dashboard/ItemCell"
import { StatCard } from "@/components/dashboard/StatCard"
import { IconAction } from "@/components/shared/IconAction"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { adminService } from "@/services/admin"
import type { Payment } from "@/types"

const columns: Column<Payment>[] = [
  {
    header: "Transaction",
    primary: true,
    cell: (p) => (
      <ItemCell
        image={p.order?.listingSnapshot?.image}
        title={p.order?.listingSnapshot?.title ?? `Order ${shortOrderId(p.orderId)}`}
        detail={<span className="break-all">{p.transactionId}</span>}
      />
    ),
  },
  {
    header: "Paid by",
    cell: (p) => (
      <span className="block @max-4xl:text-right">
        <span className="block font-semibold">{p.buyer?.name ?? p.order?.shippingAddress?.fullName ?? "Unknown"}</span>
        <span className="block text-sm text-graphite-muted">Order {shortOrderId(p.orderId)}</span>
      </span>
    ),
  },
  { header: "Amount", cell: (p) => <span className="font-display text-base font-bold tabular-nums">{formatCurrency(p.amount)}</span> },
  { header: "Method", cell: (p) => <span className="capitalize">{p.method}</span> },
  { header: "Status", cell: (p) => <StatusBadge status={p.status} kind="transaction" /> },
  { header: "Date", cell: (p) => <span className="text-graphite-muted">{formatDate(p.createdAt)}</span> },
  {
    header: "Actions",
    cell: (p) => {
      const receipt = p.gatewayResponse?.receiptUrl
      return receipt?.startsWith("https://") ? (
        <IconAction
          label="Open receipt"
          icon={<ReceiptText aria-hidden="true" />}
          onClick={() => window.open(receipt, "_blank", "noopener")}
        />
      ) : (
        <span className="text-sm text-graphite-muted">No receipt</span>
      )
    },
  },
]

export function AdminTransactions() {
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")

  const stats = useQuery({ queryKey: ["admin", "stats"], queryFn: async () => (await adminService.getStats()).data })
  const query = useQuery({
    queryKey: ["admin", "transactions", { page, search, status }],
    queryFn: () => adminService.getTransactions({ page, limit: 10, search: search || undefined, status: status || undefined }),
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard highlight label="Total revenue" value={formatCurrency(stats.data?.totals.revenue ?? 0)} icon={<Wallet />} loading={stats.isPending} />
        <StatCard label="Orders" value={stats.data?.totals.orders ?? 0} icon={<Package />} loading={stats.isPending} />
      </div>
      <FilterBar
        search={search}
        onSearch={(v) => { setSearch(v); setPage(1) }}
        placeholder="Transaction or order id"
        selects={[{
          key: "status", label: "Filter by status", value: status,
          onChange: (v) => { setStatus(v); setPage(1) },
          options: [{ value: "", label: "All statuses" }, ...["pending", "paid", "failed", "refunded"].map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))],
        }]}
      />
      <DataTable columns={columns} rows={query.data?.data} rowKey={(p) => p._id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No transactions found" meta={query.data?.meta} onPageChange={setPage} />
    </div>
  )
}
