"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { StatusBadge } from "@/components/shared/StatusBadge"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useRole } from "@/hooks/useRole"
import { cn } from "@/lib/utils"
import type { Order } from "@/types"

interface BannerLink {
  href: string
  label: string
}

interface WelcomeBannerProps {
  message: string
  primary: BannerLink
  secondary: BannerLink
  /** Shown on the right with its photo and status. */
  order?: Order
  orderLabel: string
  orderHref: string
  loading?: boolean
}

/** Greeting with the latest order, so the first thing people see is where it is. */
export function WelcomeBanner({ message, primary, secondary, order, orderLabel, orderHref, loading }: WelcomeBannerProps) {
  const { session } = useRole()
  const firstName = session?.user.name?.trim().split(/\s+/)[0]
  const image = order?.listing.images?.[0]

  return (
    <section className="relative grid items-center gap-8 overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink p-6 text-paper md:p-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <span
        aria-hidden="true"
        className="absolute -right-24 -bottom-40 size-96 rounded-full bg-ignition max-xl:-bottom-64"
      />
      <div className="relative">
        <h1 className="display-wide text-4xl break-words text-paper md:text-5xl lg:text-6xl">
          {firstName ? `Hi, ${firstName}.` : "Hi there."}
        </h1>
        <p className="mt-4 max-w-md text-lg text-paper/75">
          {message}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={primary.href} className={cn(buttonVariants({ size: "lg" }), "rounded-full")}>
            {primary.label}
          </Link>
          <Link
            href={secondary.href}
            className={cn(
              buttonVariants({ size: "lg", variant: "outline" }),
              "rounded-full border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink"
            )}
          >
            {secondary.label}
          </Link>
        </div>
      </div>

      {loading ? (
        <Skeleton className="relative h-28 rounded-3xl bg-ink-600" />
      ) : order ? (
        <Link
          href={orderHref}
          className="group relative flex items-center gap-4 rounded-3xl bg-bone-50 p-3 pr-4 text-graphite shadow-2xl"
        >
          <span className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-bone-200">
            {image ? <Image src={image} alt="" fill sizes="96px" className="object-cover" /> : null}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-graphite-muted">{orderLabel}</span>
            <span className="mt-0.5 mb-2 line-clamp-2 font-display text-lg leading-tight font-extrabold">
              {order.listing.title}
            </span>
            <StatusBadge status={order.status} kind="order" />
          </span>
          <ArrowUpRight
            className="size-5 shrink-0 self-start transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </section>
  )
}
