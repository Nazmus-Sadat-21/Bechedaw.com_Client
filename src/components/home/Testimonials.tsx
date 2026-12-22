"use client"

import { useQuery } from "@tanstack/react-query"

import { Container } from "@/components/shared/Container"
import { Rating } from "@/components/shared/Rating"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Stagger, StaggerItem } from "@/components/motion/Stagger"
import { publicService } from "@/services/public"

export function Testimonials() {
  const { data, isError } = useQuery({
    queryKey: ["reviews", "testimonials"],
    queryFn: async () => (await publicService.getTestimonials(6)).data,
  })

  if (isError || !data || data.length === 0) return null

  // Keep the three-column row full instead of leaving one card on its own.
  const reviews = data.length > 3 ? data.slice(0, data.length - (data.length % 3)) : data

  return (
    <section className="pb-16 md:pb-24">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          title="Loved by our community"
          description="Reviews from buyers after their order arrived."
        />
        <Stagger className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-3">
          {reviews.map((review) => (
            <StaggerItem
              key={review._id}
              whileHover={undefined}
              className="flex w-[85%] shrink-0 snap-start flex-col gap-5 rounded-[2rem] border border-bone-300 bg-bone-50 p-6 md:w-auto md:p-7"
            >
              <Rating value={review.rating} />
              <blockquote className="line-clamp-5 font-display text-xl leading-snug font-bold tracking-[-0.02em] text-graphite">
                &ldquo;{review.comment}&rdquo;
              </blockquote>
              <div className="mt-auto flex items-center gap-3 border-t border-dashed border-bone-300 pt-5">
                <Avatar className="size-10">
                  {review.reviewer?.image ? <AvatarImage src={review.reviewer.image} alt="" /> : null}
                  <AvatarFallback className="bg-ignition text-sm font-bold text-ink">
                    {(review.reviewer?.name ?? "B").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-semibold">{review.reviewer?.name ?? "Bechedaw buyer"}</span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>
    </section>
  )
}
