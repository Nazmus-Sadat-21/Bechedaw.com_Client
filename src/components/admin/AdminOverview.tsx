"use client"

import { useQuery } from "@tanstack/react-query"
import { ListChecks, Package, Store, Users, Wallet } from "lucide-react"
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts"

import { ChartCard } from "@/components/dashboard/ChartCard"
import { StatCard } from "@/components/dashboard/StatCard"
import { ErrorState } from "@/components/shared/ErrorState"
import { ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { formatCurrency } from "@/lib/format"
import { adminService } from "@/services/admin"

const palette = ["var(--ignition)", "var(--graphite-600)", "var(--bone-300)", "var(--ignition-600)", "var(--graphite-muted)"]
const ignition = { count: { label: "Count", color: "var(--ignition)" } }

export function AdminOverview() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => (await adminService.getStats()).data,
  })
  if (isError) return <ErrorState onRetry={() => refetch()} />

  const totals = data?.totals
  const status = Object.entries(data?.listingStatusDistribution ?? {}).map(([name, value], i) => ({ name, value, fill: palette[i % palette.length] }))
  const apps = data?.applicationCounts

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Users" value={totals?.users ?? 0} icon={<Users className="size-4" />} loading={isPending} />
        <StatCard label="Sellers" value={totals?.sellers ?? 0} hint={apps ? `${apps.pending ?? 0} pending · ${apps.approved ?? 0} approved` : undefined} icon={<Store className="size-4" />} loading={isPending} />
        <StatCard label="Listings" value={totals?.listings ?? 0} hint={`${data?.listingStatusDistribution?.active ?? data?.listingStatusDistribution?.approved ?? 0} active · ${data?.listingStatusDistribution?.pending ?? 0} pending · ${data?.listingStatusDistribution?.sold ?? 0} sold`} icon={<ListChecks className="size-4" />} loading={isPending} />
        <StatCard label="Orders" value={totals?.orders ?? 0} icon={<Package className="size-4" />} loading={isPending} />
        <StatCard label="Revenue" value={formatCurrency(totals?.revenue ?? 0)} icon={<Wallet className="size-4" />} loading={isPending} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Listings per month" config={ignition} loading={isPending} empty={!data?.monthlyListingTrend?.length}>
          <LineChart data={data?.monthlyListingTrend}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line dataKey="count" stroke="var(--color-count)" strokeWidth={2} dot={false} />
          </LineChart>
        </ChartCard>
        <ChartCard title="Orders per month" config={ignition} loading={isPending} empty={!data?.monthlyOrderTrend?.length}>
          <BarChart data={data?.monthlyOrderTrend}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
          </BarChart>
        </ChartCard>
        <ChartCard
          title="Listing status"
          config={Object.fromEntries(status.map((s) => [s.name, { label: s.name, color: s.fill }]))}
          loading={isPending}
          empty={status.length === 0}
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
            <Pie data={status} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
              {status.map((s) => <Cell key={s.name} fill={s.fill} />)}
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="name" />} />
          </PieChart>
        </ChartCard>
        <ChartCard title="Popular categories" config={ignition} loading={isPending} empty={!data?.popularCategories?.length}>
          <BarChart data={data?.popularCategories} layout="vertical">
            <CartesianGrid horizontal={false} />
            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={90} />
            <XAxis type="number" hide />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
          </BarChart>
        </ChartCard>
        <ChartCard title="Seller approvals" description="Approved applications per month" config={ignition} loading={isPending} empty={!data?.applicationApprovalTrend?.length} className="lg:col-span-2">
          <LineChart data={data?.applicationApprovalTrend}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="month" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line dataKey="count" stroke="var(--color-count)" strokeWidth={2} dot={false} />
          </LineChart>
        </ChartCard>
      </div>
    </div>
  )
}
