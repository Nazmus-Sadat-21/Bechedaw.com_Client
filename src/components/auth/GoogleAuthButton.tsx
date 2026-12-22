"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"
import { FcGoogle } from "react-icons/fc"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

interface GoogleAuthButtonProps {
  /** Label shown on the button, e.g. "Continue with Google" or "Sign up with Google". */
  label: string
  /** Where to land after a successful sign-in of an existing account. */
  callbackURL: string
  /** Where to land after a brand-new account is created through Google. */
  newUserCallbackURL?: string
  /** Page Better Auth redirects back to (with ?error=CODE) when the Google flow fails. */
  errorCallbackURL: string
  /** Role chosen on the register page; applied only when Google creates a new account. */
  signupRole?: "user" | "seller"
  disabled?: boolean
  onLoadingChange?: (loading: boolean) => void
  onError?: (message: string) => void
}

const FALLBACK_ERROR = "Could not continue with Google. Please try again."

export function GoogleAuthButton({
  label,
  callbackURL,
  newUserCallbackURL,
  errorCallbackURL,
  signupRole,
  disabled,
  onLoadingChange,
  onError,
}: GoogleAuthButtonProps) {
  const [loading, setLoading] = React.useState(false)

  function setBusy(value: boolean) {
    setLoading(value)
    onLoadingChange?.(value)
  }

  function fail(message: string) {
    setBusy(false)
    onError?.(message)
    toast.error(message)
  }

  async function handleClick() {
    setBusy(true)
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
        newUserCallbackURL: newUserCallbackURL ?? callbackURL,
        errorCallbackURL,
        additionalData: signupRole ? { signupRole } : undefined,
      })
      if (error) fail(error.message ?? FALLBACK_ERROR)
      // On success Better Auth redirects the browser to Google; keep the loading state.
    } catch {
      fail(FALLBACK_ERROR)
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={handleClick}
      disabled={disabled || loading}
      className="h-13 w-full rounded-full border-bone-300 bg-bone-50 shadow-none hover:border-graphite"
    >
      {loading ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <FcGoogle className="size-5" aria-hidden="true" />
      )}
      {loading ? "Connecting to Google..." : label}
    </Button>
  )
}

/** Turns the ?error= code Better Auth appends after a failed OAuth callback into a readable message. */
export function describeOAuthError(code: string | undefined | null): string | null {
  if (!code) return null
  const text = code.toLowerCase()
  if (text.includes("banned")) {
    return "This account has been banned. Contact support if you think this is a mistake."
  }
  if (text.includes("access_denied") || text.includes("cancel")) {
    return "Google sign-in was cancelled."
  }
  if (text.includes("email_not_found") || text.includes("email_doesn't_match")) {
    return "Your Google account did not share an email address. Please try a different account."
  }
  if (text.includes("account_not_linked")) {
    return "An account with this email already exists. Log in with your password instead."
  }
  if (text.includes("signup_disabled")) {
    return "New accounts cannot be created with Google right now."
  }
  if (text.includes("state")) {
    return "Your Google sign-in session expired. Please try again."
  }
  return FALLBACK_ERROR
}
