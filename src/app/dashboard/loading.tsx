import { TableSkeleton } from "@/components/dashboard/TableSkeleton"
import { Container } from "@/components/shared/Container"
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardLoading() {
  return (
    <main className="py-8" aria-busy="true" aria-label="Loading dashboard">
      <Container className="flex flex-col gap-6">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <TableSkeleton />
      </Container>
    </main>
  )
}
