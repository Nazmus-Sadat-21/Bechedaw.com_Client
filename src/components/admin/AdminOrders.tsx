"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Eye, RotateCcw, X } from "lucide-react"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { OrderDialog } from "@/components/orders/OrderDialog"
import { saleInfoColumns } from "@/components/seller/SalesTable"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { ConfirmIconAction } from "@/components/shared/ConfirmIconAction"
import { IconAction } from "@/components/shared/IconAction"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCurrency, shortOrderId } from "@/lib/format"
import { adminService } from "@/services/admin"
import type { Order } from "@/types"

const orderStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function AdminOrders() {
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [paymentStatus, setPaymentStatus] = React.useState("")
  const [date, setDate] = React.useState("")
  const [sort, setSort] = React.useState<"newest" | "oldest">("newest")
  const [selected, setSelected] = React.useState<Order | null>(null)

  const query = useQuery({
    queryKey: ["admin", "orders", { page, search, status, paymentStatus, date, sort }],
    queryFn: () =>
      adminService.getOrders({
        page, limit: 10,
        search: search || undefined, status: status || undefined, paymentStatus: paymentStatus || undefined,
        date: date || undefined, sort,
      }),
  })
  const refund = useAdminMutation((id: string) => adminService.refundOrder(id), "Order refunded")
  const canRefund = (o: Order) => o.paymentStatus === "paid" && o.status !== "refunded"

  const refundText = (o: Order) => ({
    title: "Refund this order?",
    description: `${formatCurrency(o.amount)} will be refunded to the buyer.`,
    confirmLabel: "Refund order",
    pending: refund.isPending,
    onConfirm: async () => { await refund.mutateAsync(o._id); setSelected(null) },
  })

  const columns: Column<Order>[] = [
    ...saleInfoColumns,
    {
      header: "Actions",
      cell: (o) => (
        <div className="flex items-center gap-1.5">
          <IconAction label="View order" icon={<Eye aria-hidden="true" />} onClick={() => setSelected(o)} />
          {canRefund(o) ? (
            <ConfirmIconAction label="Refund order" icon={<RotateCcw aria-hidden="true" />} tone="danger" {...refundText(o)} />
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        search={search}
        onSearch={(v) => { setSearch(v); setPage(1) }}
        placeholder="Order id, buyer name or email"
        selects={[
          { key: "status", label: "Order status", value: status, onChange: (v) => { setStatus(v); setPage(1) }, options: [{ value: "", label: "All order statuses" }, ...orderStatuses.map((s) => ({ value: s, label: cap(s) }))] },
          { key: "payment", label: "Payment status", value: paymentStatus, onChange: (v) => { setPaymentStatus(v); setPage(1) }, options: [{ value: "", label: "All payments" }, ...["unpaid", "paid", "failed", "refunded"].map((s) => ({ value: s, label: cap(s) }))] },
          {
            key: "sort", label: "Sort by date", value: sort,
            onChange: (v) => { setSort(v as "newest" | "oldest"); setPage(1) },
            options: [{ value: "newest", label: "Newest first" }, { value: "oldest", label: "Oldest first" }],
          },
        ]}
      >
        <div className="flex items-center gap-1.5">
          <Input
            type="date"
            aria-label="Filter by date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setPage(1) }}
            className="h-11 w-40 rounded-full px-4"
          />
          {date ? (
            <Button variant="ghost" size="icon" aria-label="Clear date filter" className="rounded-full shadow-none" onClick={() => { setDate(""); setPage(1) }}>
              <X aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </FilterBar>
      <DataTable columns={columns} rows={query.data?.data} rowKey={(o) => o._id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No orders found" meta={query.data?.meta} onPageChange={setPage} />

      {selected ? (
        <OrderDialog
          order={selected}
          open
          onOpenChange={(open) => !open && setSelected(null)}
          title={`Order ${shortOrderId(selected._id)}`}
          description="Buyer, seller, delivery and progress."
          showParties
          footer={
            canRefund(selected) ? (
              <ConfirmDialog
                trigger={<><RotateCcw aria-hidden="true" /> Refund order</>}
                triggerSize="lg"
                triggerClassName="w-fit rounded-full shadow-none"
                {...refundText(selected)}
              />
            ) : null
          }
        />
      ) : null}
    </div>
  )
}
