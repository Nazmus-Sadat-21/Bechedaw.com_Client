import { CreditCard, ListChecks, PackageCheck, UserPlus } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"

const steps = [
  { icon: UserPlus, title: "Create your account", text: "Sign up free as a buyer or a seller in under a minute." },
  { icon: ListChecks, title: "List or browse", text: "Post what you no longer need, or search verified listings." },
  { icon: CreditCard, title: "Secure transaction", text: "Pay through protected checkout. The price you saw is the price you pay." },
  { icon: PackageCheck, title: "Receive and review", text: "Get your item, then rate the seller to help the community." },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-bone-300 bg-bone-50 py-16 md:py-24">
      <Container className="grid gap-10 lg:grid-cols-12">
        <SectionHeading
          title="How Bechedaw.com works"
          description="Four steps from sign-up to a happy handover."
          className="self-start lg:sticky lg:top-28 lg:col-span-5 md:flex-col md:items-start"
        />
        <Stagger className="lg:col-span-7">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <StaggerItem
              key={title}
              whileHover={undefined}
              className="group relative flex gap-5 pb-10 last:pb-0 sm:gap-8"
            >
              {/* Dashed string joining one step to the next. */}
              {index < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-16 bottom-0 left-8 border-l-2 border-dashed border-bone-300 sm:left-10"
                />
              ) : null}
              <span className="relative flex size-16 shrink-0 items-center justify-center rounded-2xl bg-ink text-paper dark:bg-bone-300 transition-colors group-hover:bg-ignition group-hover:text-ink sm:size-20 sm:rounded-3xl">
                <Icon className="size-7 sm:size-8" aria-hidden="true" />
              </span>
              <div className="pt-1 sm:pt-3">
                <h3 className="text-xl md:text-2xl">
                  {index + 1}. {title}
                </h3>
                <p className="mt-2 max-w-md text-base text-graphite-muted">{text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  )
}
