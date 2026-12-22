"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, ShieldAlert, ShieldCheck, ShoppingBag, Store } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AuthHeading, AuthShell, OrDivider } from "@/components/auth/AuthShell"
import { WelcomeTag } from "@/components/auth/HangTag"
import { GoogleAuthButton, describeOAuthError } from "@/components/auth/GoogleAuthButton"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { roleHome, safeRedirect } from "@/lib/auth-redirect"
import { loginSchema, type LoginValues } from "@/validators/auth"

const demoAccounts = [
  {
    label: "Admin",
    icon: ShieldCheck,
    email: process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD,
  },
  {
    label: "Seller",
    icon: Store,
    email: process.env.NEXT_PUBLIC_DEMO_SELLER_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_SELLER_PASSWORD,
  },
  {
    label: "Buyer",
    icon: ShoppingBag,
    email: process.env.NEXT_PUBLIC_DEMO_USER_EMAIL,
    password: process.env.NEXT_PUBLIC_DEMO_USER_PASSWORD,
  },
].filter((account) => account.email && account.password)

interface LoginFormProps {
  redirectTo?: string
  banned?: boolean
  googleEnabled?: boolean
  /** Error code Better Auth appended after a failed Google sign-in. */
  oauthError?: string
}

export function LoginForm({ redirectTo, banned, googleEnabled, oauthError }: LoginFormProps) {
  const [formError, setFormError] = React.useState<string | null>(() => describeOAuthError(oauthError))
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

  return (
    <AuthShell page="login" tag={<WelcomeTag />}>
      <AuthHeading title="Log in" text="Pick up where you left off." />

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
              placeholder="you@example.com"
              className="h-12 rounded-xl px-4"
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
              className="h-12 rounded-xl px-4"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError errors={[errors.password]} />
          </Field>
          <Button type="submit" size="lg" disabled={isSubmitting || socialLoading} className="h-13 rounded-full">
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Logging in..." : "Log in"}
          </Button>
        </FieldGroup>
      </form>

      {googleEnabled ? (
        <>
          <OrDivider />
          <GoogleAuthButton
            label="Log in with Google"
            callbackURL={target ?? "/dashboard"}
            errorCallbackURL="/login"
            disabled={isSubmitting}
            onLoadingChange={(loading) => {
              if (loading) setFormError(null)
              setSocialLoading(loading)
            }}
            onError={setFormError}
          />
        </>
      ) : null}

      {demoAccounts.length > 0 ? (
        <div>
          <p className="mb-3 text-center text-sm text-graphite-muted">
            Just looking around? Fill in a demo account.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {demoAccounts.map(({ label, icon: Icon, email, password }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setValue("email", email ?? "", { shouldValidate: true })
                  setValue("password", password ?? "", { shouldValidate: true })
                }}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-bone-200/70 text-sm font-semibold transition-colors hover:bg-graphite hover:text-bone"
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </AuthShell>
  )
}
