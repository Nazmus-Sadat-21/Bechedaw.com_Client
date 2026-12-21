import type { Metadata } from "next"
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react"

import { ContactForm } from "@/components/contact/ContactForm"
import { Reveal } from "@/components/motion/Reveal"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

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

const topics = [
  "Order or payment issue",
  "Listing or seller question",
  "Report a problem",
  "Account & verification help",
]

export default function ContactPage() {
  return (
    <main>
      <section className="border-b border-bone-200 bg-bone-50 py-16 md:py-24">
        <Container className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <Reveal className="flex flex-col gap-5">
            <p className="mono-label flex items-center gap-2 text-graphite-muted">
              <span className="h-0.5 w-6 bg-ignition" aria-hidden="true" />
              Contact
            </p>
            <h1 className="max-w-2xl">
              Let&apos;s sort it{" "}
              <span className="underline decoration-ignition decoration-4 underline-offset-4">
                out.
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-graphite-muted md:text-lg">
              Questions about an order, a listing, or your account? Send us a note and a real person
              from the Bechedaw team will get back to you.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              { value: "1", unit: "business day", label: "Typical reply" },
              { value: "7", unit: "days a week", label: "Messages open" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-bone-300 bg-bone p-5">
                <p className="font-display text-4xl font-black leading-none tracking-[-0.04em] text-graphite sm:text-5xl">
                  {item.value}
                  <span className="text-ignition">.</span>
                </p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-graphite-muted">
                  {item.unit}
                </p>
                <p className="mt-3 text-sm text-graphite-muted">{item.label}</p>
              </div>
            ))}
          </Reveal>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <Reveal className="lg:col-span-7">
            <div className="surface-card p-6 md:p-8">
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-bone-200 pb-6">
                <div>
                  <p className="mono-label text-graphite-muted">Send a message</p>
                  <h2 className="mt-2 text-2xl font-black tracking-[-0.02em] md:text-3xl">
                    How can we help?
                  </h2>
                </div>
                <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-ignition/15 text-graphite sm:flex">
                  <MessageCircle className="size-5" aria-hidden="true" />
                </span>
              </div>
              <ContactForm />
            </div>
          </Reveal>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal delay={0.05}>
              <div className="surface-card p-6 md:p-8">
                <p className="mono-label text-graphite-muted">Contact details</p>
                <ul className="mt-5 flex flex-col divide-y divide-bone-200">
                  {contactDetails.map(({ icon: Icon, label, value, href, note }) => (
                    <li key={label} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-bone-200 text-graphite">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="mono-label text-graphite-muted">{label}</p>
                        {href ? (
                          <a
                            href={href}
                            className="mt-1 block text-sm font-semibold text-graphite underline decoration-ignition/50 underline-offset-4 transition-colors hover:decoration-ignition"
                            target={href.startsWith("http") ? "_blank" : undefined}
                            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                          >
                            {value}
                          </a>
                        ) : (
                          <p className="mt-1 text-sm font-semibold text-graphite">{value}</p>
                        )}
                        <p className="mt-1 text-xs text-graphite-muted">{note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-bone-300 bg-ink p-6 text-paper md:p-8">
                <p className="mono-label text-ignition">We can help with</p>
                <ul className="mt-5 flex flex-col gap-3">
                  {topics.map((topic, index) => (
                    <li key={topic} className="flex items-start gap-3 text-sm text-paper/85">
                      <span className="mt-0.5 font-mono text-xs text-ignition">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 border-t border-ink-600 pt-5">
                  <p className="text-sm text-paper/70">
                    For a faster answer, include your order ID, listing link, or the email on your account.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="border-t border-bone-200 bg-bone-50 py-12">
        <Container>
          <SectionHeading
            eyebrow="Find us"
            title="Based in Dhaka, built for the community."
            description="We work remote-first, but our roots are local. Reach out online and we'll meet you where you are."
            align="left"
          />
          <div className="mt-8 overflow-hidden rounded-2xl border border-bone-300 bg-bone">
            <div className="relative aspect-[16/9] min-h-64 w-full bg-bone-200 sm:aspect-[16/7]">
              <iframe
                title="Bechedaw.com location - Dhaka, Bangladesh"
                src="https://www.openstreetmap.org/export/embed.html?bbox=90.3563%2C23.7021%2C90.4378%2C23.8344&layer=mapnik&marker=23.7808%2C90.3970"
                className="absolute inset-0 size-full grayscale-[30%] contrast-[1.02]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="flex flex-col gap-3 border-t border-bone-300 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-ignition text-ink">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-graphite">Dhaka, Bangladesh</p>
                  <p className="text-xs text-graphite-muted">Serving the Bechedaw community online</p>
                </div>
              </div>
              <a
                href="https://maps.google.com/?q=Dhaka,Bangladesh"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs uppercase tracking-widest text-graphite underline decoration-ignition underline-offset-4"
              >
                Open in Maps
              </a>
            </div>
          </div>
        </Container>
      </section>
    </main>
  )
}
