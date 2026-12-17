import { FeaturedListings } from "@/components/home/FeaturedListings"
import { HeroSection } from "@/components/home/HeroSection"
import { StatStrip } from "@/components/home/StatStrip"

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <StatStrip />
      <FeaturedListings />
    </main>
  )
}
