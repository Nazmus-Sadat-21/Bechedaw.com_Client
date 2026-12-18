"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Store,
} from "lucide-react"
import { toast } from "sonner"

import { useRole } from "@/hooks/useRole"
import { authClient } from "@/lib/auth-client"
import { clearTokenCache } from "@/lib/api"
import { queryClient } from "@/lib/query-client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

export function UserMenu() {
  const router = useRouter()
  const { session, role } = useRole()
  const [pending, setPending] = React.useState(false)
  const user = session?.user

  const dashboardHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user"
  const ordersHref =
    role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"

  async function handleLogout() {
    setPending(true)
    try {
      await authClient.signOut()
      clearTokenCache()
      queryClient.clear()
      toast.success("You have been signed out")
      router.push("/")
    } catch {
      toast.error("Could not sign out. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-auto gap-2 px-2 py-1.5 text-graphite hover:bg-bone-200"
          />
        }
      >
        <Avatar className="size-8">
          {user?.image ? <AvatarImage src={user.image} alt={user.name ?? "User"} /> : null}
          <AvatarFallback className="bg-ignition font-mono text-xs text-ink">
            {initials(user?.name ?? "User")}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-24 truncate text-sm font-semibold lg:inline">
          {user?.name ?? "Account"}
        </span>
        <ChevronDown className="size-4 text-graphite-muted" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup><DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold">{user?.name ?? "Account"}</span>
          <span className="font-mono text-xs font-normal text-graphite-muted">
            {user?.email ?? ""}
          </span>
        </DropdownMenuLabel></DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href={dashboardHref} />}>
          <LayoutDashboard aria-hidden="true" />
          Dashboard
        </DropdownMenuItem>
        {role === "seller" ? (
          <DropdownMenuItem render={<Link href="/dashboard/seller/listings" />}>
            <Store aria-hidden="true" />
            My Listings
          </DropdownMenuItem>
        ) : null}
        {role !== "admin" ? (
          <DropdownMenuItem render={<Link href={ordersHref} />}>
            <Package aria-hidden="true" />
            My Orders
          </DropdownMenuItem>
        ) : null}
        {role !== "admin" ? (
          <DropdownMenuItem render={<Link href={`/dashboard/${role === "seller" ? "seller" : "user"}/profile`} />}>
            <Settings aria-hidden="true" />
            Profile Settings
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={handleLogout}
          disabled={pending}
        >
          <LogOut aria-hidden="true" />
          {pending ? "Signing out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
