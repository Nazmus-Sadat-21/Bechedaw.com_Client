import { CreditCard, ListChecks, PackageCheck, UserPlus } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"

const steps = [
  { icon: UserPlus, title: "Create your account", text: "Sign up free as a buyer or a seller in under a minute." },
  { icon: ListChecks, title: "List or browse", text: "Post what you no longer need, or search verified listings." },
  { icon: CreditCard, title: "Secure transaction", text: "Pay through protected checkout. The price is always set by the server." },
  { icon: PackageCheck, title: "Receive and review", text: "Get your item, then rate the seller to help the community." },
]

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="How it works"
          title="How Bechedaw.com works"
          description="Four simple steps from sign-up to a happy handover."
        />
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <StaggerItem
              key={title}
              className="flex flex-col gap-3 rounded-2xl border border-bone-300 bg-bone-50 p-6 transition-shadow hover:shadow-brand"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-4xl font-medium text-graphite/30">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Icon className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold">{title}</h3>
              <p className="text-sm text-graphite-muted">{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  )
}
