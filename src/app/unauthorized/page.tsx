import type { Metadata } from "next"
import Link from "next/link"

import { StatusPage } from "@/components/shared/StatusPage"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Unauthorized" }

export default function UnauthorizedPage() {
  return (
    <StatusPage
      code="403"
      title="You don't have access to this page"
      message="Your account role does not allow viewing this area."
      actions={
        <>
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            Go Home
          </Link>
          <Link href="/dashboard" className={buttonVariants({ size: "lg", variant: "outline" })}>
            Go to my dashboard
          </Link>
        </>
      }
    />
  )
}
