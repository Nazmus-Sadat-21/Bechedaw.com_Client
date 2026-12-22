"use client"

import Link from "next/link"

import { NotificationBell } from "@/components/notifications/NotificationBell"
import { UserMenu } from "@/components/layout/UserMenu"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRole } from "@/hooks/useRole"
import { cn } from "@/lib/utils"

export function NavbarAuth() {
  const { isPending, isAuthenticated } = useRole()

  if (isPending) {
    return <Skeleton className="size-10 rounded-full" />
  }

  if (isAuthenticated) {
    return (
      <div className="flex items-center gap-1">
        <NotificationBell />
        <UserMenu />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "default" }), "shadow-none")}>
        Login
      </Link>
      <Link href="/register" className={cn(buttonVariants(), "rounded-xl hidden sm:inline-flex")}>
        Register
      </Link>
    </div>
  )
}
