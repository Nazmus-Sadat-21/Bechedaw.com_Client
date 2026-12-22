"use client"

import * as React from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { formatCurrency, formatDate } from "@/lib/format"
import { adminService } from "@/services/admin"
import type { SellerStatus, User } from "@/types"

function ReviewDialog({ seller, onClose }: { seller: User | null; onClose: () => void }) {
  const [note, setNote] = React.useState("")
  const { data, isPending } = useQuery({
    queryKey: ["admin", "applications", seller?.id],
    enabled: !!seller,
    queryFn: async () => (await adminService.getApplications({ limit: 100 })).data,
  })
  const application = data
    ?.filter((a) => a.userId === seller?.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const review = useAdminMutation(
    (status: "approved" | "rejected") => adminService.reviewApplication(application!._id, { status, note: note || undefined }),
    "Application reviewed"
  )

  async function decide(status: "approved" | "rejected") {
    await review.mutateAsync(status)
    setNote("")
    onClose()
  }

  return (
    <Dialog open={!!seller} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Review application</DialogTitle>
          <DialogDescription>{seller?.name} · {seller?.email}</DialogDescription>
        </DialogHeader>
        {isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : !application ? (
          <p className="text-sm text-graphite-muted">No application found for this seller.</p>
        ) : (
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex items-center gap-2"><StatusBadge status={application.status} kind="application" /><span className="text-xs text-graphite-muted">{formatDate(application.createdAt)}</span></div>
            <p><span className="font-semibold">Business:</span> {application.businessName}</p>
            <p>{application.businessDescription}</p>
            {application.nidOrDocument ? (
              <a href={application.nidOrDocument} target="_blank" rel="noreferrer" className="relative block aspect-video overflow-hidden rounded-lg border border-bone-300 bg-bone-200">
                <Image src={application.nidOrDocument} alt="Submitted document" fill sizes="480px" className="object-contain" />
              </a>
            ) : null}
            {application.status === "pending" ? (
              <Textarea
                aria-label="Note to the applicant"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note to the applicant (optional)"
                rows={3}
              />
            ) : application.reviewNote ? (
              <p><span className="font-semibold">Note:</span> {application.reviewNote}</p>
            ) : null}
          </div>
        )}
        {application?.status === "pending" ? (
          <DialogFooter>
            <Button variant="destructive" disabled={review.isPending} onClick={() => decide("rejected")}>Reject</Button>
            <Button disabled={review.isPending} onClick={() => decide("approved")}>Approve</Button>
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function SellerDetail({ seller, onClose }: { seller: User | null; onClose: () => void }) {
  const { data, isPending } = useQuery({
    queryKey: ["admin", "seller", seller?.id],
    enabled: !!seller,
    queryFn: async () => (await adminService.getSeller(seller!.id)).data as User & { listings: { _id: string; title: string; price: number; status: string }[]; sales?: { count: number; revenue: number } },
  })
  return (
    <Dialog open={!!seller} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{seller?.businessName ?? seller?.name}</DialogTitle>
          <DialogDescription>{seller?.email}</DialogDescription>
        </DialogHeader>
        {isPending ? <Skeleton className="h-32 w-full" /> : (
          <div className="flex flex-col gap-3 text-sm">
            {data?.sales ? <p><span className="font-semibold">Sales:</span> {data.sales.count} orders · {formatCurrency(data.sales.revenue)}</p> : null}
            <p className="font-semibold">Listings ({data?.listings?.length ?? 0})</p>
            <ul className="flex flex-col gap-1">
              {data?.listings?.map((l) => (
                <li key={l._id} className="flex items-center justify-between gap-2 rounded-md border border-bone-300 px-3 py-2">
                  <span className="line-clamp-1">{l.title}</span>
                  <span className="flex items-center gap-2"><span className="font-mono text-xs">{formatCurrency(l.price)}</span><StatusBadge status={l.status} kind="listing" /></span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function AdminSellers() {
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [reviewing, setReviewing] = React.useState<User | null>(null)
  const [viewing, setViewing] = React.useState<User | null>(null)

  const query = useQuery({
    queryKey: ["admin", "sellers", { page, search, status }],
    queryFn: () => adminService.getSellers({ page, limit: 10, search: search || undefined, sellerStatus: (status || undefined) as SellerStatus | undefined }),
  })
  const suspend = useAdminMutation(({ id, suspended }: { id: string; suspended: boolean }) => adminService.setSellerSuspended(id, suspended), "Seller updated")

  const columns: Column<User>[] = [
    { header: "Seller", cell: (u) => <div className="flex flex-col"><span className="font-medium">{u.name}</span><span className="text-xs text-graphite-muted">{u.email}</span></div> },
    { header: "Business", cell: (u) => <span className="line-clamp-1 max-w-40">{u.businessName ?? "—"}</span> },
    { header: "Status", cell: (u) => (<div className="flex gap-1"><StatusBadge status={u.sellerStatus ?? "pending"} kind="seller" />{u.isBanned ? <Badge variant="destructive">Suspended</Badge> : null}</div>) },
    { header: "Joined", cell: (u) => <span className="whitespace-nowrap text-xs">{formatDate(u.createdAt)}</span> },
    {
      header: "Actions",
      cell: (u) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setViewing(u)}>Details</Button>
          <Button variant="outline" size="sm" onClick={() => setReviewing(u)}>Review application</Button>
          <ConfirmDialog
            trigger={u.isBanned ? "Unsuspend" : "Suspend"}
            triggerSize="sm"
            destructive={!u.isBanned}
            title={u.isBanned ? `Unsuspend ${u.name}?` : `Suspend ${u.name}?`}
            description={u.isBanned ? "They will regain access." : "They will be signed out and cannot sell until unsuspended."}
            confirmLabel={u.isBanned ? "Unsuspend" : "Suspend"}
            pending={suspend.isPending}
            onConfirm={async () => { await suspend.mutateAsync({ id: u.id, suspended: !u.isBanned }) }}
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
        placeholder="Search sellers"
        selects={[{
          key: "status", label: "Filter by seller status", value: status,
          onChange: (v) => { setStatus(v); setPage(1) },
          options: [{ value: "", label: "All statuses" }, { value: "pending", label: "Pending" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }],
        }]}
      />
      <DataTable columns={columns} rows={query.data?.data} rowKey={(u) => u.id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No sellers found" meta={query.data?.meta} onPageChange={setPage} />
      <ReviewDialog seller={reviewing} onClose={() => setReviewing(null)} />
      <SellerDetail seller={viewing} onClose={() => setViewing(null)} />
    </div>
  )
}
