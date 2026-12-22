"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Heart, Package, Wallet } from "lucide-react"

import { ChartsFallback } from "@/components/dashboard/ChartsFallback"
import { DataTable } from "@/components/dashboard/DataTable"
import { ReviewCard } from "@/components/dashboard/ReviewCard"
import { StatCard } from "@/components/dashboard/StatCard"
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner"
import { orderColumns } from "@/components/orders/orderColumns"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Skeleton } from "@/components/ui/skeleton"
import { buttonVariants } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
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
  const latestOrder = data?.recentOrders[0]

  return (
    <div className="flex flex-col gap-6">
      <WelcomeBanner
        message={
          isPending || latestOrder
            ? "Track your orders, review what arrived or find your next good thing."
            : "Your orders will show up here. Start by finding something you like."
        }
        primary={{ href: "/listings", label: "Browse listings" }}
        secondary={{ href: ordersPath, label: "My orders" }}
        order={latestOrder}
        orderLabel="Latest order"
        orderHref={`${ordersPath}/${latestOrder?._id}`}
        loading={isPending}
      />

      <div className="grid grid-cols-2 gap-4 max-sm:[&>:first-child]:col-span-2 sm:grid-cols-3">
        <StatCard highlight label="Total spent" value={formatCurrency(data?.totalSpent ?? 0)} icon={<Wallet />} loading={isPending} />
        <StatCard label="Orders" value={data?.totalOrders ?? 0} icon={<Package />} loading={isPending} />
        <StatCard label="Saved items" value={data?.wishlistCount ?? 0} icon={<Heart />} loading={isPending} />
      </div>

      {isPending ? (
        <ChartsFallback count={1} />
      ) : chart.length > 0 ? (
        <UserSpendChart chart={chart} loading={false} />
      ) : null}

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-2xl">Recent orders</h2>
          <Link href={ordersPath} className={cn(buttonVariants({ variant: "outline" }), "rounded-full shadow-none")}>View all</Link>
        </div>
        <DataTable
          columns={orderColumns(ordersPath)}
          rows={data?.recentOrders}
          rowKey={(o) => o._id}
          isLoading={isPending}
          emptyTitle="No orders yet"
          emptyAction={<Link href="/listings" className={cn(buttonVariants(), "rounded-full")}>Browse listings</Link>}
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl md:text-2xl">Recent reviews</h2>
        {isPending ? (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3" aria-busy="true" aria-label="Loading reviews">
            {[0, 1].map((i) => <Skeleton key={i} className="h-52 rounded-3xl" />)}
          </div>
        ) : (data?.recentReviews.length ?? 0) === 0 ? (
          <EmptyState title="No reviews yet" description="Reviews you leave after delivery appear here." />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {data?.recentReviews.map((review) => <ReviewCard key={review._id} review={review} />)}
          </ul>
        )}
      </section>
    </div>
  )
}
