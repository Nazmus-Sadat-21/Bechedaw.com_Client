"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ListingForm } from "@/components/seller/ListingForm"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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
      cell: (l) => (
        <div className="flex items-center gap-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-bone-200">
            {l.images?.[0] ? <Image src={l.images[0]} alt="" fill sizes="48px" className="object-cover" /> : null}
          </div>
          <div className="min-w-0">
            <p className="line-clamp-2 max-w-52 font-medium">{l.title}</p>
            <p className="mt-0.5 text-xs text-graphite-muted sm:hidden">{formatCurrency(l.price)}</p>
          </div>
        </div>
      ),
    },
    { header: "Price", cell: (l) => <span className="font-mono">{formatCurrency(l.price)}</span>, className: "hidden sm:table-cell" },
    { header: "Status", cell: (l) => <StatusBadge status={l.status} kind="listing" /> },
    { header: "Views", cell: (l) => <span className="font-mono">{l.views}</span>, className: "hidden md:table-cell" },
    { header: "Created", cell: (l) => <span className="whitespace-nowrap text-xs">{formatDate(l.createdAt)}</span>, className: "hidden lg:table-cell" },
    {
      header: "Actions",
      className: "text-right",
      cell: (l) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditing(l)}>
            <Pencil aria-hidden="true" /> <span className="hidden sm:inline">Edit</span>
          </Button>
          <ConfirmDialog
            trigger={<><Trash2 aria-hidden="true" /> <span className="hidden sm:inline">Delete</span></>}
            triggerSize="sm"
            title="Delete this listing?"
            description="Existing orders will not be affected."
            confirmLabel="Delete"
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
      >
        <Link href="/dashboard/seller/listings/create" className={buttonVariants({ className: "w-full sm:w-auto" })}>
          <Plus aria-hidden="true" /> New listing
        </Link>
      </FilterBar>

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

      <Dialog open={!!editing} onOpenChange={(open) => { if (!open) setEditing(null) }}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-0 sm:max-w-2xl">
          <DialogHeader className="border-b border-bone-300 px-4 py-4 pr-12 sm:px-6">
            <DialogTitle className="font-display text-xl font-black tracking-[-0.02em]">Edit listing</DialogTitle>
            <DialogDescription>
              Update your listing details. Changes to a live listing may require admin approval again.
            </DialogDescription>
          </DialogHeader>
          <div className="px-4 py-4 sm:px-6 sm:py-5">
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
