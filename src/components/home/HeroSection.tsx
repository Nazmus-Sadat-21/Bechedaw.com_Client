import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, ShieldCheck, Star } from "lucide-react"

import { StartSellingButton } from "@/components/home/StartSellingButton"
import { SearchBar } from "@/components/layout/SearchBar"
import { Reveal } from "@/components/motion/Reveal"
import { Container } from "@/components/shared/Container"
import { buttonVariants } from "@/components/ui/button"

const img = (id: string, w: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`

const trust = [
  { icon: BadgeCheck, label: "Verified sellers" },
  { icon: ShieldCheck, label: "Secure payments" },
  { icon: Star, label: "Real buyer reviews" },
]

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:radial-gradient(var(--bone-300)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-32 size-[28rem] rounded-full bg-ignition/15 blur-3xl"
      />

      <Container className="relative grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:py-24">
        <Reveal className="flex flex-col gap-6 lg:col-span-7">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-bone-50 px-3 py-1 font-mono text-[11px] tracking-widest uppercase">
            <span className="size-1.5 rounded-full bg-ignition" aria-hidden="true" />
            Verified · Moderated · Secure
          </p>

          <h1 className="text-4xl leading-[1.02] font-black tracking-[-0.04em] sm:text-5xl lg:text-6xl xl:text-7xl">
            Give good things{" "}
            <span className="relative inline-block whitespace-nowrap">
              <span className="relative z-10">a second life.</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 z-0 h-3 bg-ignition/70 sm:bottom-2 sm:h-4"
              />
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-graphite-muted sm:text-lg">
            Bechedaw is a community marketplace for pre-owned goods. Every seller is verified,
            every listing is moderated and every payment is protected.
          </p>

          <SearchBar className="max-w-xl" />

          <div className="flex flex-wrap gap-3">
            <StartSellingButton />
            <Link href="/listings" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Explore Listings
            </Link>
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-sm text-graphite-muted">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-ignition" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1} className="relative lg:col-span-5">
          <div className="grid h-80 grid-cols-5 grid-rows-2 gap-3 sm:h-[26rem] lg:h-[32rem]">
            <figure className="relative col-span-3 row-span-2 overflow-hidden rounded-2xl bg-bone-200">
              <Image
                src={img("photo-1523275335684-37898b6baf30", 700)}
                alt="Wrist watch on a table"
                fill
                priority
                sizes="(min-width: 1024px) 25vw, 55vw"
                className="object-cover"
              />
            </figure>
            <figure className="relative col-span-2 overflow-hidden rounded-2xl bg-bone-200">
              <Image
                src={img("photo-1505740420928-5e560c06d30e", 500)}
                alt="Over-ear headphones"
                fill
                sizes="(min-width: 1024px) 18vw, 35vw"
                className="object-cover"
              />
            </figure>
            <figure className="relative col-span-2 overflow-hidden rounded-2xl bg-bone-200">
              <Image
                src={img("photo-1526170375885-4d8ecf77b99f", 500)}
                alt="Vintage camera"
                fill
                sizes="(min-width: 1024px) 18vw, 35vw"
                className="object-cover"
              />
            </figure>
          </div>

          <div className="absolute -bottom-4 left-3 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-brand sm:-left-4">
            <span className="flex size-9 items-center justify-center rounded-full bg-ignition text-ink">
              <BadgeCheck className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm leading-tight font-bold">Verified seller</p>
              <p className="font-mono text-[11px] text-graphite-muted">Approved by our team</p>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
