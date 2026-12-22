"use client"

import * as React from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency, formatDate } from "@/lib/format"
import { adminService, type AdminListingQuery } from "@/services/admin"
import { publicService } from "@/services/public"
import type { Listing, ListingStatus } from "@/types"

function RejectDialog({ listing, onClose }: { listing: Listing | null; onClose: () => void }) {
  const [note, setNote] = React.useState("")
  const reject = useAdminMutation(
    (id: string) => adminService.setListingStatus(id, { status: "rejected", note: note || undefined }),
    "Listing rejected"
  )
  return (
    <Dialog open={!!listing} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject listing</DialogTitle>
          <DialogDescription>{listing?.title}</DialogDescription>
        </DialogHeader>
        <Textarea
          aria-label="Reason for the seller"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Reason for the seller (optional)"
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            variant="destructive"
            disabled={reject.isPending}
            onClick={async () => {
              if (!listing) return
              await reject.mutateAsync(listing._id)
              setNote("")
              onClose()
            }}
          >
            Reject listing
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function AdminListings() {
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [category, setCategory] = React.useState("")
  const [sort, setSort] = React.useState("newest")
  const [rejecting, setRejecting] = React.useState<Listing | null>(null)

  const { data: categories } = useQuery({
    queryKey: ["categories", "all"],
    queryFn: async () => (await publicService.getCategories(false)).data,
  })
  const query = useQuery({
    queryKey: ["admin", "listings", { page, search, status, category, sort }],
    queryFn: () =>
      adminService.getListings({
        page, limit: 10,
        search: search || undefined,
        status: (status || undefined) as ListingStatus | undefined,
        category: category || undefined,
        sort: sort as AdminListingQuery["sort"],
      }),
  })
  const approve = useAdminMutation((id: string) => adminService.setListingStatus(id, { status: "approved" }), "Listing approved")
  const feature = useAdminMutation(({ id, value }: { id: string; value: boolean }) => adminService.setFeatured(id, value), "Listing updated")
  const remove = useAdminMutation((id: string) => adminService.deleteListing(id), "Listing removed")

  const columns: Column<Listing>[] = [
    {
      header: "Listing",
      cell: (l) => (
        <div className="flex items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-bone-200">
            {l.images?.[0] ? <Image src={l.images[0]} alt="" fill sizes="48px" className="object-cover" /> : null}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="line-clamp-1 max-w-48 font-medium">{l.title}</span>
            <span className="text-xs text-graphite-muted">{l.seller?.businessName ?? l.seller?.name}</span>
          </div>
        </div>
      ),
    },
    { header: "Category", cell: (l) => <span className="text-xs">{l.category?.name ?? "—"}</span> },
    { header: "Price", cell: (l) => <span className="font-mono">{formatCurrency(l.price)}</span> },
    { header: "Status", cell: (l) => <div className="flex gap-1"><StatusBadge status={l.status} kind="listing" />{l.isFeatured ? <StatusBadge status="featured" label="Featured" /> : null}</div> },
    { header: "Created", cell: (l) => <span className="whitespace-nowrap text-xs">{formatDate(l.createdAt)}</span> },
    {
      header: "Actions",
      cell: (l) => (
        <div className="flex flex-wrap gap-2">
          {l.status === "pending" ? (
            <>
              <Button size="sm" disabled={approve.isPending} onClick={() => approve.mutate(l._id)}>Approve</Button>
              <Button size="sm" variant="outline" onClick={() => setRejecting(l)}>Reject</Button>
            </>
          ) : null}
          {l.status === "approved" || l.status === "active" ? (
            <Button size="sm" variant="outline" disabled={feature.isPending} onClick={() => feature.mutate({ id: l._id, value: !l.isFeatured })}>
              {l.isFeatured ? "Unfeature" : "Feature"}
            </Button>
          ) : null}
          <ConfirmDialog
            trigger="Remove"
            triggerSize="sm"
            title="Remove this listing?"
            description="It will be taken off the marketplace. Existing orders are not affected."
            confirmLabel="Remove"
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
        placeholder="Search listings"
        selects={[
          {
            key: "status", label: "Filter by status", value: status,
            onChange: (v) => { setStatus(v); setPage(1) },
            options: [{ value: "", label: "All statuses" }, ...["pending", "approved", "rejected", "sold"].map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))],
          },
          {
            key: "category", label: "Filter by category", value: category,
            onChange: (v) => { setCategory(v); setPage(1) },
            options: [{ value: "", label: "All categories" }, ...(categories ?? []).map((c) => ({ value: c._id, label: c.name }))],
          },
          {
            key: "sort", label: "Sort", value: sort,
            onChange: (v) => { setSort(v); setPage(1) },
            options: [{ value: "newest", label: "Newest" }, { value: "price_asc", label: "Price low to high" }, { value: "price_desc", label: "Price high to low" }],
          },
        ]}
      />
      <DataTable columns={columns} rows={query.data?.data} rowKey={(l) => l._id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No listings found" meta={query.data?.meta} onPageChange={setPage} />
      <RejectDialog listing={rejecting} onClose={() => setRejecting(null)} />
    </div>
  )
}
