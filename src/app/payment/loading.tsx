import { Skeleton } from "@/components/ui/skeleton"

export default function PaymentLoading() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-12" aria-busy="true" aria-label="Loading payment status">
      <div className="flex w-full max-w-xl flex-col gap-4 rounded-xl border border-bone-300 bg-bone-50 p-8">
        <Skeleton className="mx-auto size-14 rounded-full" />
        <Skeleton className="mx-auto h-8 w-64" />
        <Skeleton className="mx-auto h-4 w-80 max-w-full" />
        <Skeleton className="h-24 w-full" />
        <div className="flex justify-center gap-3">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-36" />
        </div>
      </div>
    </main>
  )
}
