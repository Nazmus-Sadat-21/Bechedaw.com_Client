"use client"

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { ChartCard } from "@/components/dashboard/ChartCard"
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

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
      description="Amount spent per month"
      config={{ amount: { label: "Spent", color: "var(--ignition)" } }}
      loading={loading}
    >
      <AreaChart data={chart}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area
          dataKey="amount"
          type="monotone"
          stroke="var(--color-amount)"
          fill="var(--color-amount)"
          fillOpacity={0.2}
        />
      </AreaChart>
    </ChartCard>
  )
}
