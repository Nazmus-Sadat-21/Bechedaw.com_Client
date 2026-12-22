"use client"

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, XAxis, YAxis } from "recharts"

import { ChartCard } from "@/components/dashboard/ChartCard"
import { ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { AdminStats } from "@/types"

const palette = ["var(--ignition)", "var(--graphite-600)", "var(--bone-300)", "var(--ignition-600)", "var(--graphite-muted)"]
const ignition = { count: { label: "Count", color: "var(--ignition)" } }

export default function AdminCharts({
  data,
  loading,
}: {
  data?: AdminStats
  loading: boolean
}) {
  const status = Object.entries(data?.listingStatusDistribution ?? {}).map(([name, value], i) => ({
    name,
    value,
    fill: palette[i % palette.length],
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Listings per month" config={ignition} loading={loading} empty={!data?.monthlyListingTrend?.length}>
        <LineChart data={data?.monthlyListingTrend}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line dataKey="count" stroke="var(--color-count)" strokeWidth={2} dot={false} />
        </LineChart>
      </ChartCard>
      <ChartCard title="Orders per month" config={ignition} loading={loading} empty={!data?.monthlyOrderTrend?.length}>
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
        loading={loading}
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
      <ChartCard title="Popular categories" config={ignition} loading={loading} empty={!data?.popularCategories?.length}>
        <BarChart data={data?.popularCategories} layout="vertical">
          <CartesianGrid horizontal={false} />
          <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={90} />
          <XAxis type="number" hide />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="count" fill="var(--color-count)" radius={4} />
        </BarChart>
      </ChartCard>
      <ChartCard
        title="Seller approvals"
        description="Approved applications per month"
        config={ignition}
        loading={loading}
        empty={!data?.applicationApprovalTrend?.length}
        className="lg:col-span-2"
      >
        <LineChart data={data?.applicationApprovalTrend}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line dataKey="count" stroke="var(--color-count)" strokeWidth={2} dot={false} />
        </LineChart>
      </ChartCard>
    </div>
  )
}
