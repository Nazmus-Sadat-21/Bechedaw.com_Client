"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ListChecks, Package, Store, Users, Wallet } from "lucide-react"

import { ReviewQueue } from "@/components/admin/ReviewQueue"
import { ChartsFallback } from "@/components/dashboard/ChartsFallback"
import { DataTable } from "@/components/dashboard/DataTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner"
import { saleInfoColumns } from "@/components/seller/SalesTable"
import { ErrorState } from "@/components/shared/ErrorState"
import { buttonVariants } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { adminService } from "@/services/admin"

// Recharts is ~100KB+ gzipped; load it only with the overview charts.
const AdminCharts = dynamic(() => import("@/components/dashboard/charts/AdminCharts"), {
  ssr: false,
  loading: () => <ChartsFallback count={4} />,
})

export function AdminOverview() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => (await adminService.getStats()).data,
  })
  const orders = useQuery({
    queryKey: ["admin", "orders", "recent"],
    queryFn: async () => (await adminService.getOrders({ page: 1, limit: 5 })).data,
  })
  // The stats have no category photos; this shares its cache with the Categories page.
  const categories = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => (await adminService.getCategories({ limit: 100 })).data,
  })
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const totals = data?.totals
  const pendingSellers = totals?.sellersPending ?? 0
  const pendingListings = data?.listingStatusDistribution.pending ?? 0
  const waiting = pendingSellers + pendingListings

  return (
    <div className="flex flex-col gap-6">
      <WelcomeBanner
        message={
          waiting > 0
            ? `${waiting} ${waiting === 1 ? "review is" : "reviews are"} waiting for you. Clear them so the shop keeps moving.`
            : "The shop is running and nothing is waiting for review."
        }
        primary={
          pendingSellers > pendingListings
            ? { href: "/dashboard/admin/sellers", label: "Review sellers" }
            : { href: "/dashboard/admin/listings", label: waiting > 0 ? "Review listings" : "See all listings" }
        }
        secondary={{ href: "/dashboard/admin/orders", label: "All orders" }}
        order={orders.data?.[0]}
        orderLabel="Latest order"
        orderHref="/dashboard/admin/orders"
        loading={orders.isPending}
      />

      <div className="grid grid-cols-2 gap-4 max-xl:[&>:first-child]:col-span-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
        <StatCard highlight label="Total revenue" value={formatCurrency(totals?.revenue ?? 0)} icon={<Wallet />} loading={isPending} />
        <StatCard label="Orders" value={totals?.orders ?? 0} icon={<Package />} loading={isPending} />
        <StatCard label="Listings" value={totals?.listings ?? 0} icon={<ListChecks />} loading={isPending} />
        <StatCard label="Users" value={totals?.users ?? 0} icon={<Users />} loading={isPending} />
        <StatCard label="Sellers" value={totals?.sellers ?? 0} icon={<Store />} loading={isPending} />
      </div>

      {isPending ? (
        <ChartsFallback count={4} />
      ) : (
        <AdminCharts
          data={data}
          categories={categories.data ?? []}
          aside={<ReviewQueue sellers={pendingSellers} listings={pendingListings} />}
        />
      )}

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-2xl">Recent orders</h2>
          <Link href="/dashboard/admin/orders" className={cn(buttonVariants({ variant: "outline" }), "rounded-full shadow-none")}>
            View all
          </Link>
        </div>
        <DataTable
          columns={saleInfoColumns}
          rows={orders.data}
          rowKey={(o) => o._id}
          isLoading={orders.isPending}
          isError={orders.isError}
          onRetry={() => orders.refetch()}
          emptyTitle="No orders yet"
        />
      </section>
    </div>
  )
}
