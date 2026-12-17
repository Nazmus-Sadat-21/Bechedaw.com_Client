import { Bot, BadgeCheck, MessagesSquare, ShieldCheck, Wallet } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"

const reasons = [
  { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller is reviewed and approved before they can list." },
  { icon: ShieldCheck, title: "Moderated Listings", text: "Listings are checked by our team before they go public." },
  { icon: Wallet, title: "Secure Payments", text: "Stripe-powered checkout keeps your money and details safe." },
  { icon: MessagesSquare, title: "Community Reviews", text: "Honest ratings from real buyers help you shop with confidence." },
  { icon: Bot, title: "AI Shopping Assistant", text: "Describe what you want and get matching listings instantly." },
]

export function WhyChooseUs() {
  return (
    <section className="border-y border-bone-200 bg-bone-50 py-16 md:py-24">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Why us"
          title="Why choose Bechedaw.com"
          description="Built for trust, so second-hand feels first-rate."
        />
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {reasons.map(({ icon: Icon, title, text }) => (
            <StaggerItem key={title} className="flex flex-col gap-3 rounded-xl border border-bone-300 bg-bone p-5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-ink text-paper">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold">{title}</h3>
              <p className="text-sm text-graphite-muted">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  )
}
