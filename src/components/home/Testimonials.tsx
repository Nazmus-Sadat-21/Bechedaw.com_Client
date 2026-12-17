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

  return (
    <section className="py-16 md:py-24">
      <Container className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Testimonials"
          title="Loved by our community"
          description="Real words from buyers who left a review."
        />
        <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.map((review) => (
            <StaggerItem
              key={review._id}
              className="flex h-full flex-col gap-3 rounded-xl border border-bone-300 bg-bone-50 p-5"
            >
              <Rating value={review.rating} size="sm" />
              <blockquote className="line-clamp-4 text-sm text-graphite">
                &ldquo;{review.comment}&rdquo;
              </blockquote>
              <div className="mt-auto flex items-center gap-2 pt-2">
                <Avatar className="size-8">
                  {review.reviewer?.image ? <AvatarImage src={review.reviewer.image} alt="" /> : null}
                  <AvatarFallback className="bg-ignition text-xs text-ink">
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
