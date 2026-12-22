"use client"

import * as React from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ChartNoAxesColumn, Eye, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { ItemCell } from "@/components/dashboard/ItemCell"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ListingForm } from "@/components/seller/ListingForm"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { IconAction, iconActionClass } from "@/components/shared/IconAction"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { apiError } from "@/lib/api"
import { formatCurrency, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { sellerService } from "@/services/seller"
import type { Listing, ListingStatus } from "@/types"

const statuses = ["", "pending", "approved", "rejected", "sold"]

export function SellerListings() {
  const queryClient = useQueryClient()
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [editing, setEditing] = React.useState<Listing | null>(null)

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
      primary: true,
      cell: (l) => <ItemCell image={l.images?.[0]} title={l.title} detail={`Added ${formatDate(l.createdAt)}`} />,
    },
    { header: "Price", cell: (l) => <span className="font-display text-base font-bold tabular-nums">{formatCurrency(l.price)}</span> },
    { header: "Status", cell: (l) => (
        <span className="block @max-4xl:text-right">
          <StatusBadge status={l.status} kind="listing" />
          {l.status === "rejected" && l.rejectionNote ? (
            <span className="mt-1 block max-w-56 text-sm whitespace-normal text-graphite-muted">{l.rejectionNote}</span>
          ) : null}
        </span>
      ),
    },
    {
      header: "Views",
      cell: (l) => (
        <span className="inline-flex items-center gap-1.5 text-graphite-muted tabular-nums">
          <ChartNoAxesColumn className="size-4" aria-hidden="true" />
          {l.views}
        </span>
      ),
    },
    {
      header: "Actions",
      cell: (l) => (
        <div className="flex items-center gap-1.5">
          {/* Only live listings have a public page, and the API refuses edits to sold ones. */}
          {l.status === "approved" || l.status === "active" ? (
            <IconAction label="View in shop" icon={<Eye aria-hidden="true" />} href={`/listings/${l._id}`} />
          ) : null}
          {l.status !== "sold" ? (
            <IconAction label="Edit listing" icon={<Pencil aria-hidden="true" />} onClick={() => setEditing(l)} />
          ) : null}
          <ConfirmDialog
            trigger={<Trash2 aria-hidden="true" />}
            triggerVariant="ghost"
            triggerSize="icon"
            triggerLabel="Delete listing"
            triggerClassName={iconActionClass("danger")}
            title={`Delete "${l.title}"?`}
            description="It disappears from the shop. Existing orders will not be affected."
            confirmLabel="Delete listing"
            pending={remove.isPending && remove.variables === l._id}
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
        emptyAction={<Link href="/dashboard/seller/listings/create" className={cn(buttonVariants(), "rounded-full")}><Plus aria-hidden="true" /> Create listing</Link>}
        meta={query.data?.meta}
        onPageChange={setPage}
      />

      <Dialog open={!!editing} onOpenChange={(open) => { if (!open) setEditing(null) }}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-dashed border-bone-300 px-5 py-5 pr-12 sm:px-7">
            <DialogTitle className="display-wide text-2xl font-extrabold">Edit listing</DialogTitle>
            <DialogDescription>
              Update your listing details. Changes to a live listing may require admin approval again.
            </DialogDescription>
          </DialogHeader>
          <div className="px-5 pb-5 sm:px-7 sm:pb-7">
            {editing ? (
              <ListingForm
                key={editing._id}
                listing={editing}
                onDone={() => {
                  setEditing(null)
                  void queryClient.invalidateQueries({ queryKey: ["seller", "listings"] })
                }}
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
