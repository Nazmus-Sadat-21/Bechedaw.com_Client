"use client"

import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRole } from "@/hooks/useRole"
import { sellHref } from "@/lib/cta"
import { cn } from "@/lib/utils"

export function StartSellingButton({ className }: { className?: string }) {
  const { role, isPending } = useRole()
  const href = sellHref(role)

  if (isPending) return <Skeleton className={cn("h-12 w-40", className)} aria-label="Loading" />
  if (!href) return null

  return (
    <Link href={href} className={cn(buttonVariants({ size: "lg" }), className)}>
      Start Selling
    </Link>
  )
}
