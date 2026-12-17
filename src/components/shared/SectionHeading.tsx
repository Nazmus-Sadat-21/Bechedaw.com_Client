import * as React from "react"

import { cn } from "@/lib/utils"

interface SectionHeadingProps extends Omit<React.ComponentProps<"div">, "title"> {
  eyebrow?: string
  title: React.ReactNode
  description?: string
  align?: "left" | "center"
  action?: React.ReactNode
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  className,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className
      )}
      {...props}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <div
            className={cn(
              "mono-label mb-3 flex items-center gap-2 text-graphite-muted",
              align === "center" && "justify-center"
            )}
          >
            <span className="h-0.5 w-6 bg-ignition" aria-hidden="true" />
            {eyebrow}
          </div>
        ) : null}
        <h2>{title}</h2>
        {description ? (
          <p className="mt-3 text-sm leading-relaxed text-graphite-muted md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
