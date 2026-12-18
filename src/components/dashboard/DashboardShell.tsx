"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Bell, ChevronDown, LogOut, Store } from "lucide-react"
import { toast } from "sonner"

import { Logo } from "@/components/shared/Logo"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { dashboardNav } from "@/config/dashboard-nav"
import { clearTokenCache } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { queryClient } from "@/lib/query-client"
import type { Role } from "@/types"

export interface ShellUser {
  name: string
  email: string
  image?: string | null
}

const roleLabel: Record<Role, string> = { user: "Buyer", seller: "Seller", admin: "Admin" }

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function crumbLabel(segment: string) {
  if (/^[a-f0-9]{24}$/i.test(segment)) return "Details"
  return segment.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())
}

function AppSidebar({ role }: { role: Role }) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-4">
        <Logo />
        <p className="mono-label text-paper/60">{roleLabel[role]} dashboard</p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {dashboardNav[role].map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      onClick={() => setOpenMobile(false)}
                      render={<Link href={item.href} />}
                      className={
                        active
                          ? "border-l-2 border-ignition bg-white/10 font-semibold"
                          : "border-l-2 border-transparent"
                      }
                    >
                      <item.icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}

function DashboardBreadcrumbs() {
  const pathname = usePathname()
  const segments = pathname.split("/").filter(Boolean).slice(1)
  return (
    <Breadcrumb className="hidden min-w-0 sm:block">
      <BreadcrumbList>
        {segments.map((segment, index) => {
          const href = `/dashboard/${segments.slice(0, index + 1).join("/")}`
          const last = index === segments.length - 1
          return (
            <React.Fragment key={href}>
              <BreadcrumbItem>
                {last ? (
                  <BreadcrumbPage>{crumbLabel(segment)}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={href} />}>
                    {crumbLabel(segment)}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {last ? null : <BreadcrumbSeparator />}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function ProfileMenu({ role, user }: { role: Role; user: ShellUser }) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const base = `/dashboard/${role}`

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
        render={<Button variant="ghost" className="h-auto gap-2 px-2 py-1.5" />}
      >
        <Avatar className="size-8">
          {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
          <AvatarFallback className="bg-ignition font-mono text-xs text-ink">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden flex-col items-start text-left leading-tight md:flex">
          <span className="max-w-32 truncate text-sm font-semibold">{user.name}</span>
          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
            {roleLabel[role]}
          </Badge>
        </span>
        <ChevronDown className="size-4 text-graphite-muted" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup><DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold">{user.name}</span>
          <span className="font-mono text-xs font-normal text-graphite-muted">{user.email}</span>
        </DropdownMenuLabel></DropdownMenuGroup>
        <DropdownMenuSeparator />
        {role !== "admin" ? (
          <DropdownMenuItem render={<Link href={`${base}/profile`} />}>Profile</DropdownMenuItem>
        ) : null}
        <DropdownMenuItem render={<Link href="/" />}>
          <Store aria-hidden="true" />
          Back to marketplace
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={logout} disabled={pending}>
          <LogOut aria-hidden="true" />
          {pending ? "Signing out..." : "Logout"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function DashboardShell({
  role,
  user,
  children,
}: {
  role: Role
  user: ShellUser
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <AppSidebar role={role} />
      <SidebarInset className="min-w-0 bg-bone">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-bone-300 bg-bone/90 px-3 backdrop-blur md:px-5">
          <SidebarTrigger aria-label="Toggle sidebar" />
          <Separator orientation="vertical" className="mx-1 h-5" />
          <DashboardBreadcrumbs />
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label="Notifications" title="Notifications (coming soon)">
              <Bell aria-hidden="true" />
            </Button>
            <ProfileMenu role={role} user={user} />
          </div>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
