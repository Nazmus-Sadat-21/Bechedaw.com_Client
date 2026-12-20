import { LoaderCircle } from "lucide-react"

import { Logo } from "@/components/shared/Logo"

interface ProcessingScreenProps {
  title?: string
  message?: string
}

export function ProcessingScreen({
  title = "Processing checkout",
  message = "Securing your payment. Please keep this tab open.",
}: ProcessingScreenProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bone px-4 text-center">
      <Logo href={null} />
      <div className="flex size-14 items-center justify-center rounded-full bg-ignition text-ink">
        <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-2">
        <p className="mono-label text-graphite-muted">One moment</p>
        <h1 className="font-display text-2xl font-black tracking-[-0.03em] text-graphite md:text-3xl">
          {title}
        </h1>
        <p className="max-w-sm text-sm text-graphite-muted">{message}</p>
      </div>
    </main>
  )
}
