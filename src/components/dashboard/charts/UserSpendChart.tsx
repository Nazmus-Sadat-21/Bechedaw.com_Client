"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import { lastSixMonths } from "@/components/dashboard/charts/last-six-months"
import { ChartCard } from "@/components/dashboard/ChartCard"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { formatCurrency } from "@/lib/format"

export default function UserSpendChart({
  chart,
  loading,
}: {
  chart: { month: string; amount: number }[]
  loading: boolean
}) {
  return (
    <ChartCard
      title="Spending"
      description="What you paid each month, last six months"
      config={{ amount: { label: "Spent", color: "var(--ignition)" } }}
      loading={loading}
    >
      <BarChart data={lastSixMonths(chart)} margin={{ top: 8 }}>
        <CartesianGrid vertical={false} strokeDasharray="4 4" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />} />
        <Bar dataKey="amount" fill="var(--color-amount)" radius={[10, 10, 4, 4]} maxBarSize={56} />
      </BarChart>
    </ChartCard>
  )
}
