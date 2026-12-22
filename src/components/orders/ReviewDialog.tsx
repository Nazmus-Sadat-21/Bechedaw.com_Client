"use client"

import * as React from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Star } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { apiError } from "@/lib/api"
import { cn } from "@/lib/utils"
import { reviewService } from "@/services/reviews"
import { reviewSchema } from "@/validators/dashboard"

export function ReviewDialog({ orderId, open, onOpenChange }: { orderId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const queryClient = useQueryClient()
  const [rating, setRating] = React.useState(0)
  const [comment, setComment] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () => reviewService.create({ orderId, rating: rating as 1 | 2 | 3 | 4 | 5, comment: comment.trim() }),
    onSuccess: () => {
      toast.success("Thanks for your review!")
      queryClient.invalidateQueries({ queryKey: ["orders"] })
      queryClient.invalidateQueries({ queryKey: ["reviews"] })
      onOpenChange(false)
    },
    onError: (e) => toast.error(apiError(e)),
  })

  function submit() {
    const parsed = reviewSchema.safeParse({ rating, comment })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid review")
      return
    }
    setError(null)
    mutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="display-wide text-2xl">Leave a review</DialogTitle>
          <DialogDescription>Tell others how your experience with this seller was.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3">
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} star${value > 1 ? "s" : ""}`}
                onClick={() => setRating(value)}
                className="rounded-lg"
              >
                <Star className={cn("size-10 transition-transform hover:scale-110", value <= rating ? "fill-ignition text-ignition" : "text-bone-300")} />
              </button>
            ))}
          </div>
          <Textarea
            aria-label="Your review"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your review (5–500 characters)"
            rows={4}
          />
          {error ? <p role="alert" className="text-sm text-danger">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={mutation.isPending}>{mutation.isPending ? "Submitting..." : "Submit review"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
