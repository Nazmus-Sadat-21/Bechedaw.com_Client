"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"

import { ImageUploader } from "@/components/shared/ImageUploader"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { apiError } from "@/lib/api"
import { cn } from "@/lib/utils"
import { publicService } from "@/services/public"
import { sellerService } from "@/services/seller"
import { listingSchema, type ListingValues } from "@/validators/dashboard"
import type { Listing } from "@/types"

const conditions = ["new", "like-new", "used", "refurbished"] as const

type ListingFormProps = {
  listing?: Listing
  onDone?: () => void
  className?: string
}

export function ListingForm({ listing, onDone, className }: ListingFormProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [locked, setLocked] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const { data: categories } = useQuery({
    queryKey: ["categories", "active"],
    queryFn: async () => (await publicService.getCategories(true)).data,
  })

  const { register, control, handleSubmit, formState: { errors } } = useForm<ListingValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: listing?.title ?? "",
      description: listing?.description ?? "",
      price: listing?.price,
      categoryId: listing?.categoryId ?? listing?.category?._id ?? "",
      condition: listing?.condition ?? "used",
      location: listing?.location ?? "",
      images: listing?.images ?? [],
    },
  })

  async function onSubmit(values: ListingValues) {
    setSubmitting(true)
    try {
      if (!listing) {
        await sellerService.createListing(values)
        toast.success("Submitted for admin approval")
      } else {
        try {
          await sellerService.updateListing(listing._id, values)
        } catch (error) {
          const code = axios.isAxiosError(error) ? (error.response?.data as { code?: string } | undefined)?.code : undefined
          if (code !== "LISTING_HAS_ORDERS") throw error
          setLocked(true)
          await sellerService.updateListing(listing._id, { description: values.description, images: values.images })
        }
        toast.success(listing.status === "approved" || listing.status === "active" ? "Saved. It may need admin approval again." : "Listing updated")
      }
      await queryClient.invalidateQueries({ queryKey: ["seller"] })
      await queryClient.invalidateQueries({ queryKey: ["listings"] })
      onDone?.()
      if (!onDone) router.push("/dashboard/seller/listings")
    } catch (error) {
      toast.error(apiError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const live = listing && (listing.status === "approved" || listing.status === "active")

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={cn("flex w-full flex-col gap-4", className)}>
      {locked ? (
        <Alert role="status">
          <AlertDescription>This listing already has orders, so price, category and condition are locked. Your description and image changes were saved.</AlertDescription>
        </Alert>
      ) : null}
      {live ? (
        <Alert role="status">
          <AlertDescription>Editing an approved listing may send it back to pending for admin review.</AlertDescription>
        </Alert>
      ) : null}
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.title}>
          <FieldLabel htmlFor="title">Title</FieldLabel>
          <Input id="title" aria-invalid={!!errors.title} placeholder="e.g. iPhone 13 Pro 128GB" {...register("title")} />
          <FieldError errors={[errors.title]} />
        </Field>
        <Field data-invalid={!!errors.description}>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea id="description" rows={5} className="min-h-28" aria-invalid={!!errors.description} placeholder="Describe condition, what's included, and pickup details." {...register("description")} />
          <FieldError errors={[errors.description]} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={!!errors.price}>
            <FieldLabel htmlFor="price">Price (BDT)</FieldLabel>
            <Input id="price" type="number" min={1} step="any" disabled={locked} aria-invalid={!!errors.price} {...register("price", { valueAsNumber: true })} />
            <FieldError errors={[errors.price]} />
          </Field>
          <Field data-invalid={!!errors.location}>
            <FieldLabel htmlFor="location">Location</FieldLabel>
            <Input id="location" aria-invalid={!!errors.location} placeholder="City / area" {...register("location")} />
            <FieldError errors={[errors.location]} />
          </Field>
          <Field data-invalid={!!errors.categoryId}>
            <FieldLabel htmlFor="categoryId">Category</FieldLabel>
            <NativeSelect id="categoryId" className="w-full" disabled={locked} aria-invalid={!!errors.categoryId} {...register("categoryId")}>
              <option value="">Select a category</option>
              {categories?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </NativeSelect>
            <FieldError errors={[errors.categoryId]} />
          </Field>
          <Field data-invalid={!!errors.condition}>
            <FieldLabel htmlFor="condition">Condition</FieldLabel>
            <NativeSelect id="condition" className="w-full" disabled={locked} {...register("condition")}>
              {conditions.map((c) => <option key={c} value={c}>{c.replace("-", " ")}</option>)}
            </NativeSelect>
            <FieldError errors={[errors.condition]} />
          </Field>
        </div>
        <Field data-invalid={!!errors.images}>
          <FieldLabel>Images (1�5)</FieldLabel>
          <Controller
            control={control}
            name="images"
            render={({ field }) => <ImageUploader multiple max={5} value={field.value} onChange={field.onChange} label="Add images" />}
          />
          <p className="text-xs text-graphite-muted">Use clear photos. First image is the cover.</p>
          <FieldError errors={[errors.images]} />
        </Field>
        <div className="flex flex-col-reverse gap-2 border-t border-bone-300 pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => (onDone ? onDone() : router.back())} disabled={submitting}>Cancel</Button>
          <Button type="submit" disabled={submitting} className="min-w-36">{submitting ? "Saving..." : listing ? "Save changes" : "Create listing"}</Button>
        </div>
      </FieldGroup>
    </form>
  )
}
