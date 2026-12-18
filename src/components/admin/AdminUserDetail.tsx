"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft } from "lucide-react"

import { DataTable } from "@/components/dashboard/DataTable"
import { salesColumns } from "@/components/seller/SalesTable"
import { ErrorState } from "@/components/shared/ErrorState"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate } from "@/lib/format"
import { adminService } from "@/services/admin"

export function AdminUserDetail({ id }: { id: string }) {
  const { data: user, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "user", id],
    queryFn: async () => (await adminService.getUser(id)).data,
  })
  if (isPending) return <Skeleton className="h-64 w-full rounded-xl" />
  if (isError || !user) return <ErrorState title="User not found" onRetry={() => refetch()} />

  return (
    <div className="flex flex-col gap-6">
      <Link href="/dashboard/admin/users" className={buttonVariants({ variant: "ghost", size: "sm", className: "w-fit" })}>
        <ArrowLeft aria-hidden="true" /> Back to users
      </Link>
      <section className="rounded-xl border border-bone-300 bg-bone-50 p-4 md:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-black tracking-[-0.02em] md:text-2xl">{user.name}</h1>
          <Badge variant="secondary" className="capitalize">{user.role}</Badge>
          {user.isBanned ? <Badge variant="destructive">Banned</Badge> : null}
        </div>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-graphite-muted">Email</dt><dd>{user.email}</dd></div>
          <div><dt className="text-graphite-muted">Phone</dt><dd>{user.phone ?? "—"}</dd></div>
          <div><dt className="text-graphite-muted">Address</dt><dd>{user.address ?? "—"}</dd></div>
          <div><dt className="text-graphite-muted">Joined</dt><dd>{formatDate(user.createdAt)}</dd></div>
        </dl>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-extrabold">Orders</h2>
        <DataTable columns={salesColumns()} rows={user.orders} rowKey={(o) => o._id} emptyTitle="No orders" />
      </section>
    </div>
  )
}
