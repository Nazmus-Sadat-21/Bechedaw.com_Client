"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sparkles, Store } from "lucide-react"

import { AccountMenu } from "@/components/layout/AccountMenu"
import { NotificationBell } from "@/components/notifications/NotificationBell"
import { Logo } from "@/components/shared/Logo"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarFooter,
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
import { openAssistant } from "@/lib/assistant-events"
import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import type { Role } from "@/types"

export interface ShellUser {
  name: string
  email: string
  image?: string | null
}

function crumbLabel(segment: string) {
  if (/^[a-f0-9]{24}$/i.test(segment)) return "Details"
  if (["user", "seller", "admin"].includes(segment)) return "Dashboard"
  return segment.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())
}

function AppSidebar({ role }: { role: Role }) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()
  // Nested links such as /listings and /listings/create both match; only the closest one is current.
  const activeHref = dashboardNav[role]
    .filter((item) => pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`)))
    .reduce((closest, item) => (item.href.length > closest.length ? item.href : closest), "")

  return (
    <Sidebar>
      <SidebarHeader className="px-5 pt-6 pb-4">
        <Logo tone="light" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5 px-1">
              {dashboardNav[role].map((item) => {
                const active = item.href === activeHref
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                      render={<Link href={item.href} />}
                      className={cn(
                        "group/link h-12 gap-3 rounded-2xl px-2 text-[0.95rem] font-medium text-paper/75 transition-colors hover:bg-ink-800 hover:text-paper",
                        active &&
                          "bg-ignition! font-bold text-ink! hover:bg-ignition! hover:text-ink!"
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors",
                          active ? "bg-ink text-paper" : "bg-ink-800 text-paper/80 group-hover/link:bg-ink-600"
                        )}
                      >
                        <item.icon aria-hidden="true" />
                      </span>
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <Link
          href="/listings"
          onClick={() => setOpenMobile(false)}
          className="group/shop relative block overflow-hidden rounded-3xl bg-ink-800 p-4 text-paper transition-colors hover:bg-ink-600"
        >
          <span
            aria-hidden="true"
            className="absolute -right-6 -bottom-8 size-24 rounded-full bg-ignition transition-transform duration-500 group-hover/shop:scale-125 motion-reduce:transform-none"
          />
          <span className="relative block font-display text-lg leading-tight font-extrabold">Back to the shop</span>
          <span className="relative mt-1 block max-w-32 text-sm text-paper/70">See what was listed today</span>
          <Store className="absolute right-3 bottom-3 size-6 text-ink" aria-hidden="true" />
        </Link>
      </SidebarFooter>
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

export function DashboardShell({
  role,
  user,
  children,
}: {
  role: Role
  user: ShellUser
  children: React.ReactNode
}) {
  // The live session wins over the server-rendered user, so profile edits show up at once.
  const { data: session } = useSession()

  return (
    <SidebarProvider>
      <AppSidebar role={role} />
      <SidebarInset className="min-w-0 bg-bone">
        <header className="sticky top-2 z-20 mx-2 mt-2 flex h-14 items-center gap-2 rounded-2xl border border-bone-300 bg-bone-50/90 px-2 shadow-brand backdrop-blur-xl md:mx-4 md:px-3">
          <SidebarTrigger aria-label="Toggle sidebar" />
          <Separator orientation="vertical" className="mx-1 h-5! self-center!" />
          <DashboardBreadcrumbs />
          <div className="ml-auto flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              onClick={openAssistant}
              aria-label="Ask the assistant"
              className="rounded-xl px-3 shadow-none"
            >
              <Sparkles aria-hidden="true" />
              <span className="hidden md:inline">Ask AI</span>
            </Button>
            <NotificationBell />
            <AccountMenu role={role} user={session?.user ?? user} inDashboard />
          </div>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 pt-6 md:p-6 md:pt-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
