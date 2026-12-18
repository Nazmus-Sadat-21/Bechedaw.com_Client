import Link from "next/link"

import type { Column } from "@/components/dashboard/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { buttonVariants } from "@/components/ui/button"
import { formatCurrency, formatDate, shortOrderId } from "@/lib/format"
import type { Order } from "@/types"

export function orderColumns(basePath: string): Column<Order>[] {
  return [
    { header: "Order", cell: (o) => <span className="font-mono text-xs">{shortOrderId(o._id)}</span> },
    { header: "Listing", cell: (o) => <span className="line-clamp-1 max-w-52 font-medium">{o.listing?.title ?? "Removed listing"}</span> },
    { header: "Amount", cell: (o) => <span className="font-mono">{formatCurrency(o.amount)}</span> },
    { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} kind="payment" /> },
    { header: "Status", cell: (o) => <StatusBadge status={o.status} kind="order" /> },
    { header: "Date", cell: (o) => <span className="whitespace-nowrap text-xs">{formatDate(o.createdAt)}</span> },
    {
      header: "",
      cell: (o) => (
        <Link href={`${basePath}/${o._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          View
        </Link>
      ),
    },
  ]
}
