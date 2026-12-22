import { Skeleton } from "@/components/ui/skeleton"

export function ChartsFallback({ count = 2 }: { count?: number }) {
  return (
    <div
      className="grid gap-4 lg:grid-cols-2"
      role="status"
      aria-label="Loading charts"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-72 rounded-xl" />
      ))}
    </div>
  )
}
