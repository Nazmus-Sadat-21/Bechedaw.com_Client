import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  CreditCard,
  FileText,
  Scale,
  Shield,
  Star,
  UserRound,
} from "lucide-react"

import { Reveal } from "@/components/motion/Reveal"
import { Container } from "@/components/shared/Container"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Read the Bechedaw.com terms for accounts, listings, payments, reviews, and community rules.",
}

const sections = [
  {
    id: "accounts",
    num: "01",
    icon: UserRound,
    title: "Accounts & eligibility",
    intro: "A Bechedaw account is your identity on the marketplace. You are responsible for keeping it accurate and secure.",
    points: [
      "Provide accurate information when you register and keep your profile up to date.",
      "You are responsible for activity that happens under your account. Keep your password private.",
      "Buyer accounts can browse, buy, wishlist, and review. Seller features are available only after a seller application is reviewed and approved by an admin.",
      "We may suspend or ban accounts that break these terms, abuse the platform, or put the community at risk.",
    ],
  },
  {
    id: "listings",
    num: "02",
    icon: BadgeCheck,
    title: "Listings & selling",
    intro: "Bechedaw is built on honest listings. Sellers must describe items clearly, and every listing is reviewed before it goes public.",
    points: [
      "Sellers may only list items they own and have the right to sell. Listings must be accurate, complete, and not misleading.",
      "All listings are subject to moderation. We may approve, reject, or remove a listing that violates these terms or our quality standards.",
      "The price, condition, and description shown on a listing must match the item being sold.",
      "Sellers are responsible for fulfilling confirmed orders promptly and marking orders as shipped when dispatched.",
    ],
  },
  {
    id: "payments",
    num: "03",
    icon: CreditCard,
    title: "Payments & refunds",
    intro: "Payments are handled through secure checkout. We verify payments on the server before confirming an order.",
    points: [
      "Buyers pay through the checkout flow shown at purchase time. The payable price is determined by the server from the listing — never by the buyer.",
      "An order is confirmed only after payment is successfully verified. Do not treat an unverified payment as a completed purchase.",
      "If something goes wrong with a paid order, you may request a refund from your order details. Refund decisions are handled by an admin after review.",
      "Unpaid orders may be cancelled before payment is completed. Once an item is delivered, the order is considered complete unless a refund is approved.",
    ],
  },
  {
    id: "reviews",
    num: "04",
    icon: Star,
    title: "Reviews & community conduct",
    intro: "Reviews help the community shop with confidence. They should be honest, fair, and based on a real experience.",
    points: [
      "Only buyers who have received an order can review the related listing. One review per order keeps feedback genuine.",
      "Reviews must be truthful and respectful. Do not post spam, harassment, hate, or misleading claims.",
      "We may remove reviews that violate these rules. Repeated abuse can lead to account restrictions.",
      "Sellers may not manipulate ratings, including by creating fake purchases or pressuring buyers unfairly.",
    ],
  },
  {
    id: "prohibited",
    num: "05",
    icon: Ban,
    title: "Prohibited items & behavior",
    intro: "To keep Bechedaw safe, some items and behaviors are not allowed on the platform.",
    points: [
      "Do not list illegal, stolen, counterfeit, dangerous, or regulated items that cannot be sold lawfully.",
      "Do not post fraudulent listings, fake documents, misleading photos, or content that infringes someone else’s rights.",
      "Do not attempt to bypass moderation, payment verification, or account restrictions.",
      "Do not harass other users, scrape the platform abusively, or interfere with the security or operation of the service.",
    ],
  },
  {
    id: "privacy",
    num: "06",
    icon: Shield,
    title: "Privacy & data",
    intro: "We collect only what we need to run the marketplace and keep it safe.",
    points: [
      "We use your account information to provide the service: authentication, orders, seller verification, support, and platform safety.",
      "Payment card details are processed by Stripe. Bechedaw does not store your full card number.",
      "Documents submitted for seller verification are handled for review purposes. Do not upload sensitive real-world documents beyond what is requested; use demo documents where instructed.",
      "If you need help with your data or account, contact us and we’ll assist you through the support channel.",
    ],
  },
]

const quickLinks = sections.map((s) => ({ id: s.id, num: s.num, title: s.title }))

export default function TermsPage() {
  return (
    <main>
      <section className="border-b border-bone-200 bg-bone-50 py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end">
          <Reveal className="flex flex-col gap-5">
            <p className="mono-label flex items-center gap-2 text-graphite-muted">
              <span className="h-0.5 w-6 bg-ignition" aria-hidden="true" />
              Terms &amp; Conditions
            </p>
            <h1 className="max-w-3xl">
              Clear rules for a{" "}
              <span className="underline decoration-ignition decoration-4 underline-offset-4">
                fair marketplace.
              </span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-graphite-muted md:text-lg">
              These terms explain how Bechedaw.com works — what you can expect from us, and what we
              expect from everyone who buys, sells, or browses here.
            </p>
            <p className="font-mono text-xs uppercase tracking-widest text-graphite-muted">
              Last updated: <span className="text-graphite">April 2026</span>
            </p>
          </Reveal>

          <Reveal delay={0.1} className="rounded-2xl border border-bone-300 bg-bone p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-ink text-paper">
                <Scale className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="mono-label text-graphite-muted">The short version</p>
                <p className="text-sm font-semibold text-graphite">Be honest. Be safe. Be respectful.</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-graphite-muted">
              Use real information, list real items, pay through the platform, and treat people fairly.
              If a rule is broken, we may remove content or restrict accounts to protect the community.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <Reveal>
              <div className="surface-card p-6">
                <p className="mono-label text-graphite-muted">On this page</p>
                <nav aria-label="Terms sections" className="mt-4">
                  <ul className="flex flex-col">
                    {quickLinks.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="group flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-graphite-muted transition-colors hover:bg-bone-200/60 hover:text-graphite"
                        >
                          <span className="font-mono text-[11px] text-graphite-muted/70 group-hover:text-ignition">
                            {item.num}
                          </span>
                          <span className="font-medium">{item.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="mt-6 border-t border-bone-200 pt-5">
                  <p className="text-sm text-graphite-muted">Have a question about these terms?</p>
                  <Link
                    href="/contact"
                    className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-graphite underline decoration-ignition underline-offset-4"
                  >
                    Contact support
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </aside>

          <div className="flex flex-col gap-6 lg:col-span-8">
            {sections.map(({ id, num, icon: Icon, title, intro, points }) => (
              <Reveal key={id}>
                <article
                  id={id}
                  className="scroll-mt-24 rounded-2xl border border-bone-300 bg-bone-50 p-6 md:p-8"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-bone-200 text-graphite">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="font-mono text-xs text-graphite-muted">{num}</span>
                        <h2 className="text-xl font-black tracking-[-0.02em] md:text-2xl">{title}</h2>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-graphite-muted md:text-base">
                        {intro}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-6 flex flex-col gap-3 border-t border-bone-200 pt-6">
                    {points.map((point) => (
                      <li key={point} className="flex gap-3 text-sm leading-relaxed text-graphite-muted">
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-ignition"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}

            <Reveal>
              <div className="rounded-2xl border border-bone-300 bg-ink p-6 text-paper md:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ignition text-ink">
                    <FileText className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="mono-label text-ignition">A note</p>
                    <h2 className="mt-2 text-xl font-black tracking-[-0.02em] text-paper">
                      Questions about a specific case?
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/75">
                      These terms cover general use of Bechedaw.com. For help with a specific order,
                      listing, refund, or account action, reach out to support with the relevant details
                      and we’ll review it.
                    </p>
                    <Link href="/contact" className={buttonVariants({ className: "mt-5" })}>
                      Contact support
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </main>
  )
}
