"use client"

import * as React from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

interface GalleryProps {
  images: string[]
  title: string
  sold?: boolean
}

const arrowClass =
  "absolute top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-bone-50 text-graphite shadow-brand transition-colors hover:bg-ignition hover:text-ink"

export function Gallery({ images, title, sold = false }: GalleryProps) {
  const [active, setActive] = React.useState(0)
  const current = images[active] ?? images[0]

  if (!current) {
    return <div className="aspect-[5/4] w-full rounded-[2rem] bg-bone-200" aria-hidden="true" />
  }

  const step = (by: number) => setActive((index) => (index + by + images.length) % images.length)

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[2rem] bg-bone-200 md:rounded-[2.5rem]">
        <Image
          src={current}
          alt={`${title} - image ${active + 1}`}
          fill
          preload
          sizes="(min-width: 1024px) 58vw, 100vw"
          className={cn("object-cover", sold && "grayscale")}
        />
        {sold ? (
          <span className="swing-tag absolute top-8 left-6 -rotate-6 bg-ink py-3 pr-6 font-display text-2xl font-extrabold text-paper">
            Sold
          </span>
        ) : null}
        {images.length > 1 ? (
          <>
            <button type="button" onClick={() => step(-1)} aria-label="Previous image" className={cn(arrowClass, "left-4")}>
              <ChevronLeft className="size-6" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next image" className={cn(arrowClass, "right-4")}>
              <ChevronRight className="size-6" aria-hidden="true" />
            </button>
            <span className="absolute right-4 bottom-4 rounded-full bg-ink/85 px-3 py-1 text-sm font-semibold text-paper tabular-nums">
              {active + 1} of {images.length}
            </span>
          </>
        ) : null}
      </div>
      {images.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto p-0.5" aria-label="Listing images">
          {images.map((src, index) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === active}
                className={cn(
                  "relative block h-16 w-20 overflow-hidden rounded-2xl border-[3px] bg-bone-200 transition-opacity md:h-20 md:w-28",
                  index === active ? "border-ignition" : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                <Image src={src} alt="" fill sizes="112px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
