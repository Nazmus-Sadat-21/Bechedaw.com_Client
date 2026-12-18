"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { buttonVariants } from "@/components/ui/button"
import { apiError } from "@/lib/api"
import { formatCurrency, formatDate } from "@/lib/format"
import { sellerService } from "@/services/seller"
import type { Listing, ListingStatus } from "@/types"

const statuses = ["", "pending", "approved", "active", "rejected", "sold"]

export function SellerListings() {
  const queryClient = useQueryClient()
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")

  const query = useQuery({
    queryKey: ["seller", "listings", { page, search, status }],
    queryFn: () =>
      sellerService.getListings({ page, limit: 10, search: search || undefined, status: (status || undefined) as ListingStatus | undefined }),
  })
  const remove = useMutation({
    mutationFn: (id: string) => sellerService.deleteListing(id),
    onSuccess: () => {
      toast.success("Listing deleted")
      queryClient.invalidateQueries({ queryKey: ["seller"] })
    },
    onError: (e) => toast.error(apiError(e)),
  })

  const columns: Column<Listing>[] = [
    {
      header: "Listing",
      cell: (l) => (
        <div className="flex items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-bone-200">
            {l.images?.[0] ? <Image src={l.images[0]} alt="" fill sizes="48px" className="object-cover" /> : null}
          </div>
          <span className="line-clamp-2 max-w-52 font-medium">{l.title}</span>
        </div>
      ),
    },
    { header: "Price", cell: (l) => <span className="font-mono">{formatCurrency(l.price)}</span> },
    { header: "Status", cell: (l) => <StatusBadge status={l.status} kind="listing" /> },
    { header: "Views", cell: (l) => <span className="font-mono">{l.views}</span> },
    { header: "Created", cell: (l) => <span className="whitespace-nowrap text-xs">{formatDate(l.createdAt)}</span> },
    {
      header: "Actions",
      cell: (l) => (
        <div className="flex gap-2">
          <Link href={`/dashboard/seller/listings/${l._id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <Pencil aria-hidden="true" /> Edit
          </Link>
          <ConfirmDialog
            trigger={<><Trash2 aria-hidden="true" /> Delete</>}
            triggerSize="sm"
            title="Delete this listing?"
            description="Existing orders will not be affected."
            confirmLabel="Delete"
            pending={remove.isPending}
            onConfirm={async () => { await remove.mutateAsync(l._id) }}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        search={search}
        onSearch={(v) => { setSearch(v); setPage(1) }}
        placeholder="Search your listings"
        selects={[
          {
            key: "status",
            label: "Filter by status",
            value: status,
            onChange: (v) => { setStatus(v); setPage(1) },
            options: statuses.map((s) => ({ value: s, label: s ? s.charAt(0).toUpperCase() + s.slice(1) : "All statuses" })),
          },
        ]}
      />
      <DataTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(l) => l._id}
        isLoading={query.isPending}
        isError={query.isError}
        onRetry={() => query.refetch()}
        emptyTitle="No listings found"
        emptyDescription="Create your first listing to start selling."
        emptyAction={<Link href="/dashboard/seller/listings/create" className={buttonVariants()}><Plus aria-hidden="true" /> Create listing</Link>}
        meta={query.data?.meta}
        onPageChange={setPage}
      />
    </div>
  )
}
