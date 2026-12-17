import Image from "next/image"
import Link from "next/link"

import { StartSellingButton } from "@/components/home/StartSellingButton"
import { Container } from "@/components/shared/Container"
import { buttonVariants } from "@/components/ui/button"
import { Reveal } from "@/components/motion/Reveal"

const heroImages = [
  { src: "photo-1523275335684-37898b6baf30", alt: "Wrist watch on a table", label: "WATCHES" },
  { src: "photo-1505740420928-5e560c06d30e", alt: "Over-ear headphones", label: "AUDIO" },
  { src: "photo-1526170375885-4d8ecf77b99f", alt: "Vintage camera", label: "CAMERAS" },
  { src: "photo-1572635196237-14b3f281503f", alt: "Sunglasses", label: "STYLE" },
]

export function HeroSection() {
  return (
    <section className="border-b border-bone-200">
      <Container className="grid items-center gap-10 py-12 md:py-20 lg:grid-cols-2">
        <Reveal className="flex flex-col gap-6">
          <p className="mono-label flex items-center gap-2 text-graphite-muted">
            <span className="h-0.5 w-6 bg-ignition" aria-hidden="true" />
            Verified · Moderated · Secure
          </p>
          <h1 className="text-5xl leading-[0.95] font-black tracking-[-0.04em] text-graphite md:text-7xl">
            Give good things a second life.
          </h1>
          <p className="max-w-xl text-base text-graphite-muted md:text-lg">
            Bechedaw is a community marketplace for pre-owned goods. Every seller is
            verified, every listing is moderated and every payment is protected.
          </p>
          <div className="flex flex-wrap gap-3">
            <StartSellingButton />
            <Link href="/listings" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Explore Listings
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="grid grid-cols-2 gap-2 md:gap-3">
            {heroImages.map((image) => (
              <figure
                key={image.src}
                className="relative aspect-square overflow-hidden rounded-xl bg-bone-200"
              >
                <Image
                  src={`https://images.unsplash.com/${image.src}?auto=format&fit=crop&w=600&q=70`}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, 45vw"
                  className="object-cover"
                  priority
                />
                <figcaption className="absolute bottom-2 left-2 rounded bg-graphite/80 px-2 py-0.5 font-mono text-[10px] tracking-widest text-bone">
                  {image.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
