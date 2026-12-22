import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, Bot, HeartHandshake, Lock, Search, ShieldCheck } from "lucide-react"

import { CtaBand } from "@/components/home/CtaBand"
import { Reveal } from "@/components/motion/Reveal"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { buttonVariants } from "@/components/ui/button"
import { unsplash } from "@/config/images"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how Bechedaw.com builds a safer community marketplace for pre-owned goods with verified sellers, moderated listings and secure payments.",
}

const values = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    text: "Every seller is reviewed and every listing is moderated before it goes public. Safety comes before growth.",
  },
  {
    icon: HeartHandshake,
    title: "Community over clutter",
    text: "We help good things find a second home. Fewer throwaways, more value for real people in your community.",
  },
  {
    icon: Search,
    title: "Clarity in every deal",
    text: "Clear prices, structured listings, order tracking and honest reviews so buying pre-owned feels straightforward.",
  },
]

const safeguards = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    text: "Seller accounts are reviewed by an admin before they can list. Bad actors can be banned and removed from the marketplace.",
  },
  {
    icon: Lock,
    title: "Moderated listings",
    text: "Listings go through review before they appear publicly. Misleading or prohibited items are rejected with a clear reason.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    text: "Checkout runs through Stripe and the server verifies every payment. Prices are never trusted from the browser.",
  },
  {
    icon: Bot,
    title: "Honest discovery",
    text: "Search, filters and the AI assistant only surface real, available listings. No fake inventory and no paid placement.",
  },
]

const audiences = [
  {
    title: "For buyers",
    text: "Find verified pre-owned goods, pay securely, track your order and leave an honest review.",
    href: "/listings",
    action: "Browse listings",
  },
  {
    title: "For sellers",
    text: "Get approved, list what you no longer need and reach real buyers in a trusted space.",
    href: "/register?role=seller",
    action: "Become a seller",
  },
]

export default function AboutPage() {
  return (
    <main>
      <section className="px-2 pt-2 md:px-4 md:pt-3">
        <div className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink text-paper md:rounded-[2.5rem] lg:grid-cols-12">
          <Reveal className="flex flex-col justify-center gap-7 px-6 py-14 sm:px-10 lg:col-span-7 lg:py-24 lg:pr-6 lg:pl-14">
            <h1 className="display-wide text-[2.5rem] text-paper sm:text-6xl lg:text-6xl xl:text-7xl">
              A safer way to pass good things on.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-paper/75">
              Bechedaw.com is a community marketplace for pre-owned goods. We replace the chaos of
              social-media buy-and-sell groups with verified sellers, moderated listings and secure
              payments.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/listings" className={cn(buttonVariants({ size: "lg" }), "rounded-full")}>
                Browse listings
              </Link>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" }),
                  "rounded-full border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink"
                )}
              >
                Talk to us
              </Link>
            </div>
          </Reveal>
          <div className="relative min-h-80 lg:col-span-5">
            <Image
              src={unsplash("photo-1556742049-0cfed4f6a45d", 1100)}
              alt="A shopkeeper serving a customer across the counter"
              fill
              preload
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
            <span className="swing-tag absolute bottom-8 left-5 -rotate-6 bg-ignition py-3 pr-6 font-display text-xl font-extrabold text-ink md:text-2xl lg:left-0">
              No hidden fees
            </span>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-28">
        <Container className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <h2 className="display-wide text-3xl md:text-5xl">
              Buying used should feel as confident as buying new.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-graphite-muted">
              Social groups make it easy to post, but hard to trust. Bechedaw adds the structure that
              was missing: real seller verification, moderation before anything goes live, protected
              payments and reviews that hold everyone accountable. When something goes wrong,
              there&apos;s a clear path to report it.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col lg:col-span-5">
            {audiences.map((audience) => (
              <div
                key={audience.title}
                className="flex flex-col items-start gap-2 border-t-2 border-dashed border-bone-300 py-6 first:pt-6 last:pb-0"
              >
                <h3>{audience.title}</h3>
                <p className="text-graphite-muted">{audience.text}</p>
                <Link
                  href={audience.href}
                  className="mt-1 font-semibold underline decoration-ignition decoration-2 underline-offset-4 hover:decoration-4"
                >
                  {audience.action}
                </Link>
              </div>
            ))}
          </Reveal>
        </Container>
      </section>

      <section className="border-y border-bone-300 bg-bone-50 py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-12">
          <Reveal className="relative min-h-72 overflow-hidden rounded-[2rem] lg:col-span-5">
            <Image
              src={unsplash("photo-1567401893414-76b7b1e5a7a5", 1000)}
              alt="Neatly sorted second-hand clothes on rails"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
          </Reveal>
          <div className="flex flex-col gap-8 lg:col-span-7">
            <SectionHeading
              title="How we keep the community safe"
              description="Four checks stand between a listing and your money."
            />
            <Stagger className="flex flex-col">
              {safeguards.map(({ icon: Icon, title, text }) => (
                <StaggerItem
                  key={title}
                  whileHover={undefined}
                  className="flex gap-5 border-t border-bone-300 py-5 last:pb-0"
                >
                  <Icon className="mt-0.5 size-7 shrink-0 text-ignition" aria-hidden="true" />
                  <div>
                    <h3 className="text-xl md:text-xl">{title}</h3>
                    <p className="mt-1 text-graphite-muted">{text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="flex flex-col gap-10">
          <SectionHeading title="The principles we build by" />
          <Stagger className="grid gap-4 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <StaggerItem
                key={title}
                whileHover={undefined}
                className="flex flex-col gap-3 rounded-[2rem] border border-bone-300 bg-bone-50 p-6 md:p-8"
              >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-ink text-paper dark:bg-bone-300">
                  <Icon className="size-7" aria-hidden="true" />
                </span>
                <h3 className="mt-4">{title}</h3>
                <p className="leading-relaxed text-graphite-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      <CtaBand />
    </main>
  )
}
