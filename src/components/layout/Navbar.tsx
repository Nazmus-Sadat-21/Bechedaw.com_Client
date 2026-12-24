"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"

import { MobileNav } from "@/components/layout/MobileNav"
import { NavbarAuth } from "@/components/layout/NavbarAuth"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { SearchBar } from "@/components/layout/SearchBar"
import { Logo } from "@/components/shared/Logo"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()
  const [hovered, setHovered] = React.useState<string | null>(null)

  const handleLogoClick = React.useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    // On the home page, smoothly scroll to the banner instead of reloading.
    // Elsewhere, let Next.js navigate to /#banner (html has scroll-behavior: smooth).
    const banner = document.getElementById("banner")
    if (!banner) return
    event.preventDefault()
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    banner.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" })
  }, [])

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 md:px-4 md:pt-3">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-1 rounded-2xl border border-bone-300 bg-bone-50/90 px-1.5 shadow-brand backdrop-blur-xl sm:gap-2 sm:px-3 md:gap-4">
        <MobileNav />
        <Logo shrinkOnMobile href="/#banner" onClick={handleLogoClick} />
        <nav
          aria-label="Main navigation"
          onMouseLeave={() => setHovered(null)}
          className="ml-2 hidden items-center lg:flex xl:ml-6"
        >
          {siteConfig.links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHovered(link.href)}
                onFocus={() => setHovered(link.href)}
                onBlur={() => setHovered(null)}
                className={cn(
                  "relative rounded-xl px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors xl:px-3.5",
                  active || hovered === link.href ? "text-graphite" : "text-graphite-muted"
                )}
              >
                {hovered === link.href ? (
                  <motion.span
                    layoutId="nav-hover"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-bone-200"
                    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                  />
                ) : null}
                <span className="relative">{link.label}</span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-1 h-[3px] rounded-full bg-ignition xl:inset-x-3.5"
                  />
                ) : null}
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto hidden min-w-0 max-w-60 flex-1 xl:block">
          <SearchBar />
        </div>
        <div className="ml-auto flex shrink-0 items-center sm:gap-1 xl:ml-0">
          <ThemeToggle />
          <NavbarAuth />
        </div>
      </div>
    </header>
  )
}
