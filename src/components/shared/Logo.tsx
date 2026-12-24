"use client"

import * as React from "react"
import Link from "next/link"

import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  href?: string | null
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  showDomain?: boolean
  compact?: boolean
  /** Drops ".com" below 400px so tight bars such as the navbar do not overflow. */
  shrinkOnMobile?: boolean
  /** "light" is for always-dark surfaces such as the footer. */
  tone?: "default" | "light"
}

export function Logo({
  className,
  href = "/",
  onClick,
  showDomain = true,
  compact = false,
  shrinkOnMobile = false,
  tone = "default",
}: LogoProps) {
  const mark = (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg bg-ignition font-display text-xl font-black leading-none text-ink",
        className
      )}
    >
      B
    </span>
  )

  if (compact) {
    if (href === null) return mark
    return (
      <Link href={href} onClick={onClick} aria-label="Bechedaw home" className="inline-flex rounded-lg">
        {mark}
      </Link>
    )
  }

  const content = (
    <span className="inline-flex items-center gap-2">
      {mark}
      <span
        className={cn(
          "font-display text-xl font-black tracking-[-0.04em]",
          shrinkOnMobile && "max-[400px]:text-lg max-[340px]:hidden",
          tone === "light" ? "text-paper" : "text-graphite"
        )}
      >
        bechedaw
        {showDomain ? (
          <span
            className={cn(
              tone === "light" ? "text-paper/60" : "text-graphite/60",
              shrinkOnMobile && "max-[400px]:hidden"
            )}
          >
            .com
          </span>
        ) : null}
      </span>
    </span>
  )

  if (href === null) return content

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Bechedaw home"
      className="inline-flex rounded-lg transition-opacity hover:opacity-80"
    >
      {content}
    </Link>
  )
}
