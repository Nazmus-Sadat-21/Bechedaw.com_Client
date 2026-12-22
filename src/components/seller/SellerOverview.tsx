"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ListChecks, Package, Truck, Wallet } from "lucide-react"

import { ChartsFallback } from "@/components/dashboard/ChartsFallback"
import { DataTable } from "@/components/dashboard/DataTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner"
import { salesColumns } from "@/components/seller/SalesTable"
import { ErrorState } from "@/components/shared/ErrorState"
import { buttonVariants } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { sellerService } from "@/services/seller"

const SellerCharts = dynamic(() => import("@/components/dashboard/charts/SellerCharts"), {
  ssr: false,
  loading: () => <ChartsFallback count={2} />,
})

export function SellerOverview() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["seller", "stats"],
    queryFn: async () => (await sellerService.getStats()).data,
  })
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const counts = data?.listingCounts
  const toShip = data?.pendingShipments ?? 0
  const latestSale = data?.recentOrders[0]

  return (
    <div className="flex flex-col gap-6">
      <WelcomeBanner
        message={
          toShip > 0
            ? `${toShip} ${toShip === 1 ? "order is" : "orders are"} waiting to be shipped. Your buyers are looking forward to it.`
            : "Nothing is waiting to be shipped. A good time to put something new on the shelf."
        }
        primary={
          toShip > 0
            ? { href: "/dashboard/seller/sales", label: "Ship orders" }
            : { href: "/dashboard/seller/listings/create", label: "Create a listing" }
        }
        secondary={{ href: "/dashboard/seller/listings", label: "My listings" }}
        order={latestSale}
        orderLabel="Latest sale"
        orderHref="/dashboard/seller/sales"
        loading={isPending}
      />

      <div className="grid grid-cols-2 gap-4 max-sm:[&>:first-child]:col-span-2 max-sm:[&>:last-child]:col-span-2 xl:grid-cols-4">
        <StatCard highlight label="Total revenue" value={formatCurrency(data?.revenue ?? 0)} icon={<Wallet />} loading={isPending} />
        <StatCard label="Orders received" value={data?.ordersReceived ?? 0} icon={<Package />} loading={isPending} />
        <StatCard label="Live listings" value={counts?.approved ?? 0} icon={<ListChecks />} loading={isPending} />
        <StatCard label="To be shipped" value={toShip} icon={<Truck />} loading={isPending} />
      </div>

      {isPending ? <ChartsFallback count={2} /> : <SellerCharts data={data} />}

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl md:text-2xl">Recent sales</h2>
          <Link href="/dashboard/seller/sales" className={cn(buttonVariants({ variant: "outline" }), "rounded-full shadow-none")}>View all</Link>
        </div>
        <DataTable columns={salesColumns} rows={data?.recentOrders} rowKey={(o) => o._id} isLoading={isPending} emptyTitle="No sales yet" emptyDescription="Orders for your listings will appear here." />
      </section>
    </div>
  )
}
