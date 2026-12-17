"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { MobileNav } from "@/components/layout/MobileNav"
import { NavbarAuth } from "@/components/layout/NavbarAuth"
import { ThemeToggle } from "@/components/layout/ThemeToggle"
import { SearchBar } from "@/components/layout/SearchBar"
import { Container } from "@/components/shared/Container"
import { Logo } from "@/components/shared/Logo"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b border-bone-200 bg-bone/95 backdrop-blur">
      <Container className="flex h-16 items-center gap-2 md:h-18 md:gap-4">
        <MobileNav />
        <Logo />
        <nav aria-label="Main navigation" className="ml-6 hidden items-center gap-1 md:flex">
          {siteConfig.links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative px-3 py-2 text-sm font-semibold text-graphite transition-colors hover:text-graphite",
                  "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-ignition after:opacity-0 after:transition-opacity",
                  active && "after:opacity-100"
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
        <div className="ml-auto hidden w-full max-w-64 lg:block">
          <SearchBar />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-2 lg:ml-0">
          <ThemeToggle />
          <NavbarAuth />
        </div>
      </Container>
    </header>
  )
}
