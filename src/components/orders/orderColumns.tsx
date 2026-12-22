import type { Column } from "@/components/dashboard/DataTable"
import { ItemCell } from "@/components/dashboard/ItemCell"
import { OrderRowActions } from "@/components/orders/OrderRowActions"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import type { Order } from "@/types"

export function orderColumns(basePath: string): Column<Order>[] {
  return [
    {
      header: "Item",
      primary: true,
      cell: (o) => (
        <ItemCell image={o.listing?.images?.[0]} title={o.listing?.title ?? "Removed listing"} detail={shortOrderId(o._id)} />
      ),
    },
    { header: "Amount", cell: (o) => <span className="font-display text-base font-bold tabular-nums">{formatCurrency(o.amount)}</span> },
    { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} kind="payment" /> },
    { header: "Status", cell: (o) => <StatusBadge status={o.status} kind="order" /> },
    { header: "Date", cell: (o) => <span className="text-graphite-muted">{formatDate(o.createdAt)}</span> },
    { header: "Actions", cell: (o) => <OrderRowActions order={o} href={`${basePath}/${o._id}`} /> },
  ]
}
