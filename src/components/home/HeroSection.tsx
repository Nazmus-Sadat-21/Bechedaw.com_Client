import Link from "next/link"
import { BadgeCheck, ShieldCheck, Star } from "lucide-react"

import { HeroShowcase } from "@/components/home/HeroShowcase"
import { StartSellingButton } from "@/components/home/StartSellingButton"
import { SearchBar } from "@/components/layout/SearchBar"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const trust = [
  { icon: BadgeCheck, label: "Verified sellers" },
  { icon: ShieldCheck, label: "Secure payments" },
  { icon: Star, label: "Real buyer reviews" },
]

export function HeroSection() {
  return (
    <section id="banner" className="scroll-mt-20 px-2 pt-2 md:px-4 md:pt-3">
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink px-5 pt-12 pb-6 text-paper sm:px-10 md:rounded-[2.5rem] md:pt-16 lg:grid-cols-12 lg:gap-8 lg:py-14 lg:pr-10 lg:pl-14">
        <div className="relative z-10 flex min-w-0 flex-col gap-7 lg:col-span-7">
          <h1 className="display-wide text-[2.6rem] text-paper sm:text-6xl lg:text-6xl xl:text-[4.6rem]">
            Give good things a second life.
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-paper/75 sm:text-lg">
            Buy and sell pre-owned goods with people you can trust. We verify every seller, check
            every listing and protect every payment.
          </p>

          <SearchBar size="lg" className="max-w-xl" />

          <div className="flex flex-wrap gap-3">
            <StartSellingButton className="rounded-full" />
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "rounded-full border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink"
              )}
            >
              Explore listings
            </Link>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-paper/75">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-ignition" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <HeroShowcase />
        </div>
      </div>
    </section>
  )
}
