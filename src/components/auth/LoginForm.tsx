"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, ShieldAlert } from "lucide-react"
import { useForm } from "react-hook-form"
import { FaGoogle } from "react-icons/fa6"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { roleHome, safeRedirect } from "@/lib/auth-redirect"
import { loginSchema, type LoginValues } from "@/validators/auth"

const demoAccounts = [
  {
    label: "Admin",
    email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD,
  },
  {
    label: "Seller",
    email: process.env.NEXT_PUBLIC_DEMO_SELLER_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_SELLER_PASSWORD,
  },
  {
    label: "User",
    email: process.env.NEXT_PUBLIC_DEMO_USER_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_USER_PASSWORD,
  },
].filter((account) => account.email && account.password)

const googleEnabled =
  process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true" ||
  process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "1"

interface LoginFormProps {
  redirectTo?: string
  banned?: boolean
}

export function LoginForm({ redirectTo, banned }: LoginFormProps) {
  const [formError, setFormError] = React.useState<string | null>(null)
  const [socialLoading, setSocialLoading] = React.useState(false)
  const target = safeRedirect(redirectTo)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginValues) {
    setFormError(null)
    try {
      const { data, error } = await authClient.signIn.email(values)

      if (error) {
        const text = `${error.code ?? ""} ${error.message ?? ""}`
        if (/banned/i.test(text)) {
          setFormError("This account has been banned. Contact support if you think this is a mistake.")
        } else if (error.status === 401 || /invalid/i.test(text)) {
          setFormError("Invalid email or password.")
        } else {
          setFormError(error.message ?? "Could not log in. Please try again.")
        }
        return
      }

      const role = (data?.user as { role?: string } | undefined)?.role
      toast.success("Welcome back!")
      // Hard navigation guarantees the fresh session cookie is used by the proxy and server layouts.
      window.location.assign(target ?? roleHome(role))
    } catch {
      setFormError("Network error. Check your connection and try again.")
    }
  }

  async function handleGoogle() {
    setFormError(null)
    setSocialLoading(true)
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: target ?? "/dashboard",
      })
      if (error) {
        setSocialLoading(false)
        const message = error.message ?? "Could not continue with Google. Please try again."
        setFormError(message)
        toast.error(message)
      }
      // On success Better Auth redirects the browser; keep loading state.
    } catch {
      setSocialLoading(false)
      const message = "Could not continue with Google. Please try again."
      setFormError(message)
      toast.error(message)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-xs tracking-widest text-ignition-600 uppercase dark:text-ignition">
          Welcome back
        </p>
        <h1 className="text-3xl leading-tight font-black tracking-[-0.03em] sm:text-4xl">
          Log in to Bechedaw
        </h1>
        <p className="text-sm text-graphite-muted sm:text-base">
          Enter your details to pick up where you left off.
        </p>
      </header>

      {banned ? (
        <Alert variant="destructive">
          <ShieldAlert aria-hidden="true" />
          <AlertDescription>
            Your account has been banned and you have been signed out.
          </AlertDescription>
        </Alert>
      ) : null}
      {formError ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError errors={[errors.password]} />
          </Field>
          <Button type="submit" size="lg" disabled={isSubmitting || socialLoading}>
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Logging in..." : "Log in"}
          </Button>
        </FieldGroup>
      </form>

      {googleEnabled ? (
        <>
          <div className="flex items-center gap-3 text-xs text-graphite-muted" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleGoogle}
            disabled={isSubmitting || socialLoading}
          >
            {socialLoading ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <FaGoogle aria-hidden="true" />
            )}
            {socialLoading ? "Connecting..." : "Continue with Google"}
          </Button>
        </>
      ) : null}

      {demoAccounts.length > 0 ? (
        <div className="flex flex-col gap-2 rounded-lg border border-dashed border-bone-300 p-3">
          <p className="font-mono text-xs uppercase tracking-widest text-graphite-muted">
            Demo accounts
          </p>
          <div className="flex flex-wrap gap-2">
            {demoAccounts.map((account) => (
              <Button
                key={account.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setValue("email", account.email ?? "", { shouldValidate: true })
                  setValue("password", account.password ?? "", { shouldValidate: true })
                }}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      <p className="text-center text-sm text-graphite-muted">
        New to Bechedaw?{" "}
        <Link
          href="/register"
          className="font-semibold text-graphite underline decoration-ignition underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
