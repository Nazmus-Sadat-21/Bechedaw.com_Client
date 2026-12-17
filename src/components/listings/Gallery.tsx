"use client"

import * as React from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = React.useState(0)
  const current = images[active] ?? images[0]

  if (!current) {
    return <div className="aspect-[4/3] w-full rounded-xl bg-bone-200" aria-hidden="true" />
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-bone-200">
        <Image
          src={current}
          alt={`${title} - image ${active + 1}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto" aria-label="Listing images">
          {images.map((src, index) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === active}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-lg border-2 bg-bone-200 md:size-20",
                  index === active ? "border-ignition" : "border-transparent"
                )}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
