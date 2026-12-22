"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import { lastSixMonths } from "@/components/dashboard/charts/last-six-months"
import { BarList } from "@/components/dashboard/BarList"
import { ChartCard } from "@/components/dashboard/ChartCard"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { formatCurrency } from "@/lib/format"
import type { SellerStats } from "@/types"

const shelf = [
  { key: "approved", label: "Live in the shop", bar: "bg-ignition" },
  { key: "pending", label: "Waiting for approval", bar: "bg-graphite-muted/50" },
  { key: "sold", label: "Sold", bar: "bg-graphite" },
] as const

export default function SellerCharts({ data }: { data: SellerStats }) {
  const total = shelf.reduce((sum, { key }) => sum + (data.listingCounts[key] ?? 0), 0)

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <ChartCard
        title="Revenue"
        description="What you earned each month, last six months"
        config={{ amount: { label: "Revenue", color: "var(--ignition)" } }}
      >
        <BarChart data={lastSixMonths(data.monthlyRevenue)} margin={{ top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="4 4" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />} />
          <Bar dataKey="amount" fill="var(--color-amount)" radius={[10, 10, 4, 4]} maxBarSize={56} />
        </BarChart>
      </ChartCard>

      <BarList
        title="Your shelf"
        description={`Where your ${total} listings stand`}
        rows={shelf.map(({ key, label, bar }) => ({ label, bar, count: data.listingCounts[key] ?? 0 }))}
      />
    </div>
  )
}
