"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Wallet } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { StatCard } from "@/components/dashboard/StatCard"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { adminService } from "@/services/admin"
import type { Payment } from "@/types"

const columns: Column<Payment>[] = [
  { header: "Transaction", cell: (p) => <span className="font-mono text-xs">{p.transactionId}</span> },
  { header: "Order", cell: (p) => <span className="font-mono text-xs">{shortOrderId(p.orderId)}</span> },
  { header: "Buyer", cell: (p) => <span className="text-xs">{p.buyer?.name ?? "—"}</span> },
  { header: "Seller", cell: (p) => <span className="text-xs">{p.seller?.name ?? "—"}</span> },
  { header: "Amount", cell: (p) => <span className="font-mono">{formatCurrency(p.amount)}</span> },
  { header: "Method", cell: (p) => <span className="capitalize">{p.method}</span> },
  { header: "Status", cell: (p) => <StatusBadge status={p.status} kind="transaction" /> },
  { header: "Date", cell: (p) => <span className="whitespace-nowrap text-xs">{formatDate(p.createdAt)}</span> },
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total revenue" value={formatCurrency(stats.data?.totals.revenue ?? 0)} icon={<Wallet className="size-4" />} loading={stats.isPending} />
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
