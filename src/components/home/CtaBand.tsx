import Image from "next/image"

import { StartSellingButton } from "@/components/home/StartSellingButton"
import { Reveal } from "@/components/motion/Reveal"
import { unsplash } from "@/config/images"

export function CtaBand() {
  return (
    <section className="px-2 md:px-4">
      <Reveal className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink text-paper md:rounded-[2.5rem] lg:grid-cols-2">
        <div className="flex flex-col items-start justify-center gap-6 px-6 py-12 sm:px-10 lg:py-20 lg:pl-14">
          <h2 className="display-wide text-4xl text-paper md:text-5xl">
            Ready to sell what you no longer need?
          </h2>
          <p className="max-w-md text-lg text-paper/75">
            Apply as a seller, get verified and reach buyers across the community.
          </p>
          <StartSellingButton className="rounded-full" />
        </div>
        <div className="relative min-h-64 lg:min-h-0">
          <Image
            src={unsplash("photo-1555529669-e69e7aa0ba9a", 1000)}
            alt="Hands sorting through jackets on a clothes rail"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <span
            aria-hidden="true"
            className="swing-tag absolute top-8 left-6 -rotate-6 bg-ignition py-3 pr-6 font-display text-xl font-extrabold text-ink md:text-2xl"
          >
            Your price here
          </span>
        </div>
      </Reveal>
    </section>
  )
}
