"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { ProcessingScreen } from "@/components/shared/ProcessingScreen"
import { Container } from "@/components/shared/Container"
import { Logo } from "@/components/shared/Logo"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { apiError, apiErrorCode, apiFieldErrors } from "@/lib/api"
import { formatCurrency } from "@/lib/format"
import { orderService } from "@/services/orders"
import { paymentService } from "@/services/payments"
import type { Listing } from "@/types"
import { shippingAddressSchema, type ShippingAddressValues } from "@/validators/dashboard"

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
            <ArrowLeft aria-hidden="true" /> Back to listing
          </Link>
        </div>

        <div className="mb-8 flex flex-col gap-2">
          <p className="mono-label text-graphite-muted">UC-22 / UC-23 A� Secure checkout</p>
          <h1 className="font-display text-3xl font-black tracking-[-0.03em] text-graphite md:text-4xl">
            Where should we send it?
          </h1>
          <p className="max-w-2xl text-sm text-graphite-muted md:text-base">
            Confirm your delivery details. Payment happens on Stripe, and Bechedaw never sees your card details.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-5 rounded-xl border border-bone-300 bg-bone-50 p-4 md:p-6"
          >
            <div>
              <h2 className="text-lg font-black tracking-[-0.02em] text-graphite">Shipping information</h2>
              <p className="mt-1 text-sm text-graphite-muted">Use the name and phone number where the seller can reach you.</p>
            </div>

            <FieldGroup>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.fullName}>
                  <FieldLabel htmlFor="fullName">Full name</FieldLabel>
                  <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
                  <FieldError errors={[errors.fullName]} />
                </Field>
                <Field data-invalid={!!errors.phone}>
                  <FieldLabel htmlFor="phone">Phone</FieldLabel>
                  <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" aria-invalid={!!errors.phone} {...register("phone")} />
                  <FieldError errors={[errors.phone]} />
                </Field>
              </div>

              <Field data-invalid={!!errors.address}>
                <FieldLabel htmlFor="address">Street address</FieldLabel>
                <Textarea id="address" rows={3} autoComplete="street-address" aria-invalid={!!errors.address} {...register("address")} />
                <FieldError errors={[errors.address]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.city}>
                  <FieldLabel htmlFor="city">City</FieldLabel>
                  <Input id="city" autoComplete="address-level2" aria-invalid={!!errors.city} {...register("city")} />
                  <FieldError errors={[errors.city]} />
                </Field>
                <Field data-invalid={!!errors.postalCode}>
                  <FieldLabel htmlFor="postalCode">Postal code <span className="text-graphite-muted">(optional)</span></FieldLabel>
                  <Input id="postalCode" autoComplete="postal-code" aria-invalid={!!errors.postalCode} {...register("postalCode")} />
                  <FieldError errors={[errors.postalCode]} />
                </Field>
              </div>
            </FieldGroup>

            <Alert className="border-bone-300 bg-bone">
              <ShieldCheck aria-hidden="true" />
              <AlertDescription>
                Your payment is protected. The seller only ships after the backend confirms your payment.
              </AlertDescription>
            </Alert>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button type="submit" size="lg" disabled={isSubmitting || redirecting} className="w-full sm:w-auto">
                {isSubmitting || redirecting ? <Spinner aria-hidden="true" /> : null}
                {isSubmitting ? "Creating order..." : "Continue to secure payment"}
              </Button>
              <p className="font-mono text-xs text-graphite-muted">NO CARD DATA IS STORED ON BECHEDAW</p>
            </div>
          </form>

          <aside className="h-fit rounded-xl bg-graphite p-5 text-bone shadow-brand lg:sticky lg:top-6">
            <p className="font-mono text-xs uppercase tracking-widest text-bone/60">Order summary</p>
            <div className="mt-4 flex gap-4">
              <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg bg-graphite-800">
                {image ? (
                  <Image src={image} alt={listing.title} fill sizes="96px" className="object-cover" />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="line-clamp-2 text-sm font-bold">{listing.title}</h2>
                <p className="mt-1 font-mono text-xs text-bone/60">{listing.location}</p>
              </div>
            </div>
            <dl className="mt-6 space-y-3 border-t border-graphite-600 pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-bone/60">Item price</dt>
                <dd className="font-mono">{formatCurrency(listing.price)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-bone/60">Service fee</dt>
                <dd className="font-mono">Calculated by Stripe</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-graphite-600 pt-4">
                <dt className="font-semibold">Total due</dt>
                <dd className="font-mono text-2xl font-semibold text-bone underline decoration-ignition decoration-2 underline-offset-4">
                  {formatCurrency(listing.price)}
                </dd>
              </div>
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-bone/60">
              The final amount is read from the order in our database when the payment session is created. Changing the displayed price changes nothing.
            </p>
          </aside>
        </div>
      </Container>
    </main>
  )
}
