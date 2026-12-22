import * as React from "react"
import Image from "next/image"
import Link from "next/link"

import { BackButton } from "@/components/auth/BackButton"
import { Logo } from "@/components/shared/Logo"
import { unsplash } from "@/config/images"
import { cn } from "@/lib/utils"

const tabs = [
  { key: "login", label: "Log in", href: "/login" },
  { key: "register", label: "Create account", href: "/register" },
] as const

interface AuthShellProps {
  page: (typeof tabs)[number]["key"]
  /** The hang tag shown in front of the clothes rail. */
  tag: React.ReactNode
  children: React.ReactNode
}

export function AuthShell({ page, tag, children }: AuthShellProps) {
  return (
    <div className="grid min-h-dvh gap-2 bg-background p-2 md:p-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative h-60 overflow-hidden rounded-[2rem] bg-ink text-paper lg:sticky lg:top-3 lg:h-[calc(100dvh-1.5rem)] lg:min-h-[38rem] lg:rounded-[2.5rem]">
        <Image
          src={unsplash("photo-1567401893414-76b7b1e5a7a5", 1200)}
          alt=""
          fill
          preload
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-ink via-ink/55 to-ink/70"
        />
        <div className="absolute top-5 left-5 z-10 lg:top-8 lg:left-8">
          <Logo tone="light" shrinkOnMobile />
        </div>
        <div className="absolute top-0 right-5 origin-top scale-[0.56] max-lg:origin-top-right lg:inset-x-0 lg:mx-auto lg:w-fit lg:scale-100">
          {tag}
        </div>
        <div className="absolute bottom-6 left-5 max-w-[7.5rem] sm:max-w-xs lg:right-8 lg:bottom-9 lg:left-8 lg:max-w-md">
          <p className="display-wide text-xl sm:text-4xl xl:text-5xl">Give good things a second life.</p>
          <p className="mt-4 hidden max-w-sm text-paper/75 lg:block">
            Verified sellers, moderated listings and secure payments on every order.
          </p>
        </div>
      </aside>

      <main className="flex flex-col px-2 pt-3 pb-20 sm:px-8 md:px-12 lg:px-16 lg:py-6">
        <BackButton />
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-7 py-6">
          <nav
            aria-label="Account"
            className="grid grid-cols-2 rounded-full border border-bone-300 bg-bone-50 p-1"
          >
            {tabs.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={tab.key === page ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center justify-center rounded-full text-sm font-semibold transition-colors",
                  tab.key === page
                    ? "bg-graphite text-bone"
                    : "text-graphite-muted hover:text-graphite"
                )}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
          {children}
        </div>
      </main>
    </div>
  )
}

export function AuthHeading({ title, text }: { title: string; text: string }) {
  return (
    <header>
      <h1 className="display-wide text-4xl sm:text-5xl md:text-5xl lg:text-5xl">{title}</h1>
      <p className="mt-3 text-graphite-muted">{text}</p>
    </header>
  )
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-4 text-sm text-graphite-muted" aria-hidden="true">
      <span className="flex-1 border-t-2 border-dashed border-bone-300" />
      or
      <span className="flex-1 border-t-2 border-dashed border-bone-300" />
    </div>
  )
}
