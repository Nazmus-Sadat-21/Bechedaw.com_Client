import type { Metadata } from "next"
import Image from "next/image"
import { Clock, Mail, MapPin, Phone } from "lucide-react"

import { AskAssistantButton } from "@/components/assistant/AskAssistantButton"
import { ContactForm } from "@/components/contact/ContactForm"
import { Reveal } from "@/components/motion/Reveal"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { unsplash } from "@/config/images"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the Bechedaw.com team for help with buying, selling, orders, or your account.",
}

const contactDetails = [
  {
    icon: Mail,
    label: "Email",
    value: "support@bechedaw.com",
    href: "mailto:support@bechedaw.com",
    note: "Best for account and order help",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+880 1700-000000",
    href: "tel:+8801700000000",
    note: "Sun–Thu, 10:00 AM – 6:00 PM",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "Dhaka, Bangladesh",
    href: "https://maps.google.com/?q=Dhaka,Bangladesh",
    note: "Remote-first community team",
  },
  {
    icon: Clock,
    label: "Response time",
    value: "Within 1 business day",
    href: null as string | null,
    note: "We read every message",
  },
]

const mapsUrl = "https://maps.google.com/?q=Dhaka,Bangladesh"

export default function ContactPage() {
  return (
    <main>
      <section className="px-2 pt-2 md:px-4 md:pt-3">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-ink-600/60 bg-ink text-paper md:rounded-[2.5rem]">
          <Image
            src={unsplash("photo-1586769852044-692d6e3703f0", 1600)}
            alt=""
            fill
            preload
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover object-[center_15%]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-ink via-ink/80 to-ink/40 lg:bg-linear-to-r lg:from-ink lg:via-ink/85 lg:to-ink/10"
          />
          <Reveal className="relative flex max-w-3xl flex-col gap-6 px-6 pt-28 pb-14 sm:px-10 lg:py-28 lg:pl-14">
            <h1 className="display-wide text-[2.6rem] text-paper sm:text-6xl lg:text-7xl">
              Tell us what happened.
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-paper/80">
              Questions about an order, a listing or your account? A real person on our team reads
              every message and replies within one business day.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-12 md:py-20">
        <Container className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <Reveal className="rounded-[2rem] border border-bone-300 bg-bone-50 p-6 shadow-brand sm:p-8 md:p-10 lg:col-span-7">
            <h2 className="text-3xl md:text-4xl">Send a message</h2>
            <p className="mt-2 mb-8 text-graphite-muted">
              For a faster answer, include your order ID, the listing link or the email on your account.
            </p>
            <ContactForm />
          </Reveal>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal delay={0.05} className="px-2 sm:px-4">
              <h2 className="text-2xl md:text-3xl">Reach us directly</h2>
              <ul className="mt-4 flex flex-col">
                {contactDetails.map(({ icon: Icon, label, value, href, note }) => (
                  <li key={label} className="flex gap-4 border-t border-bone-300 py-5 first:border-t-0">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-paper dark:bg-bone-300">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-graphite-muted">{label}</p>
                      {href ? (
                        <a
                          href={href}
                          className="block font-display text-lg font-extrabold break-words underline decoration-ignition/60 decoration-2 underline-offset-4 transition-colors hover:decoration-ignition"
                          target={href.startsWith("http") ? "_blank" : undefined}
                          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="font-display text-lg font-extrabold">{value}</p>
                      )}
                      <p className="mt-0.5 text-sm text-graphite-muted">{note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.1} className="flex flex-col items-start gap-4 rounded-[2rem] border border-ink-600/60 bg-ink p-6 text-paper md:p-8">
              <h2 className="text-2xl text-paper md:text-3xl">Need an answer now?</h2>
              <p className="text-paper/75">
                The assistant can explain payments, seller approval and orders at any hour.
              </p>
              <AskAssistantButton />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="pb-4">
        <Container className="flex flex-col gap-8">
          <SectionHeading
            title="Based in Dhaka"
            description="We work remote-first, but our roots are local."
            action={
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline decoration-ignition decoration-2 underline-offset-4 hover:decoration-4"
              >
                Open in Maps
              </a>
            }
          />
          <div className="relative h-80 overflow-hidden rounded-[2rem] border border-bone-300 bg-bone-200 md:h-[26rem]">
            <iframe
              title="Bechedaw.com location - Dhaka, Bangladesh"
              src="https://www.openstreetmap.org/export/embed.html?bbox=90.3563%2C23.7021%2C90.4378%2C23.8344&layer=mapnik&marker=23.7808%2C90.3970"
              className="absolute inset-0 size-full dark:hue-rotate-180 dark:invert-[.9]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Container>
      </section>
    </main>
  )
}
