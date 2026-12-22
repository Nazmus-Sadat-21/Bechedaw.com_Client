import type { Metadata } from "next"
import Link from "next/link"

import { StatusPage } from "@/components/shared/StatusPage"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page Not Found" }

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="Page not found"
      message="The page you are looking for does not exist or has been moved."
      actions={
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Go Home
        </Link>
      }
    />
  )
}
