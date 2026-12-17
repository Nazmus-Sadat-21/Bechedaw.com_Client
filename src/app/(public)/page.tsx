import { FeaturedListings } from "@/components/home/FeaturedListings"
import { HeroSection } from "@/components/home/HeroSection"
import { HowItWorks } from "@/components/home/HowItWorks"
import { PopularCategories } from "@/components/home/PopularCategories"
import { StatStrip } from "@/components/home/StatStrip"
import { WhyChooseUs } from "@/components/home/WhyChooseUs"

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <StatStrip />
      <FeaturedListings />
      <PopularCategories />
      <HowItWorks />
      <WhyChooseUs />
    </main>
  )
}
