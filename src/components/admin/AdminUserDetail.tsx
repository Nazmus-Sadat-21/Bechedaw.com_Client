"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, CalendarDays, Mail, MapPin, Phone } from "lucide-react"

import { AccountBadge, RoleBadge } from "@/components/admin/user-badges"
import { DataTable } from "@/components/dashboard/DataTable"
import { saleInfoColumns } from "@/components/seller/SalesTable"
import { ErrorState } from "@/components/shared/ErrorState"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate, initials } from "@/lib/format"
import { cn } from "@/lib/utils"
import { adminService } from "@/services/admin"

export function AdminUserDetail({ id }: { id: string }) {
  const { data: user, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "user", id],
    queryFn: async () => (await adminService.getUser(id)).data,
  })
  if (isPending) return <Skeleton className="h-72 w-full rounded-[2rem]" />
  if (isError || !user) return <ErrorState title="User not found" onRetry={() => refetch()} />

  const contact = [
    { label: "Email", value: user.email, icon: Mail },
    { label: "Phone", value: user.phone || "Not added", icon: Phone },
    { label: "Address", value: user.address || "Not added", icon: MapPin },
    { label: "Joined", value: formatDate(user.createdAt), icon: CalendarDays },
  ]

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard/admin/users"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-mb-2 w-fit shadow-none")}
      >
        <ArrowLeft aria-hidden="true" /> Back to users
      </Link>
      <section className="relative overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink p-6 text-paper md:p-10">
        <span aria-hidden="true" className="absolute -top-28 -right-20 size-72 rounded-full bg-ignition" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar className="size-24">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback className="bg-paper font-display text-3xl font-extrabold text-ink">{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="display-wide text-3xl break-words text-paper md:text-4xl lg:text-4xl">{user.name}</h1>
            {/* Light chips keep the badges readable on the dark panel. */}
            <div className="mt-3 flex w-fit flex-wrap gap-1 rounded-full bg-bone-50 p-1">
              <RoleBadge role={user.role} />
              <AccountBadge banned={user.isBanned} />
            </div>
          </div>
        </div>
        <dl className="relative mt-8 grid gap-5 border-t border-dashed border-paper/25 pt-6 sm:grid-cols-2 2xl:grid-cols-4">
          {contact.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink-800">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-sm text-paper/70">{label}</dt>
                <dd className="font-semibold break-words">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl md:text-2xl">Orders</h2>
        <DataTable columns={saleInfoColumns} rows={user.orders} rowKey={(o) => o._id} emptyTitle="No orders yet" />
      </section>
    </div>
  )
}
