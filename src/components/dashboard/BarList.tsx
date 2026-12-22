import Image from "next/image"

import { cn } from "@/lib/utils"

export interface BarListRow {
  label: string
  count: number
  /** Background class of the bar. */
  bar?: string
  image?: string | null
}

/** Labelled bars for comparing a few counts. Bars are relative to `max`, by default the sum. */
export function BarList({
  title,
  description,
  rows,
  max = rows.reduce((sum, row) => sum + row.count, 0),
}: {
  title: string
  description: string
  rows: BarListRow[]
  max?: number
}) {
  return (
    <section className="flex flex-col rounded-3xl border border-bone-300 bg-bone-50 p-5 shadow-brand md:p-6">
      <h2 className="text-xl md:text-xl">{title}</h2>
      <p className="mt-1 text-sm text-graphite-muted">{description}</p>
      <dl className="mt-6 flex flex-1 flex-col justify-around gap-5">
        {rows.map(({ label, count, bar = "bg-ignition", image }) => (
          <div key={label} className="flex items-center gap-3">
            {image ? (
              <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-bone-200">
                <Image src={image} alt="" fill sizes="44px" className="object-cover" />
              </span>
            ) : null}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="truncate font-semibold">{label}</dt>
                <dd className="font-display text-xl font-extrabold tabular-nums">{count}</dd>
              </div>
              <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-bone-200" aria-hidden="true">
                <div className={cn("h-full rounded-full", bar)} style={{ width: `${max ? (count / max) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}
