"use client"

import * as React from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function NewsletterForm() {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Enter a valid email address")
      return
    }
    setError(null)
    toast.success("Thanks for subscribing!")
    setEmail("")
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex gap-2">
        <Input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          aria-invalid={error ? true : undefined}
          className="border-graphite-600 bg-graphite-800 text-bone placeholder:text-bone/50"
        />
        <Button type="submit">Subscribe</Button>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-ignition">
          {error}
        </p>
      ) : null}
    </form>
  )
}
