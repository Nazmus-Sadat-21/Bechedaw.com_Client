"use client"

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from "recharts"

import { ChartCard } from "@/components/dashboard/ChartCard"
import { ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { SellerStats } from "@/types"

const palette = ["var(--ignition)", "var(--graphite-600)", "var(--bone-300)", "var(--ignition-600)", "var(--graphite-muted)"]

export default function SellerCharts({
  data,
  loading,
}: {
  data?: SellerStats
  loading: boolean
}) {
  const counts = data?.listingCounts ?? ({} as Record<string, number>)
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)
  const pie = Object.entries(counts).map(([name, value], i) => ({
    name,
    value,
    fill: palette[i % palette.length],
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Monthly revenue"
        config={{ amount: { label: "Revenue", color: "var(--ignition)" } }}
        loading={loading}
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
        loading={loading}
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
  )
}
