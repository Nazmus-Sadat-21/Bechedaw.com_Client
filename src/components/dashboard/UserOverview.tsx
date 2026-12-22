"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Heart, Package, Wallet } from "lucide-react"

import { ChartsFallback } from "@/components/dashboard/ChartsFallback"
import { DataTable } from "@/components/dashboard/DataTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { orderColumns } from "@/components/orders/orderColumns"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Rating } from "@/components/shared/Rating"
import { Skeleton } from "@/components/ui/skeleton"
import { buttonVariants } from "@/components/ui/button"
import { formatCurrency, formatDate } from "@/lib/format"
import { userService } from "@/services/users"

const UserSpendChart = dynamic(() => import("@/components/dashboard/charts/UserSpendChart"), {
  ssr: false,
  loading: () => <ChartsFallback count={1} />,
})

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

      {isPending ? (
        <ChartsFallback count={1} />
      ) : chart.length > 0 ? (
        <UserSpendChart chart={chart} loading={false} />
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
        {isPending ? (
          <div className="grid gap-3 md:grid-cols-2" aria-busy="true" aria-label="Loading reviews">
            {[0, 1].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : (data?.recentReviews.length ?? 0) === 0 ? (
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
