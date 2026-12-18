"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Heart, Package, Wallet } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { ChartCard } from "@/components/dashboard/ChartCard"
import { DataTable } from "@/components/dashboard/DataTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { orderColumns } from "@/components/orders/orderColumns"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Rating } from "@/components/shared/Rating"
import { buttonVariants } from "@/components/ui/button"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { formatCurrency, formatDate } from "@/lib/format"
import { userService } from "@/services/users"

export function UserOverview({ ordersPath = "/dashboard/user/orders" }: { ordersPath?: string }) {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["users", "me", "stats"],
    queryFn: async () => (await userService.getMyStats()).data,
  })

  if (isError) return <ErrorState onRetry={() => refetch()} />
  const chart = data?.spendingChart ?? []

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total orders" value={data?.totalOrders ?? 0} icon={<Package className="size-4" />} loading={isPending} />
        <StatCard label="Total spent" value={formatCurrency(data?.totalSpent ?? 0)} icon={<Wallet className="size-4" />} loading={isPending} />
        <StatCard label="Wishlist" value={data?.wishlistCount ?? 0} icon={<Heart className="size-4" />} loading={isPending} />
      </div>

      {chart.length > 0 || isPending ? (
        <ChartCard title="Spending" description="Amount spent per month" config={{ amount: { label: "Spent", color: "var(--ignition)" } }} loading={isPending}>
          <AreaChart data={chart}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area dataKey="amount" type="monotone" stroke="var(--color-amount)" fill="var(--color-amount)" fillOpacity={0.2} />
          </AreaChart>
        </ChartCard>
      ) : null}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Recent orders</h2>
          <Link href={ordersPath} className={buttonVariants({ variant: "ghost", size: "sm" })}>View all</Link>
        </div>
        <DataTable
          columns={orderColumns(ordersPath)}
          rows={data?.recentOrders}
          rowKey={(o) => o._id}
          isLoading={isPending}
          emptyTitle="No orders yet"
          emptyAction={<Link href="/listings" className={buttonVariants()}>Browse listings</Link>}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-extrabold">Recent reviews</h2>
        {!isPending && (data?.recentReviews.length ?? 0) === 0 ? (
          <EmptyState title="No reviews yet" description="Reviews you leave after delivery appear here." className="min-h-32 py-8" />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {data?.recentReviews.map((review) => (
              <li key={review._id} className="rounded-xl border border-bone-300 bg-bone-50 p-4">
                <Rating value={review.rating} size="sm" />
                <p className="mt-2 text-sm">{review.comment}</p>
                <p className="mt-2 font-mono text-xs text-graphite-muted">{review.listing?.title} · {formatDate(review.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
