import * as React from "react"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const tones = {
  default: "hover:bg-graphite hover:text-bone",
  accent: "bg-ignition text-ink hover:bg-ignition-600",
  danger: "text-danger hover:bg-danger hover:text-bone-50",
}

/** Shared look for icon-only table actions. */
export function iconActionClass(tone: keyof typeof tones = "default") {
  return cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "rounded-xl bg-bone-200/70 shadow-none",
    tones[tone]
  )
}

interface IconActionProps {
  /** Read by screen readers and shown as the tooltip. */
  label: string
  icon: React.ReactNode
  tone?: keyof typeof tones
  href?: string
  onClick?: () => void
  disabled?: boolean
}

export function IconAction({ label, icon, tone, href, onClick, disabled }: IconActionProps) {
  const className = iconActionClass(tone)
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          href ? (
            <Link href={href} aria-label={label} className={className} />
          ) : (
            <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className={className} />
          )
        }
      >
        {icon}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
