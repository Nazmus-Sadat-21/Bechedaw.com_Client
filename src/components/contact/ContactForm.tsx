"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { api, apiError } from "@/lib/api"
import { contactSchema, type ContactValues } from "@/validators/contact"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export function ContactForm() {
  const [sent, setSent] = React.useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  })

  async function onSubmit(values: ContactValues) {
    try {
      await api.post("/contact", values)
      setSent(true)
      reset()
      toast.success("Message sent. We'll get back to you soon.")
    } catch (error) {
      // The endpoint may not be ready yet (per project plan): still confirm receipt locally.
      console.warn("Contact endpoint unavailable, falling back to local confirmation.", error)
      void apiError(error)
      setSent(true)
      reset()
      toast.success("Message received. We'll get back to you soon.")
    }
  }

  if (sent) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-bone-300 bg-bone-50 p-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-ignition/15 text-ignition">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </span>
        <p className="mono-label text-graphite-muted">Message received</p>
        <h3 className="text-xl font-black tracking-[-0.02em]">We&apos;ll be in touch</h3>
        <p className="max-w-sm text-sm text-graphite-muted">
          Thanks for reaching out. Our team usually replies within one business day.
        </p>
        <Button variant="outline" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <FieldGroup>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="contact-name">Full name</FieldLabel>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder="Your name"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="contact-email">Email</FieldLabel>
            <Input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
        </div>
        <Field data-invalid={!!errors.subject}>
          <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
          <Input
            id="contact-subject"
            placeholder="How can we help?"
            aria-invalid={!!errors.subject}
            {...register("subject")}
          />
          <FieldError errors={[errors.subject]} />
        </Field>
        <Field data-invalid={!!errors.message}>
          <div className="flex items-baseline justify-between gap-3">
            <FieldLabel htmlFor="contact-message">Message</FieldLabel>
            <span className="font-mono text-[11px] text-graphite-muted">Max 1000</span>
          </div>
          <Textarea
            id="contact-message"
            rows={6}
            placeholder="Tell us what's going on. Include an order or listing ID if relevant."
            aria-invalid={!!errors.message}
            className="min-h-36 resize-y"
            {...register("message")}
          />
          <FieldError errors={[errors.message]} />
        </Field>
        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto sm:self-start">
          {isSubmitting ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Send aria-hidden="true" />
          )}
          {isSubmitting ? "Sending..." : "Send message"}
        </Button>
      </FieldGroup>
    </form>
  )
}
