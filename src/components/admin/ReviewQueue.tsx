import Link from "next/link"
import { ArrowRight, BadgeCheck, ListChecks } from "lucide-react"

import { cn } from "@/lib/utils"

/** The two things only an admin can clear. Orange when something is waiting. */
export function ReviewQueue({ sellers, listings }: { sellers: number; listings: number }) {
  const rows = [
    { href: "/dashboard/admin/sellers", label: "Seller applications", count: sellers, icon: BadgeCheck },
    { href: "/dashboard/admin/listings", label: "New listings", count: listings, icon: ListChecks },
  ]
  return (
    <section className="flex flex-col rounded-3xl border border-ink-600/60 bg-ink p-5 text-paper shadow-brand md:p-6">
      <h2 className="text-xl text-paper md:text-xl">Waiting for you</h2>
      <p className="mt-1 text-sm text-paper/70">
        {sellers + listings > 0 ? "Review these so people can start selling." : "Everything has been reviewed."}
      </p>
      <div className="mt-6 grid flex-1 gap-3 sm:max-xl:grid-cols-2">
        {rows.map(({ href, label, count, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "group flex items-center gap-4 rounded-2xl p-4 transition-colors",
              count > 0 ? "bg-ignition text-ink hover:bg-ignition-600" : "bg-ink-800 hover:bg-ink-600"
            )}
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-paper">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="display-wide block text-3xl tabular-nums">{count}</span>
              <span className="mt-1 block text-sm font-semibold">{label}</span>
            </span>
            <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  )
}
