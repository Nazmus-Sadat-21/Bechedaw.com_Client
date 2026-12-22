"use client"

import type { ReactNode } from "react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import { BarList } from "@/components/dashboard/BarList"
import { lastSixMonths } from "@/components/dashboard/charts/last-six-months"
import { ChartCard } from "@/components/dashboard/ChartCard"
import { ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { categoryImage } from "@/config/images"
import { formatCurrency } from "@/lib/format"
import type { AdminStats, Category } from "@/types"

const shelf = [
  { key: "approved", label: "Live in the shop", bar: "bg-ignition" },
  { key: "pending", label: "Waiting for approval", bar: "bg-graphite-muted/50" },
  { key: "sold", label: "Sold", bar: "bg-graphite" },
  { key: "rejected", label: "Rejected", bar: "bg-danger" },
]

const asAmounts = (trend: { month: string; count: number }[]) =>
  lastSixMonths(trend.map(({ month, count }) => ({ month, amount: count })))

/** `aside` sits next to the revenue chart. */
export default function AdminCharts({
  data,
  categories,
  aside,
}: {
  data: AdminStats
  categories: Category[]
  aside: ReactNode
}) {
  const orders = asAmounts(data.monthlyOrderTrend)
  const sellers = asAmounts(data.applicationApprovalTrend)
  const activity = asAmounts(data.monthlyListingTrend).map(({ month, amount }, index) => ({
    month,
    listings: amount,
    orders: orders[index].amount,
    sellers: sellers[index].amount,
  }))
  const popular = data.popularCategories.slice(0, 5)

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <ChartCard
          title="Revenue"
          description="Paid orders each month, last six months"
          config={{ amount: { label: "Revenue", color: "var(--ignition)" } }}
        >
          <BarChart data={lastSixMonths(data.monthlyRevenue)} margin={{ top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />} />
            <Bar dataKey="amount" fill="var(--color-amount)" radius={[10, 10, 4, 4]} maxBarSize={56} />
          </BarChart>
        </ChartCard>
        {aside}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <ChartCard
          title="Activity"
          description="What was added each month"
          className="lg:max-2xl:col-span-2"
          config={{
            listings: { label: "New listings", color: "var(--ignition)" },
            orders: { label: "Orders", color: "var(--graphite)" },
            sellers: { label: "Sellers approved", color: "var(--graphite-muted)" },
          }}
        >
          <BarChart data={activity} margin={{ top: 8 }} barGap={3}>
            <CartesianGrid vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey="listings" fill="var(--color-listings)" radius={[6, 6, 2, 2]} maxBarSize={24} />
            <Bar dataKey="orders" fill="var(--color-orders)" radius={[6, 6, 2, 2]} maxBarSize={24} />
            <Bar dataKey="sellers" fill="var(--color-sellers)" radius={[6, 6, 2, 2]} maxBarSize={24} />
            <ChartLegend content={<ChartLegendContent />} />
          </BarChart>
        </ChartCard>
        <BarList
          title="On the shelf"
          description={`Where all ${data.totals.listings} listings stand`}
          rows={shelf.map(({ key, label, bar }) => ({ label, bar, count: data.listingStatusDistribution[key] ?? 0 }))}
        />
        <BarList
          title="Popular categories"
          description="Categories with the most listings"
          max={Math.max(...popular.map((c) => c.count), 0)}
          rows={popular.map(({ name, count }) => ({
            label: name,
            count,
            image: categoryImage(categories.find((c) => c.name === name) ?? { name }),
          }))}
        />
      </div>
    </div>
  )
}
