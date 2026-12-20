"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import { SearchBar } from "@/components/layout/SearchBar"
import { Logo } from "@/components/shared/Logo"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useRole } from "@/hooks/useRole"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

export function MobileNav() {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()
  const { isAuthenticated, isPending } = useRole()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="lg:hidden"
          />
        }
      >
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[85%] sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>
            <Logo href="/" />
          </SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-4">
          {siteConfig.links.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-3 text-sm font-semibold text-graphite transition-colors hover:bg-bone-200",
                  active && "bg-ignition-100"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
        <div className="px-4">
          <p className="mono-label mb-2 text-graphite-muted">Find something</p>
          <SearchBar onNavigate={() => setOpen(false)} />
        </div>
        {!isPending && !isAuthenticated ? (
          <div className="grid grid-cols-2 gap-2 px-4">
            <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline" })}>
              Login
            </Link>
            <Link href="/register" onClick={() => setOpen(false)} className={buttonVariants()}>
              Register
            </Link>
          </div>
        ) : null}
        <div className="mt-auto border-t border-bone-200 p-4">
          <p className="font-mono text-xs text-graphite-muted">
            Verified · Moderated · Secure
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
