"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, ShieldAlert } from "lucide-react"
import { useForm } from "react-hook-form"
import { FaGoogle } from "react-icons/fa6"
import { toast } from "sonner"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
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

const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true"

interface LoginFormProps {
  redirectTo?: string
  banned?: boolean
}

export function LoginForm({ redirectTo, banned }: LoginFormProps) {
  const router = useRouter()
  const [formError, setFormError] = React.useState<string | null>(null)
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
      router.push(target ?? roleHome(role))
      router.refresh()
    } catch {
      setFormError("Network error. Check your connection and try again.")
    }
  }

  async function handleGoogle() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: target ?? "/dashboard",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-ignition-600">Welcome back</p>
        <h1 className="font-display text-3xl font-black tracking-[-0.04em] text-graphite">
          Log in to Bechedaw
        </h1>
      </div>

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
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError errors={[errors.password]} />
          </Field>
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Logging in..." : "Log in"}
          </Button>
        </FieldGroup>
      </form>

      {googleEnabled ? (
        <Button type="button" variant="outline" size="lg" onClick={handleGoogle}>
          <FaGoogle aria-hidden="true" />
          Continue with Google
        </Button>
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

      <p className="text-sm text-graphite-muted">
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
