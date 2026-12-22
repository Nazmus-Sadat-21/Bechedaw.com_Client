"use client"

import * as React from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { Ban, Eye, FileCheck2, ShieldCheck } from "lucide-react"

import { AccountBadge } from "@/components/admin/user-badges"
import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ItemCell } from "@/components/dashboard/ItemCell"
import { PersonCell } from "@/components/dashboard/PersonCell"
import { ConfirmIconAction } from "@/components/shared/ConfirmIconAction"
import { IconAction } from "@/components/shared/IconAction"
import { StatusBadge } from "@/components/shared/StatusBadge"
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
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:max-w-xl sm:p-7">
        <DialogHeader>
          <DialogTitle className="display-wide text-2xl font-extrabold">Review application</DialogTitle>
          <DialogDescription>{seller?.name}, {seller?.email}</DialogDescription>
        </DialogHeader>
        {isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : !application ? (
          <p className="text-sm text-graphite-muted">No application found for this seller.</p>
        ) : (
          <div className="flex flex-col gap-3 text-sm">
            <div className="flex items-center gap-2"><StatusBadge status={application.status} kind="application" /><span className="text-xs text-graphite-muted">{formatDate(application.createdAt)}</span></div>
            <p className="font-display text-xl font-extrabold">{application.businessName}</p>
            <p className="text-base">{application.businessDescription}</p>
            {application.nidOrDocument ? (
              <a href={application.nidOrDocument} target="_blank" rel="noreferrer" className="relative block aspect-video overflow-hidden rounded-2xl border border-bone-300 bg-bone-200">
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
                className="rounded-xl px-4 py-3"
              />
            ) : application.reviewNote ? (
              <p><span className="font-semibold">Note:</span> {application.reviewNote}</p>
            ) : null}
          </div>
        )}
        {application?.status === "pending" ? (
          <DialogFooter>
            <Button variant="destructive" size="lg" className="rounded-full shadow-none" disabled={review.isPending} onClick={() => decide("rejected")}>Reject</Button>
            <Button size="lg" className="rounded-full" disabled={review.isPending} onClick={() => decide("approved")}>Approve seller</Button>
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
    queryFn: async () => (await adminService.getSeller(seller!.id)).data as User & { listings: { _id: string; title: string; images?: string[]; price: number; status: string }[]; sales?: { count: number; revenue: number } },
  })
  return (
    <Dialog open={!!seller} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:max-w-xl sm:p-7">
        <DialogHeader>
          <DialogTitle className="display-wide text-2xl font-extrabold">{seller?.businessName ?? seller?.name}</DialogTitle>
          <DialogDescription>{seller?.email}</DialogDescription>
        </DialogHeader>
        {isPending ? <Skeleton className="h-32 w-full" /> : (
          <div className="flex flex-col gap-3 text-sm">
            {data?.sales ? (
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-ignition p-4 text-ink">
                  <dt className="font-semibold">Revenue</dt>
                  <dd className="display-wide mt-2 text-2xl tabular-nums">{formatCurrency(data.sales.revenue)}</dd>
                </div>
                <div className="rounded-2xl bg-bone-200/60 p-4">
                  <dt className="font-semibold">Orders</dt>
                  <dd className="display-wide mt-2 text-2xl tabular-nums">{data.sales.count}</dd>
                </div>
              </dl>
            ) : null}
            <p className="mt-2 font-display text-lg font-extrabold">{data?.listings?.length ?? 0} listings</p>
            <ul className="flex flex-col divide-y divide-dashed divide-bone-300">
              {data?.listings?.map((l) => (
                <li key={l._id} className="flex items-center justify-between gap-3 py-3">
                  <ItemCell image={l.images?.[0]} title={l.title} detail={formatCurrency(l.price)} />
                  <StatusBadge status={l.status} kind="listing" />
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
    { header: "Seller", primary: true, cell: (u) => <PersonCell image={u.image} name={u.businessName ?? u.name} detail={u.businessName ? u.name : u.email} /> },
    { header: "Email", cell: (u) => <span className="break-all">{u.email}</span> },
    {
      header: "Status",
      cell: (u) => (
        <div className="flex flex-wrap gap-1">
          <StatusBadge status={u.sellerStatus ?? "pending"} kind="seller" />
          {u.isBanned ? <AccountBadge banned bannedLabel="Suspended" /> : null}
        </div>
      ),
    },
    { header: "Joined", cell: (u) => <span className="text-graphite-muted">{formatDate(u.createdAt)}</span> },
    {
      header: "Actions",
      cell: (u) => (
        <div className="flex items-center gap-1.5">
          <IconAction label="View seller" icon={<Eye aria-hidden="true" />} onClick={() => setViewing(u)} />
          <IconAction
            label="Review application"
            icon={<FileCheck2 aria-hidden="true" />}
            tone={u.sellerStatus === "pending" ? "accent" : undefined}
            onClick={() => setReviewing(u)}
          />
          <ConfirmIconAction
            label={u.isBanned ? "Lift suspension" : "Suspend seller"}
            icon={u.isBanned ? <ShieldCheck aria-hidden="true" /> : <Ban aria-hidden="true" />}
            tone={u.isBanned ? "accent" : "danger"}
            destructive={!u.isBanned}
            title={u.isBanned ? `Lift the suspension of ${u.name}?` : `Suspend ${u.name}?`}
            description={u.isBanned ? "They will regain access." : "They will be signed out and cannot sell until you lift the suspension."}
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
