"use client"

import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function NavbarAuth() {
  const isPending = false

  if (isPending) {
    return <Skeleton className="size-10 rounded-full" />
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
        Login
      </Link>
      <Link href="/register" className={cn(buttonVariants({ size: "sm" }))}>
        Register
      </Link>
    </div>
  )
}
