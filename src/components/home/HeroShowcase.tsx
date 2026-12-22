"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowUpRight, Pause, Play } from "lucide-react"

import { SwingTag } from "@/components/shared/SwingTag"
import { Skeleton } from "@/components/ui/skeleton"
import { unsplash } from "@/config/images"
import { cn } from "@/lib/utils"
import { publicService } from "@/services/public"

const SLIDE_MS = 5000

/** Rotating shop window of real featured listings, each with its price tag. */
export function HeroShowcase() {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const [held, setHeld] = React.useState(false)

  const { data, isPending } = useQuery({
    queryKey: ["listings", "featured"],
    queryFn: async () => (await publicService.getFeaturedListings(8)).data,
  })
  const items = (data ?? []).filter((listing) => listing.images?.[0]).slice(0, 4)
  const count = items.length
  const running = count > 1 && !paused && !held && !reduceMotion

  React.useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setIndex((current) => (current + 1) % count), SLIDE_MS)
    return () => clearTimeout(timer)
  }, [running, count, index])

  const current = items[index % Math.max(count, 1)]

  return (
    <div
      className="relative mx-auto w-full max-w-md lg:max-w-none"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div
        aria-hidden="true"
        className="absolute top-6 -right-24 size-[24rem] rounded-full bg-ignition lg:-top-20 lg:-right-36 lg:size-[27rem] xl:-right-32 xl:size-[34rem]"
      />
      <div className="relative">
        <div className="relative aspect-[4/5] max-h-[30rem] w-full overflow-hidden rounded-[1.75rem] bg-ink-800 shadow-2xl">
          {isPending ? (
            <Skeleton className="absolute inset-0 rounded-none bg-ink-600" />
          ) : current ? (
            <AnimatePresence initial={false}>
              <motion.div
                key={current._id}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Image
                  src={current.images[0]}
                  alt={current.title}
                  fill
                  loading="eager"
                  sizes="(min-width: 1024px) 38vw, 90vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
          ) : (
            <Image
              src={unsplash("photo-1493663284031-b7e3aefcae8e", 900)}
              alt="Grey sofa in a bright living room"
              fill
              sizes="(min-width: 1024px) 38vw, 90vw"
              className="object-cover"
            />
          )}

          {current ? (
            <Link
              href={`/listings/${current._id}`}
              className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl bg-ink/85 p-3 pl-4 text-paper backdrop-blur-md transition-colors hover:bg-ink"
            >
              <span className="min-w-0">
                <span className="block truncate font-display text-base font-extrabold">{current.title}</span>
                <span className="block truncate text-sm text-paper/70">{current.location}</span>
              </span>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-paper text-ink">
                <ArrowUpRight className="size-5" aria-hidden="true" />
              </span>
            </Link>
          ) : null}
        </div>

        {current ? (
          <motion.div
            key={current._id}
            className="absolute top-7 -left-2 origin-[1.2rem_50%] drop-shadow-xl sm:-left-6"
            initial={{ rotate: reduceMotion ? -5 : -22 }}
            animate={{ rotate: -5 }}
            transition={{ type: "spring", stiffness: 90, damping: 6 }}
          >
            <SwingTag value={current.price} className="bg-paper py-2.5 pr-5 text-2xl sm:text-3xl" />
          </motion.div>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="relative mt-3 flex items-center gap-2">
          {items.map((item, position) => (
            <button
              key={item._id}
              type="button"
              onClick={() => setIndex(position)}
              aria-label={`Show ${item.title}`}
              aria-pressed={item === current}
              className={cn(
                "relative h-14 flex-1 overflow-hidden rounded-xl border-2 transition-opacity",
                item === current ? "border-paper" : "border-transparent opacity-60 hover:opacity-100"
              )}
            >
              <Image src={item.images[0]} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
          {reduceMotion ? null : (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-colors hover:bg-ink-600"
            >
              {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
            </button>
          )}
        </div>
      ) : null}
    </div>
  )
}
