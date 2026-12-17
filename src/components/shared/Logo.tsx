import Link from "next/link"

import { cn } from "@/lib/utils"

interface LogoProps {
  className?: string
  href?: string | null
  showDomain?: boolean
  compact?: boolean
}

export function Logo({
  className,
  href = "/",
  showDomain = true,
  compact = false,
}: LogoProps) {
  const mark = (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg bg-ignition font-display text-xl font-black leading-none text-graphite",
        className
      )}
    >
      B
    </span>
  )

  if (compact) {
    if (href === null) return mark
    return (
      <Link href={href} aria-label="Bechedaw home" className="inline-flex rounded-lg">
        {mark}
      </Link>
    )
  }

  const content = (
    <span className="inline-flex items-center gap-2">
      {mark}
      <span className="font-display text-xl font-black tracking-[-0.04em] text-graphite">
        bechedaw
        {showDomain ? <span className="text-graphite/60">.com</span> : null}
      </span>
    </span>
  )

  if (href === null) return content

  return (
    <Link href={href} aria-label="Bechedaw home" className="inline-flex rounded-lg">
      {content}
    </Link>
  )
}
