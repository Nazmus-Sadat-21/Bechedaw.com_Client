"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { ProcessingScreen } from "@/components/shared/ProcessingScreen"
import { Container } from "@/components/shared/Container"
import { Barcode } from "@/components/shared/Barcode"
import { Logo } from "@/components/shared/Logo"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { apiError, apiErrorCode, apiFieldErrors } from "@/lib/api"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { orderService } from "@/services/orders"
import { paymentService } from "@/services/payments"
import type { Listing } from "@/types"
import { shippingAddressSchema, type ShippingAddressValues } from "@/validators/dashboard"

const steps = ["Delivery", "Payment", "Done"]
const inputClass = "h-12 rounded-xl px-4"

interface CheckoutViewProps {
  listing: Listing
  buyerId: string
  buyerName: string
}

export function CheckoutView({ listing, buyerId, buyerName }: CheckoutViewProps) {
  const router = useRouter()
  const notified = React.useRef(false)
  const [redirecting, setRedirecting] = React.useState(false)

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<ShippingAddressValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: buyerName.slice(0, 60),
      phone: "",
      address: "",
      city: "",
      postalCode: "",
    },
  })

  const isPublic = listing.status === "approved" || listing.status === "active"
  const invalidReason = listing.seller?._id === buyerId
    ? "You cannot buy your own listing."
    : listing.status === "sold"
      ? "This listing has already been sold."
      : !isPublic
        ? "This listing is not available for purchase."
        : null

  React.useEffect(() => {
    if (!invalidReason || notified.current) return
    notified.current = true
    toast.error(invalidReason)
    router.replace(`/listings/${encodeURIComponent(listing._id)}?checkout=unavailable`)
  }, [invalidReason, listing._id, router])

  async function onSubmit(values: ShippingAddressValues) {
    let orderId: string | null = null
    try {
      // BR-09: only the listing id and shipping details are sent. The amount comes from the database.
      const order = await orderService.create({ listingId: listing._id, shippingAddress: values })
      orderId = order.data._id
      const session = await paymentService.createCheckoutSession(orderId)
      setRedirecting(true)
      window.location.assign(session.data.url)
    } catch (error) {
      const fields = apiFieldErrors(error)
      if (fields) {
        Object.entries(fields).forEach(([field, message]) => {
          if (field in values) setError(field as keyof ShippingAddressValues, { message })
        })
      }

      const code = apiErrorCode(error)

      if (code === "ALREADY_PAID" && orderId) {
        toast.success("This order is already paid.")
        setRedirecting(true)
        router.replace(`/payment/success?orderId=${orderId}`)
        return
      }

      // If the order was created but the checkout session failed, send the user to retry
      // (the failure page handles retry/cancel) instead of leaving them stranded.
      if (orderId) {
        toast.error(apiError(error, "We couldn't start the payment session. You can retry from the next page."))
        router.push(`/payment/failed?orderId=${orderId}`)
        return
      }

      toast.error(apiError(error))
    }
  }

  if (invalidReason || redirecting) {
    return (
      <ProcessingScreen
        title={redirecting ? "Redirecting to secure payment" : "Checking this listing"}
        message={redirecting ? "Stripe will open in this tab. Do not close it." : "Taking you back to the listing."}
      />
    )
  }

  const image = listing.images?.[0]

  return (
    <main className="min-h-screen bg-bone py-8 md:py-12">
      <Container>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Logo />
          <Link href={`/listings/${listing._id}`} className="inline-flex items-center gap-2 text-sm text-graphite-muted underline decoration-ignition underline-offset-4">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to listing
          </Link>
        </div>

        <ol className="mb-8 flex items-center gap-2 text-sm font-semibold sm:gap-3" aria-label="Checkout steps">
          {steps.map((step, index) => (
            <li
              key={step}
              aria-current={index === 0 ? "step" : undefined}
              className={cn("flex items-center gap-2 sm:gap-3", index > 0 && "text-graphite-muted")}
            >
              {index > 0 ? (
                <span aria-hidden="true" className="w-4 border-t-2 border-dashed border-bone-300 sm:w-12" />
              ) : null}
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-full",
                  index === 0 ? "bg-ignition text-ink" : "bg-bone-200"
                )}
              >
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>

        <div className="mb-10">
          <h1 className="display-wide text-4xl sm:text-5xl md:text-5xl lg:text-6xl">Where should we send it?</h1>
          <p className="mt-4 max-w-xl text-lg text-graphite-muted">
            Add your delivery details, then pay on Stripe. Bechedaw never sees your card.
          </p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-14">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-6 rounded-[2rem] border border-bone-300 bg-bone-50 p-5 shadow-brand sm:p-8"
          >
            <div>
              <h2 className="text-2xl md:text-3xl">Delivery details</h2>
              <p className="mt-2 text-graphite-muted">Use the name and phone number where the seller can reach you.</p>
            </div>

            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.fullName}>
                  <FieldLabel htmlFor="fullName">Full name</FieldLabel>
                  <Input className={inputClass} id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
                  <FieldError errors={[errors.fullName]} />
                </Field>
                <Field data-invalid={!!errors.phone}>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <Input className={inputClass} id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={!!errors.phone} {...register("phone")} />
                  <FieldError errors={[errors.phone]} />
                </Field>
              </div>

              <Field data-invalid={!!errors.address}>
                <FieldLabel htmlFor="address">Street address</FieldLabel>
                <Textarea className="rounded-xl px-4 py-3" id="address" rows={3} autoComplete="street-address" aria-invalid={!!errors.address} {...register("address")} />
                <FieldError errors={[errors.address]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.city}>
                  <FieldLabel htmlFor="city">City</FieldLabel>
                  <Input className={inputClass} id="city" autoComplete="address-level2" aria-invalid={!!errors.city} {...register("city")} />
                  <FieldError errors={[errors.city]} />
                </Field>
                <Field data-invalid={!!errors.postalCode}>
                  <FieldLabel htmlFor="postalCode">Postal code <span className="text-graphite-muted">(optional)</span></FieldLabel>
                  <Input className={inputClass} id="postalCode" autoComplete="postal-code" aria-invalid={!!errors.postalCode} {...register("postalCode")} />
                  <FieldError errors={[errors.postalCode]} />
                </Field>
              </div>
            </FieldGroup>

            <p className="flex gap-3 rounded-2xl bg-bone-200/60 p-4 text-sm">
              <ShieldCheck className="size-5 shrink-0 text-ignition" aria-hidden="true" />
              The seller ships your item only after your payment is confirmed.
            </p>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting || redirecting}
              className="h-14 w-full rounded-full text-lg"
            >
              {isSubmitting || redirecting ? <Spinner aria-hidden="true" /> : <Lock aria-hidden="true" />}
              {isSubmitting ? "Creating order..." : "Continue to payment"}
            </Button>
          </form>

          <aside aria-label="Order summary" className="order-first drop-shadow-xl lg:sticky lg:top-6 lg:order-none lg:rotate-1">
            {/* The order summary is printed on a shop hang tag. */}
            <div className="hang-tag flex flex-col bg-bone-50 px-6 pt-20 pb-7 text-ink sm:px-8 dark:bg-paper">
              <div className="relative aspect-[2/1] w-full overflow-hidden rounded-2xl bg-ink lg:aspect-[4/3]">
                {image ? (
                  <Image src={image} alt={listing.title} fill preload sizes="(min-width: 1024px) 20rem, 90vw" className="object-cover" />
                ) : null}
              </div>
              <h2 className="mt-5 line-clamp-2 text-xl text-ink md:text-xl">{listing.title}</h2>
              <p className="mt-1 text-sm text-ink/70">
                {listing.seller ? `Sold by ${listing.seller.name}, ` : ""}
                {listing.location}
              </p>
              <dl className="mt-5 flex flex-col gap-3 border-t-2 border-dashed border-ink/25 pt-5">
                <div className="flex justify-between gap-4 text-sm">
                  <dt className="text-ink/70">Item price</dt>
                  <dd className="font-semibold tabular-nums">{formatCurrency(listing.price)}</dd>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-x-4">
                  <dt className="font-semibold">You pay</dt>
                  <dd className="display-wide text-4xl tabular-nums">{formatCurrency(listing.price)}</dd>
                </div>
              </dl>
              <Barcode className="mt-6" />
            </div>
          </aside>
        </div>
      </Container>
    </main>
  )
}
