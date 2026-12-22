"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Clock, XCircle } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"

import { ErrorState } from "@/components/shared/ErrorState"
import { ImageUploader } from "@/components/shared/ImageUploader"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { apiError } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"
import { sellerApplicationService } from "@/services/seller-applications"
import { sellerApplicationSchema, type SellerApplicationValues } from "@/validators/dashboard"

function ApplicationForm({ onDone }: { onDone: () => void }) {
  const { register, control, handleSubmit, formState: { errors } } = useForm<SellerApplicationValues>({
    resolver: zodResolver(sellerApplicationSchema),
    defaultValues: { businessName: "", businessDescription: "", nidOrDocument: "" },
  })
  const mutation = useMutation({
    mutationFn: sellerApplicationService.submit,
    onSuccess: () => {
      toast.success("Application submitted for review")
      onDone()
    },
    onError: (e) => toast.error(apiError(e)),
  })

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="max-w-2xl rounded-xl border border-bone-300 bg-bone-50 p-4 md:p-6">
      <FieldGroup>
        <Field data-invalid={!!errors.businessName}>
          <FieldLabel htmlFor="businessName">Business name</FieldLabel>
          <Input id="businessName" aria-invalid={!!errors.businessName} {...register("businessName")} />
          <FieldError errors={[errors.businessName]} />
        </Field>
        <Field data-invalid={!!errors.businessDescription}>
          <FieldLabel htmlFor="businessDescription">Business description</FieldLabel>
          <Textarea id="businessDescription" rows={4} aria-invalid={!!errors.businessDescription} {...register("businessDescription")} />
          <FieldError errors={[errors.businessDescription]} />
        </Field>
        <Field data-invalid={!!errors.nidOrDocument}>
          <FieldLabel>NID or business document</FieldLabel>
          <Controller
            control={control}
            name="nidOrDocument"
            render={({ field }) => (
              <ImageUploader label="Upload document" value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} />
            )}
          />
          <FieldError errors={[errors.nidOrDocument]} />
        </Field>
        <Button type="submit" disabled={mutation.isPending} className="w-fit">
          {mutation.isPending ? "Submitting..." : "Submit application"}
        </Button>
      </FieldGroup>
    </form>
  )
}

/** Shared by Become a Seller and the seller status gate. */
export function SellerApplicationFlow() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [reapply, setReapply] = React.useState(false)
  const { data: application, isPending, isError, refetch } = useQuery({
    queryKey: ["seller-application", "mine"],
    queryFn: async () => (await sellerApplicationService.getMine()).data,
  })

  React.useEffect(() => {
    if (application?.status !== "approved") return
    authClient.getSession({ query: { disableCookieCache: true } }).finally(() => {
      router.refresh()
      router.replace("/dashboard/seller")
    })
  }, [application?.status, router])

  if (isPending) return <Skeleton className="h-72 max-w-2xl rounded-xl" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  function done() {
    setReapply(false)
    queryClient.invalidateQueries({ queryKey: ["seller-application", "mine"] })
  }

  if (!application || reapply) {
    return (
      <div className="flex flex-col gap-4">
        {reapply && application?.reviewNote ? (
          <p className="max-w-2xl rounded-lg border border-danger/30 bg-bone-50 p-3 text-sm">
            <span className="font-semibold">Previous feedback:</span> {application.reviewNote}
          </p>
        ) : null}
        <ApplicationForm onDone={done} />
      </div>
    )
  }

  if (application.status === "approved") {
    return <p className="font-mono text-sm text-graphite-muted">Approved! Taking you to your seller dashboard...</p>
  }

  const rejected = application.status === "rejected"
  return (
    <section className="flex max-w-2xl flex-col gap-4 rounded-xl border border-bone-300 bg-bone-50 p-5 md:p-6">
      <div className="flex items-center gap-3">
        <span className={`flex size-10 items-center justify-center rounded-full ${rejected ? "bg-danger/10 text-danger" : "bg-ignition-100 text-ignition-600"}`}>
          {rejected ? <XCircle aria-hidden="true" /> : <Clock aria-hidden="true" />}
        </span>
        <div>
          <h2 className="text-lg font-extrabold">{rejected ? "Application rejected" : "Application under review"}</h2>
          <p className="text-sm text-graphite-muted">
            {rejected ? "You can fix the details and apply again." : "Our team is reviewing your documents. We will notify you soon."}
          </p>
        </div>
      </div>
      {rejected && application.reviewNote ? (
        <p className="rounded-lg bg-bone p-3 text-sm"><span className="font-semibold">Admin note:</span> {application.reviewNote}</p>
      ) : null}
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-graphite-muted">Business</dt><dd className="font-medium">{application.businessName}</dd></div>
        <div><dt className="text-graphite-muted">Submitted</dt><dd>{formatDate(application.createdAt)}</dd></div>
        <div className="sm:col-span-2"><dt className="text-graphite-muted">Description</dt><dd>{application.businessDescription}</dd></div>
      </dl>
      {rejected ? <Button className="w-fit" onClick={() => setReapply(true)}>Re-apply</Button> : null}
    </section>
  )
}
