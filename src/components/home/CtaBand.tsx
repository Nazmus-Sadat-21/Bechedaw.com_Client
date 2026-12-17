import { Container } from "@/components/shared/Container"
import { StartSellingButton } from "@/components/home/StartSellingButton"
import { Reveal } from "@/components/motion/Reveal"

export function CtaBand() {
  return (
    <section className="bg-graphite text-bone">
      <Container>
        <Reveal className="flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-center">
          <div className="flex max-w-xl flex-col gap-2">
            <p className="font-mono text-xs tracking-widest text-ignition uppercase">Sell with us</p>
            <h2 className="text-3xl font-black tracking-[-0.03em] text-bone md:text-4xl">
              Ready to sell what you no longer need?
            </h2>
            <p className="text-bone/70">
              Apply as a seller, get verified and reach buyers across the community.
            </p>
          </div>
          <StartSellingButton />
        </Reveal>
      </Container>
    </section>
  )
}
