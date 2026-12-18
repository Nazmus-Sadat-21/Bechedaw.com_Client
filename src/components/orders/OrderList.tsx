"use client"

import * as React from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { DataTable } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { orderColumns } from "@/components/orders/orderColumns"
import { buttonVariants } from "@/components/ui/button"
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
      <FilterBar
        selects={[
          {
            key: "status",
            label: "Filter by order status",
            value: status,
            onChange: (value) => {
              setStatus(value)
              setPage(1)
            },
            options: statuses.map((s) => ({ value: s, label: s ? s.charAt(0).toUpperCase() + s.slice(1) : "All statuses" })),
          },
        ]}
      />
      <DataTable
        columns={orderColumns(basePath)}
        rows={query.data?.data}
        rowKey={(o) => o._id}
        isLoading={query.isPending}
        isError={query.isError}
        onRetry={() => query.refetch()}
        emptyTitle="No orders yet"
        emptyDescription="Orders you place will show up here."
        emptyAction={<Link href={browseHref} className={buttonVariants()}>Browse listings</Link>}
        meta={query.data?.meta}
        onPageChange={setPage}
      />
    </div>
  )
}
