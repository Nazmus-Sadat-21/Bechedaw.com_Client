import { StartSellingButton } from "@/components/home/StartSellingButton"
import { Reveal } from "@/components/motion/Reveal"
import { Container } from "@/components/shared/Container"

export function CtaBand() {
  return (
    <section className="py-16 md:py-24">
      <Container>
        <Reveal className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl bg-ink px-6 py-12 text-paper sm:px-10 md:flex-row md:items-center md:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full border-[3rem] border-ignition/25"
          />
          <div className="relative flex max-w-xl flex-col gap-3">
            <p className="font-mono text-xs tracking-widest text-ignition uppercase">Sell with us</p>
            <h2 className="text-3xl font-black tracking-[-0.03em] text-paper md:text-4xl">
              Ready to sell what you no longer need?
            </h2>
            <p className="text-paper/70">
              Apply as a seller, get verified and reach buyers across the community.
            </p>
          </div>
          <div className="relative">
            <StartSellingButton />
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
