import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  HeartHandshake,
  Lock,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react"

import { CtaBand } from "@/components/home/CtaBand"
import { Reveal } from "@/components/motion/Reveal"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { buttonVariants } from "@/components/ui/button"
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
    text: "Every seller is reviewed and every listing is moderated before it goes public. Safety is the product, not a feature.",
  },
  {
    icon: HeartHandshake,
    title: "Community over clutter",
    text: "We help good things find a second home. Fewer throwaways, more value for real people in your community.",
  },
  {
    icon: Search,
    title: "Clarity in every deal",
    text: "Clear prices, structured listings, order tracking and honest reviews — so buying pre-owned feels straightforward.",
  },
]

const safeguards = [
  {
    num: "01",
    icon: BadgeCheck,
    title: "Verified sellers",
    text: "Seller accounts are reviewed by an admin before they can list. Bad actors can be banned and removed from the marketplace.",
  },
  {
    num: "02",
    icon: Lock,
    title: "Moderated listings",
    text: "Listings go through review before they appear publicly. Misleading or prohibited items are rejected with a clear reason.",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "Secure payments",
    text: "Checkout runs through Stripe and the server verifies every payment. Prices are never trusted from the browser.",
  },
  {
    num: "04",
    icon: Bot,
    title: "Honest discovery",
    text: "Search, filters and the AI assistant only surface real, available listings — no fake inventory, no paid placement tricks.",
  },
]

const stats = [
  { value: "3", label: "Layers of trust" },
  { value: "100%", label: "Listings moderated" },
  { value: "0", label: "Hidden fees" },
]

export default function AboutPage() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-bone-200 bg-bone-50 py-16 md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full border-[3rem] border-ignition/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-8 size-40 rounded-full bg-ignition/10"
        />
        <Container className="relative grid items-end gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Reveal className="flex flex-col gap-5">
            <p className="mono-label flex items-center gap-2 text-graphite-muted">
              <span className="h-0.5 w-6 bg-ignition" aria-hidden="true" />
              About Bechedaw
            </p>
            <h1 className="max-w-3xl">
              A safer way to give{" "}
              <span className="underline decoration-ignition decoration-4 underline-offset-4">
                good things
              </span>{" "}
              a second life.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-graphite-muted md:text-lg">
              Bechedaw.com is a community marketplace for pre-owned goods. We replace the chaos of
              social-media buy-and-sell groups with verified sellers, moderated listings, secure
              payments, and real accountability.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/listings" className={buttonVariants({ size: "lg" })}>
                Browse listings
                <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Talk to us
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="grid grid-cols-3 gap-3 sm:gap-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-bone-300 bg-bone p-4 sm:p-5"
              >
                <p className="display-number text-graphite">
                  {stat.value}
                  <span className="text-ignition">.</span>
                </p>
                <p className="mono-label mt-3 text-graphite-muted">{stat.label}</p>
              </div>
            ))}
          </Reveal>
        </Container>
      </section>

      {/* Mission */}
      <section className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-5">
            <SectionHeading
              eyebrow="Our mission"
              title="Built for people, not just listings."
              description="Buying used should feel as confident as buying new. We built Bechedaw so neighbors can trade quality goods without the noise, scams, and guesswork."
            />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="surface-card flex flex-col gap-6 p-6 md:p-8">
              <div className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink text-paper">
                  <Users className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-bold">A marketplace that answers to its community</h3>
                  <p className="mt-2 text-sm leading-relaxed text-graphite-muted md:text-base">
                    Social groups make it easy to post, but hard to trust. Bechedaw adds the structure
                    that was missing: real seller verification, listing moderation before anything goes
                    live, protected payments, and reviews that hold everyone accountable. When something
                    goes wrong, there&apos;s a clear path to report it.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 border-t border-bone-200 pt-6 sm:grid-cols-2">
                <div>
                  <p className="mono-label text-graphite-muted">For buyers</p>
                  <p className="mt-2 text-sm text-graphite-muted">
                    Find verified pre-owned goods, pay securely, track your order, and review with confidence.
                  </p>
                </div>
                <div>
                  <p className="mono-label text-graphite-muted">For sellers</p>
                  <p className="mt-2 text-sm text-graphite-muted">
                    Get approved, list what you no longer need, and reach real buyers in a trusted space.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* How we keep the community safe */}
      <section className="border-y border-bone-200 bg-bone-50 py-16 md:py-24">
        <Container className="flex flex-col gap-10">
          <SectionHeading
            eyebrow="Safety by design"
            title="How we keep the community safe"
            description="Trust isn't a badge we add at the end. It's built into every step of the marketplace."
          />
          <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {safeguards.map(({ num, icon: Icon, title, text }) => (
              <StaggerItem
                key={title}
                className="group flex h-full flex-col rounded-2xl border border-bone-300 bg-bone p-6 transition-all hover:-translate-y-1 hover:shadow-brand-hover"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-ink text-paper">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-4xl font-black leading-none tracking-[-0.04em] text-graphite/15">
                    {num}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite-muted">{text}</p>
                <div className="mt-auto pt-5">
                  <span className="block h-0.5 w-10 bg-ignition/40 transition-all group-hover:w-16 group-hover:bg-ignition" aria-hidden="true" />
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Values */}
      <section className="py-16 md:py-24">
        <Container className="flex flex-col gap-10">
          <SectionHeading
            eyebrow="Our values"
            title="The principles we build by"
            description="Simple ideas that keep the marketplace fair, useful, and human."
            align="center"
          />
          <Stagger className="grid gap-6 md:grid-cols-3">
            {values.map(({ icon: Icon, title, text }, index) => (
              <StaggerItem key={title} className="relative flex flex-col gap-4 p-2 md:p-4">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 right-2 font-display text-7xl font-black leading-none tracking-[-0.05em] text-graphite/[0.05]"
                >
                  0{index + 1}
                </span>
                <span className="flex size-10 items-center justify-center rounded-lg bg-ignition/15 text-graphite">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="text-sm leading-relaxed text-graphite-muted">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Closing CTA */}
      <CtaBand />

      <section className="border-t border-bone-200 bg-bone-50 py-12">
        <Container className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-xl font-black tracking-[-0.02em]">Have a question?</p>
            <p className="mt-1 text-sm text-graphite-muted">We&apos;re real people and we read every message.</p>
          </div>
          <Link href="/contact" className={cn(buttonVariants({ variant: "secondary" }), "shrink-0")}>
            Contact us
            <ArrowRight aria-hidden="true" />
          </Link>
        </Container>
      </section>
    </main>
  )
}
