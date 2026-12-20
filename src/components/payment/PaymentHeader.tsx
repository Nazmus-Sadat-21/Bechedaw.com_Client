import Link from "next/link"

import { Container } from "@/components/shared/Container"
import { Logo } from "@/components/shared/Logo"

export function PaymentHeader() {
  return (
    <header className="border-b border-bone-300 bg-bone-50">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <Link href="/listings" className="text-sm text-graphite-muted underline decoration-ignition underline-offset-4">
          Browse listings
        </Link>
      </Container>
    </header>
  )
}
