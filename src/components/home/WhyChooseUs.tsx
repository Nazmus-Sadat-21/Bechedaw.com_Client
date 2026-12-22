import Image from "next/image"
import { BadgeCheck, MessagesSquare, ShieldCheck, Wallet } from "lucide-react"

import { AskAssistantButton } from "@/components/assistant/AskAssistantButton"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { unsplash } from "@/config/images"

const reasons = [
  { icon: ShieldCheck, title: "Moderated Listings", text: "Our team checks every listing before it goes public." },
  { icon: Wallet, title: "Secure Payments", text: "Checkout runs on Stripe, so we never see your card details." },
  { icon: MessagesSquare, title: "Community Reviews", text: "Only buyers with a delivered order can rate a seller." },
]

export function WhyChooseUs() {
  return (
    <section className="py-16 md:py-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          title="Why choose Bechedaw.com"
          description="Second-hand should feel as safe as buying new."
        />
        <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <StaggerItem
            whileHover={undefined}
            className="relative flex min-h-80 flex-col justify-end overflow-hidden rounded-[2rem] bg-ink p-6 text-paper md:p-8 lg:col-span-3"
          >
            <Image
              src={unsplash("photo-1556742049-0cfed4f6a45d", 1000)}
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-transparent" />
            <div className="relative">
              <h3 className="flex items-center gap-2 text-2xl text-paper md:text-3xl">
                Verified Sellers
                <BadgeCheck className="size-7 fill-ignition text-ink" aria-hidden="true" />
              </h3>
              <p className="mt-2 max-w-sm text-paper/80">
                Every seller is reviewed and approved by our team before they can list anything.
              </p>
            </div>
          </StaggerItem>

          <StaggerItem
            whileHover={undefined}
            className="flex min-h-80 flex-col justify-between gap-8 rounded-[2rem] border border-ink-600/60 bg-ink p-6 text-paper md:p-8 lg:col-span-3"
          >
            <div aria-hidden="true" className="flex flex-col gap-2 text-sm">
              <p className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-ignition px-4 py-2.5 font-medium text-ink">
                A used city bike under ৳20,000?
              </p>
              <p className="max-w-[80%] rounded-2xl rounded-bl-md bg-ink-600 px-4 py-2.5">
                Let me check what is available right now.
              </p>
            </div>
            <div>
              <h3 className="text-2xl text-paper md:text-3xl">AI Shopping Assistant</h3>
              <p className="mt-2 mb-5 max-w-sm text-paper/80">
                Describe what you want in your own words and get matching listings.
              </p>
              <AskAssistantButton />
            </div>
          </StaggerItem>

          {reasons.map(({ icon: Icon, title, text }) => (
            <StaggerItem
              key={title}
              whileHover={undefined}
              className="flex flex-col gap-3 rounded-[2rem] border border-bone-300 bg-bone-50 p-6 last:md:col-span-2 lg:col-span-2 lg:last:col-span-2"
            >
              <Icon className="size-8 text-ignition" strokeWidth={2.25} aria-hidden="true" />
              <h3 className="mt-2 text-xl md:text-xl">{title}</h3>
              <p className="text-graphite-muted">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  )
}
