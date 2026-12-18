"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { Rating } from "@/components/shared/Rating"
import { formatDate } from "@/lib/format"
import { adminService } from "@/services/admin"
import type { Review } from "@/types"

export function AdminReviews() {
  const [page, setPage] = React.useState(1)
  const query = useQuery({
    queryKey: ["admin", "reviews", page],
    queryFn: () => adminService.getReviews({ page, limit: 10 }),
  })
  const remove = useAdminMutation((id: string) => adminService.deleteReview(id), "Review removed")

  const columns: Column<Review>[] = [
    { header: "Reviewer", cell: (r) => <span className="font-medium">{r.reviewer?.name ?? "—"}</span> },
    { header: "Listing", cell: (r) => <span className="line-clamp-1 max-w-40 text-xs">{r.listing?.title ?? "—"}</span> },
    { header: "Rating", cell: (r) => <Rating value={r.rating} size="sm" /> },
    { header: "Comment", cell: (r) => <span className="line-clamp-2 max-w-72 text-xs">{r.comment}</span> },
    { header: "Date", cell: (r) => <span className="whitespace-nowrap text-xs">{formatDate(r.createdAt)}</span> },
    {
      header: "Actions",
      cell: (r) => (
        <ConfirmDialog
          trigger="Remove"
          triggerSize="sm"
          title="Remove this review?"
          description="The review will be permanently deleted."
          confirmLabel="Remove"
          pending={remove.isPending}
          onConfirm={async () => { await remove.mutateAsync(r._id) }}
        />
      ),
    },
  ]

  return (
    <DataTable columns={columns} rows={query.data?.data} rowKey={(r) => r._id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No reviews" meta={query.data?.meta} onPageChange={setPage} />
  )
}
