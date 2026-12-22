"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ListChecks, Package, Truck, Wallet } from "lucide-react"

import { ChartsFallback } from "@/components/dashboard/ChartsFallback"
import { DataTable } from "@/components/dashboard/DataTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { salesColumns } from "@/components/seller/SalesTable"
import { ErrorState } from "@/components/shared/ErrorState"
import { buttonVariants } from "@/components/ui/button"
import { formatCurrency } from "@/lib/format"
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

  const counts = data?.listingCounts ?? { approved: 0, pending: 0, sold: 0 }
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total listings"
          value={total}
          hint={`${counts.approved} active · ${counts.pending} pending · ${counts.sold} sold`}
          icon={<ListChecks className="size-4" />}
          loading={isPending}
        />
        <StatCard label="Orders received" value={data?.ordersReceived ?? 0} icon={<Package className="size-4" />} loading={isPending} />
        <StatCard label="Total revenue" value={formatCurrency(data?.revenue ?? 0)} icon={<Wallet className="size-4" />} loading={isPending} />
        <StatCard label="Pending shipments" value={data?.pendingShipments ?? 0} icon={<Truck className="size-4" />} loading={isPending} />
      </div>

      {isPending ? <ChartsFallback count={2} /> : <SellerCharts data={data} loading={isPending} />}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Recent orders</h2>
          <Link href="/dashboard/seller/sales" className={buttonVariants({ variant: "ghost", size: "sm" })}>View all</Link>
        </div>
        <DataTable columns={salesColumns()} rows={data?.recentOrders} rowKey={(o) => o._id} isLoading={isPending} emptyTitle="No orders yet" />
      </section>
    </div>
  )
}
