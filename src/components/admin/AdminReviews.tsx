"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { PersonCell } from "@/components/dashboard/PersonCell"
import { ConfirmIconAction } from "@/components/shared/ConfirmIconAction"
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
    {
      header: "Reviewer",
      primary: true,
      cell: (r) => <PersonCell image={r.reviewer?.image} name={r.reviewer?.name ?? "Deleted account"} detail={formatDate(r.createdAt)} />,
    },
    { header: "Rating", cell: (r) => <Rating value={r.rating} /> },
    {
      header: "Review",
      cell: (r) => <span className="line-clamp-3 max-w-md whitespace-normal @max-4xl:text-right">{r.comment}</span>,
    },
    { header: "Seller", cell: (r) => <span className="font-semibold whitespace-normal">{r.seller?.businessName ?? r.seller?.name ?? "Deleted account"}</span> },
    {
      header: "Actions",
      cell: (r) => (
        <ConfirmIconAction
          label="Remove review"
          icon={<Trash2 aria-hidden="true" />}
          tone="danger"
          title="Remove this review?"
          description="The review will be permanently deleted."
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
