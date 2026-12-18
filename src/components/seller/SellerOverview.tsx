"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ListChecks, Package, Truck, Wallet } from "lucide-react"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from "recharts"

import { ChartCard } from "@/components/dashboard/ChartCard"
import { DataTable } from "@/components/dashboard/DataTable"
import { StatCard } from "@/components/dashboard/StatCard"
import { salesColumns } from "@/components/seller/SalesTable"
import { ErrorState } from "@/components/shared/ErrorState"
import { buttonVariants } from "@/components/ui/button"
import { ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { formatCurrency } from "@/lib/format"
import { sellerService } from "@/services/seller"

const palette = ["var(--ignition)", "var(--graphite-600)", "var(--bone-300)", "var(--ignition-600)", "var(--graphite-muted)"]

export function SellerOverview() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["seller", "stats"],
    queryFn: async () => (await sellerService.getStats()).data,
  })
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const counts = data?.listingCounts ?? ({} as Record<string, number>)
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)
  const pie = Object.entries(counts).map(([name, value], i) => ({ name, value, fill: palette[i % palette.length] }))

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total listings"
          value={total}
          hint={`${counts.active ?? counts.approved ?? 0} active · ${counts.pending ?? 0} pending · ${counts.sold ?? 0} sold`}
          icon={<ListChecks className="size-4" />}
          loading={isPending}
        />
        <StatCard label="Orders received" value={data?.ordersReceived ?? 0} icon={<Package className="size-4" />} loading={isPending} />
        <StatCard label="Total revenue" value={formatCurrency(data?.revenue ?? 0)} icon={<Wallet className="size-4" />} loading={isPending} />
        <StatCard label="Pending shipments" value={data?.pendingShipments ?? 0} icon={<Truck className="size-4" />} loading={isPending} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Monthly revenue"
          config={{ amount: { label: "Revenue", color: "var(--ignition)" } }}
          loading={isPending}
          empty={(data?.monthlyRevenue.length ?? 0) === 0}
        >
          <BarChart data={data?.monthlyRevenue}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="amount" fill="var(--color-amount)" radius={4} />
          </BarChart>
        </ChartCard>
        <ChartCard
          title="Listing status"
          config={Object.fromEntries(pie.map((p) => [p.name, { label: p.name, color: p.fill }]))}
          loading={isPending}
          empty={total === 0}
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
            <Pie data={pie} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
              {pie.map((p) => <Cell key={p.name} fill={p.fill} />)}
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="name" />} />
          </PieChart>
        </ChartCard>
      </div>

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
