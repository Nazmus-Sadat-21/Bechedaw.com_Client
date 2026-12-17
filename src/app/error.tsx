"use client"

import { ErrorState } from "@/components/shared/ErrorState"
import { Container } from "@/components/shared/Container"

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center bg-bone">
      <Container className="max-w-xl">
        <ErrorState onRetry={reset} />
      </Container>
    </main>
  )
}
