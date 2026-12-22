"use client"

import * as React from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { Check, Eye, Star, Trash2, X } from "lucide-react"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ItemCell } from "@/components/dashboard/ItemCell"
import { ConditionBadge } from "@/components/shared/ConditionBadge"
import { ConfirmIconAction } from "@/components/shared/ConfirmIconAction"
import { IconAction } from "@/components/shared/IconAction"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { SwingTag } from "@/components/shared/SwingTag"
import { Badge } from "@/components/ui/badge"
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
    (id: string) => adminService.setListingStatus(id, { status: "rejected", rejectionNote: note.trim() || undefined }),
    "Listing rejected"
  )
  return (
    <Dialog open={!!listing} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="rounded-3xl p-5 sm:p-7">
        <DialogHeader>
          <DialogTitle className="display-wide text-2xl font-extrabold">Reject listing</DialogTitle>
          <DialogDescription>{listing?.title}</DialogDescription>
        </DialogHeader>
        <Textarea
          aria-label="Reason for the seller"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="rounded-xl px-4 py-3"
          placeholder="Reason for the seller (optional)"
        />
        <DialogFooter>
          <Button variant="outline" size="lg" className="rounded-full shadow-none" onClick={onClose}>Cancel</Button>
          <Button
            variant="destructive"
            size="lg"
            className="rounded-full shadow-none"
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

interface ListingDialogProps {
  listing: Listing | null
  category?: string
  approving: boolean
  onApprove: (id: string) => Promise<void>
  onReject: (listing: Listing) => void
  onClose: () => void
}

/** Everything a buyer would see, so a listing can be judged before it goes live. */
function ListingDialog({ listing, category, approving, onApprove, onReject, onClose }: ListingDialogProps) {
  return (
    <Dialog open={!!listing} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:max-w-xl sm:p-7">
        {listing ? (
          <>
            <DialogHeader>
              <DialogTitle className="display-wide text-2xl font-extrabold">{listing.title}</DialogTitle>
              <DialogDescription>
                Listed by {listing.seller?.businessName ?? listing.seller?.name ?? "a deleted account"} on {formatDate(listing.createdAt)}
              </DialogDescription>
            </DialogHeader>
            <div className="relative flex snap-x gap-3 overflow-x-auto">
              {listing.images.map((image) => (
                <span key={image} className="relative aspect-[4/3] w-full shrink-0 snap-center overflow-hidden rounded-2xl bg-bone-200">
                  <Image src={image} alt="" fill sizes="36rem" className="object-cover" />
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SwingTag value={listing.price} className="mr-2 text-xl" />
              <StatusBadge status={listing.status} kind="listing" />
              <ConditionBadge condition={listing.condition} />
            </div>
            <p className="whitespace-pre-line">{listing.description}</p>
            {listing.status === "rejected" && listing.rejectionNote ? (
              <p className="rounded-2xl bg-danger/10 p-4">
                <span className="font-semibold">Reason for rejection:</span> {listing.rejectionNote}
              </p>
            ) : null}
            <p className="text-sm text-graphite-muted">
              {[category, listing.location].filter(Boolean).join(" in ")}, {listing.views} {listing.views === 1 ? "view" : "views"}
            </p>
            {listing.status === "pending" ? (
              <DialogFooter>
                <Button variant="outline" size="lg" className="rounded-full shadow-none" onClick={() => onReject(listing)}>Reject</Button>
                <Button size="lg" className="rounded-full" disabled={approving} onClick={() => void onApprove(listing._id)}>Approve listing</Button>
              </DialogFooter>
            ) : null}
          </>
        ) : null}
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
  const [viewing, setViewing] = React.useState<Listing | null>(null)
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

  const categoryNames = new Map((categories ?? []).map((c) => [c._id, c.name]))

  const columns: Column<Listing>[] = [
    {
      header: "Listing",
      primary: true,
      cell: (l) => <ItemCell image={l.images?.[0]} title={l.title} detail={l.seller?.businessName ?? l.seller?.name} />,
    },
    { header: "Category", cell: (l) => l.category?.name ?? categoryNames.get(l.categoryId) ?? "None" },
    { header: "Price", cell: (l) => <span className="font-display text-base font-bold tabular-nums">{formatCurrency(l.price)}</span> },
    {
      header: "Status",
      cell: (l) => (
        <div className="flex flex-wrap gap-1">
          <StatusBadge status={l.status} kind="listing" />
          {l.isFeatured ? (
            <Badge>
              <Star className="fill-current" aria-hidden="true" />
              Featured
            </Badge>
          ) : null}
        </div>
      ),
    },
    { header: "Added", cell: (l) => <span className="text-graphite-muted">{formatDate(l.createdAt)}</span> },
    {
      header: "Actions",
      cell: (l) => (
        <div className="flex items-center gap-1.5">
          <IconAction label="View listing" icon={<Eye aria-hidden="true" />} onClick={() => setViewing(l)} />
          {l.status === "pending" ? (
            <>
              <IconAction
                label="Approve listing"
                icon={<Check aria-hidden="true" />}
                tone="accent"
                disabled={approve.isPending}
                onClick={() => approve.mutate(l._id)}
              />
              <IconAction label="Reject listing" icon={<X aria-hidden="true" />} onClick={() => setRejecting(l)} />
            </>
          ) : null}
          {l.status === "approved" || l.status === "active" ? (
            <IconAction
              label={l.isFeatured ? "Stop featuring" : "Feature on home page"}
              icon={<Star className={l.isFeatured ? "fill-current" : undefined} aria-hidden="true" />}
              tone={l.isFeatured ? "accent" : undefined}
              disabled={feature.isPending}
              onClick={() => feature.mutate({ id: l._id, value: !l.isFeatured })}
            />
          ) : null}
          <ConfirmIconAction
            label="Remove listing"
            icon={<Trash2 aria-hidden="true" />}
            tone="danger"
            title={`Remove "${l.title}"?`}
            description="It will be taken off the marketplace. Existing orders are not affected."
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
      <ListingDialog
        listing={viewing}
        category={viewing ? categoryNames.get(viewing.categoryId) : undefined}
        approving={approve.isPending}
        onApprove={async (id) => { await approve.mutateAsync(id); setViewing(null) }}
        onReject={(listing) => { setViewing(null); setRejecting(listing) }}
        onClose={() => setViewing(null)}
      />
      <RejectDialog listing={rejecting} onClose={() => setRejecting(null)} />
    </div>
  )
}
