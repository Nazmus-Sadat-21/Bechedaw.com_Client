"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { OrderTimeline } from "@/components/dashboard/OrderTimeline"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import { adminService } from "@/services/admin"
import type { Order } from "@/types"

const orderStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function AdminOrders() {
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [paymentStatus, setPaymentStatus] = React.useState("")
  const [from, setFrom] = React.useState("")
  const [to, setTo] = React.useState("")
  const [selected, setSelected] = React.useState<Order | null>(null)

  const query = useQuery({
    queryKey: ["admin", "orders", { page, search, status, paymentStatus, from, to }],
    queryFn: () =>
      adminService.getOrders({
        page, limit: 10,
        search: search || undefined, status: status || undefined, paymentStatus: paymentStatus || undefined,
        from: from || undefined, to: to || undefined,
      }),
  })
  const refund = useAdminMutation((id: string) => adminService.refundOrder(id), "Order refunded")
  const canRefund = (o: Order) => o.paymentStatus === "paid" && o.status !== "refunded"

  function refundButton(o: Order) {
    return (
      <ConfirmDialog
        trigger="Refund"
        triggerSize="sm"
        title="Refund this order?"
        description={`${formatCurrency(o.amount)} will be refunded to the buyer.`}
        confirmLabel="Refund"
        pending={refund.isPending}
        onConfirm={async () => { await refund.mutateAsync(o._id); setSelected(null) }}
      />
    )
  }

  const columns: Column<Order>[] = [
    { header: "Order", cell: (o) => <span className="font-mono text-xs">{shortOrderId(o._id)}</span> },
    { header: "Listing", cell: (o) => <span className="line-clamp-1 max-w-44 font-medium">{o.listing?.title ?? "Removed listing"}</span> },
    { header: "Buyer", cell: (o) => <span className="text-xs">{o.buyer?.name ?? "—"}</span> },
    { header: "Amount", cell: (o) => <span className="font-mono">{formatCurrency(o.amount)}</span> },
    { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} kind="payment" /> },
    { header: "Status", cell: (o) => <StatusBadge status={o.status} kind="order" /> },
    { header: "Date", cell: (o) => <span className="whitespace-nowrap text-xs">{formatDate(o.createdAt)}</span> },
    {
      header: "Actions",
      cell: (o) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setSelected(o)}>Details</Button>
          {canRefund(o) ? refundButton(o) : null}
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
        ]}
      >
        <Input type="date" aria-label="From date" value={from} max={to || undefined} onChange={(e) => { setFrom(e.target.value); setPage(1) }} className="w-40" />
        <Input type="date" aria-label="To date" value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); setPage(1) }} className="w-40" />
      </FilterBar>
      <DataTable columns={columns} rows={query.data?.data} rowKey={(o) => o._id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No orders found" meta={query.data?.meta} onPageChange={setPage} />

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle>Order {shortOrderId(selected._id)}</SheetTitle>
                <SheetDescription>{selected.listing?.title}</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4 pb-4 text-sm">
                <div className="flex items-center gap-2">
                  <StatusBadge status={selected.status} kind="order" />
                  <StatusBadge status={selected.paymentStatus} kind="payment" />
                  <span className="font-mono font-bold">{formatCurrency(selected.amount)}</span>
                </div>
                <dl className="grid gap-2">
                  <div><dt className="text-graphite-muted">Buyer</dt><dd>{selected.buyer?.name} · {selected.buyer?.email}</dd></div>
                  <div><dt className="text-graphite-muted">Seller</dt><dd>{selected.seller?.businessName ?? selected.seller?.name ?? "—"}</dd></div>
                  <div><dt className="text-graphite-muted">Ship to</dt><dd>{selected.shippingAddress.fullName}, {selected.shippingAddress.phone}, {selected.shippingAddress.address}, {selected.shippingAddress.city}</dd></div>
                  <div><dt className="text-graphite-muted">Placed</dt><dd>{formatDate(selected.createdAt)}</dd></div>
                </dl>
                <OrderTimeline order={selected} />
                {canRefund(selected) ? <div>{refundButton(selected)}</div> : null}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}
