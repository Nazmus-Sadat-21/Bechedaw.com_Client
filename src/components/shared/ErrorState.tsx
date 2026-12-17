import { CircleAlert, RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this right now. Please try again.",
  onRetry,
  retryLabel = "Retry",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex min-h-56 flex-col items-center justify-center rounded-xl border border-danger/30 bg-bone-50 px-6 py-12 text-center",
        className
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <CircleAlert className="size-5" aria-hidden="true" />
      </div>
      <p className="mono-label text-danger">Error</p>
      <h3 className="mt-2 text-lg">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-graphite-muted">{message}</p>
      {onRetry ? (
        <Button variant="outline" onClick={onRetry} className="mt-5">
          <RotateCw aria-hidden="true" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}
