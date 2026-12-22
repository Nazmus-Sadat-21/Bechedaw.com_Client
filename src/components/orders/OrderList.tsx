"use client"

import * as React from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { DataTable } from "@/components/dashboard/DataTable"
import { orderColumns } from "@/components/orders/orderColumns"
import { humanizeStatus } from "@/components/shared/StatusBadge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { orderService } from "@/services/orders"
import type { OrderStatus } from "@/types"

const statuses = ["", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"]

export function OrderList({ basePath, browseHref = "/listings" }: { basePath: string; browseHref?: string }) {
  const [page, setPage] = React.useState(1)
  const [status, setStatus] = React.useState("")

  const query = useQuery({
    queryKey: ["orders", "mine", { page, status }],
    queryFn: () => orderService.listMine({ page, limit: 10, status: (status || undefined) as OrderStatus | undefined }),
  })

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Filter by order status" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {statuses.map((value) => (
          <button
            key={value || "all"}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value)
              setPage(1)
            }}
            className={cn(
              "h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
              status === value
                ? "border-graphite bg-graphite text-bone"
                : "border-bone-300 bg-bone-50 text-graphite-muted hover:border-graphite hover:text-graphite"
            )}
          >
            {value ? humanizeStatus(value) : "All"}
          </button>
        ))}
      </div>
      <DataTable
        columns={orderColumns(basePath)}
        rows={query.data?.data}
        rowKey={(o) => o._id}
        isLoading={query.isPending}
        isError={query.isError}
        onRetry={() => query.refetch()}
        emptyTitle={status ? `No ${status} orders` : "No orders yet"}
        emptyDescription={status ? "Try another status." : "Orders you place will show up here."}
        emptyAction={<Link href={browseHref} className={cn(buttonVariants(), "rounded-full")}>Browse listings</Link>}
        meta={query.data?.meta}
        onPageChange={setPage}
      />
    </div>
  )
}
