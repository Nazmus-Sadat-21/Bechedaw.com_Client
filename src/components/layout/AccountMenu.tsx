"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  Store,
  Tag,
  UserRound,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { clearTokenCache } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { initials } from "@/lib/format"
import { queryClient } from "@/lib/query-client"
import { cn } from "@/lib/utils"
import type { Role } from "@/types"

const roles: Record<Role, { label: string; icon: LucideIcon }> = {
  user: { label: "Buyer", icon: Tag },
  seller: { label: "Seller", icon: Store },
  admin: { label: "Admin", icon: ShieldCheck },
}

interface AccountMenuProps {
  user: { name: string; email: string; image?: string | null }
  role: Role
  /** Swaps the dashboard links for a way back to the shop. */
  inDashboard?: boolean
}

function UserAvatar({ user, className }: { user: AccountMenuProps["user"]; className?: string }) {
  return (
    <Avatar className={className}>
      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
      <AvatarFallback className="bg-ignition font-bold text-ink">{initials(user.name)}</AvatarFallback>
    </Avatar>
  )
}

const itemClass = "h-12 cursor-pointer gap-3 rounded-xl px-2 text-[0.95rem] font-semibold"
const tileClass = "flex size-8 shrink-0 items-center justify-center rounded-lg"

/** Account button and menu used in the site navbar and in every dashboard. */
export function AccountMenu({ user, role, inDashboard = false }: AccountMenuProps) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const base = `/dashboard/${role}`
  const { label: roleLabel, icon: RoleIcon } = roles[role]

  const profile = { href: `${base}/profile`, label: "Profile", icon: UserRound }
  const links = inDashboard
    ? [profile, { href: "/", label: "Back to the shop", icon: Store }]
    : [
        { href: base, label: "Dashboard", icon: LayoutDashboard },
        ...(role === "seller" ? [{ href: `${base}/listings`, label: "My listings", icon: Store }] : []),
        ...(role === "admin"
          ? []
          : [{ href: role === "seller" ? `${base}/purchases` : `${base}/orders`, label: "My orders", icon: Package }]),
        profile,
      ]

  async function logout() {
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
            aria-label={`Account menu for ${user.name}`}
            className="h-auto gap-2 rounded-xl px-2 py-1.5 text-graphite shadow-none"
          />
        }
      >
        <UserAvatar user={user} className="size-8 text-xs" />
        <span className={cn("hidden flex-col items-start text-left leading-tight", inDashboard ? "md:flex" : "lg:flex")}>
          <span className={cn("truncate text-sm font-semibold", inDashboard ? "max-w-32" : "max-w-24")}>{user.name}</span>
          {inDashboard ? <span className="text-xs text-graphite-muted">{roleLabel}</span> : null}
        </span>
        <ChevronDown className="hidden size-4 text-graphite-muted sm:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-72 rounded-3xl bg-bone-50 p-2 shadow-2xl ring-bone-300"
      >
        <div className="relative overflow-hidden rounded-2xl bg-ink p-4 text-paper">
          <span aria-hidden="true" className="absolute -right-8 -bottom-12 size-32 rounded-full bg-ignition" />
          <span className="absolute right-3 bottom-3 flex items-center gap-1 text-sm font-bold text-ink">
            <RoleIcon className="size-4" aria-hidden="true" />
            {roleLabel}
          </span>
          <UserAvatar user={user} className="size-14 text-lg ring-2 ring-paper/20" />
          <p className="mt-3 truncate font-display text-lg leading-tight font-extrabold">{user.name}</p>
          <p className="mt-0.5 max-w-40 truncate text-sm text-paper/70" title={user.email}>
            {user.email}
          </p>
        </div>
        <div className="mt-2 flex flex-col gap-0.5">
          {links.map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem key={href} render={<Link href={href} />} className={itemClass}>
              <span className={cn(tileClass, "bg-bone-200")}>
                <Icon aria-hidden="true" />
              </span>
              {label}
            </DropdownMenuItem>
          ))}
        </div>
        <div className="mt-2 border-t border-dashed border-bone-300 pt-2">
          <DropdownMenuItem variant="destructive" onClick={logout} disabled={pending} className={itemClass}>
            <span className={cn(tileClass, "bg-danger/10")}>
              <LogOut aria-hidden="true" />
            </span>
            {pending ? "Signing out..." : "Log out"}
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
