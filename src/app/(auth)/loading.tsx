import { Skeleton } from "@/components/ui/skeleton"

export default function AuthLoading() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 py-8" aria-busy="true" aria-label="Loading form">
      <Skeleton className="h-10 w-40" />
      <Skeleton className="h-4 w-64" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  )
}
