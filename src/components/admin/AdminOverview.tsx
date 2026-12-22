"use client"

import dynamic from "next/dynamic"
import { useQuery } from "@tanstack/react-query"
import { ListChecks, Package, Store, Users, Wallet } from "lucide-react"

import { ChartsFallback } from "@/components/dashboard/ChartsFallback"
import { StatCard } from "@/components/dashboard/StatCard"
import { ErrorState } from "@/components/shared/ErrorState"
import { formatCurrency } from "@/lib/format"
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
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const totals = data?.totals
  const listings = data?.listingStatusDistribution

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Users" value={totals?.users ?? 0} icon={<Users className="size-4" />} loading={isPending} />
        <StatCard label="Sellers" value={totals?.sellers ?? 0} hint={`${totals?.sellersPending ?? 0} pending · ${totals?.sellersApproved ?? 0} approved`} icon={<Store className="size-4" />} loading={isPending} />
        <StatCard label="Listings" value={totals?.listings ?? 0} hint={`${listings?.approved ?? 0} active · ${listings?.pending ?? 0} pending · ${listings?.sold ?? 0} sold`} icon={<ListChecks className="size-4" />} loading={isPending} />
        <StatCard label="Orders" value={totals?.orders ?? 0} icon={<Package className="size-4" />} loading={isPending} />
        <StatCard label="Revenue" value={formatCurrency(totals?.revenue ?? 0)} icon={<Wallet className="size-4" />} loading={isPending} />
      </div>

      {isPending ? <ChartsFallback count={4} /> : <AdminCharts data={data} loading={isPending} />}
    </div>
  )
}
