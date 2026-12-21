"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Loader2, ShoppingBag, Store, X } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { FaGoogle } from "react-icons/fa6"
import { toast } from "sonner"

import { ImageUploader } from "@/components/shared/ImageUploader"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/auth/PasswordInput"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { roleHome } from "@/lib/auth-redirect"
import { cn } from "@/lib/utils"
import {
  passwordRules,
  registerSchema,
  type RegisterValues,
} from "@/validators/auth"

const roleOptions = [
  { value: "user", title: "I want to Buy", hint: "Browse, order and review items", icon: ShoppingBag },
  { value: "seller", title: "I want to Sell", hint: "List items after seller approval", icon: Store },
] as const

const googleEnabled =
  process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true" ||
  process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "1"

export function RegisterForm({ defaultRole }: { defaultRole: "user" | "seller" }) {
  const router = useRouter()
  const [formError, setFormError] = React.useState<string | null>(null)
  const [socialLoading, setSocialLoading] = React.useState(false)

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", image: "", role: defaultRole },
  })
  const { register, handleSubmit, control, setError, formState } = form
  const { errors, isSubmitting } = formState
  const password = useWatch({ control, name: "password" })
  const confirmPassword = useWatch({ control, name: "confirmPassword" })

  async function onSubmit(values: RegisterValues) {
    setFormError(null)
    try {
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        image: values.image || undefined,
        role: values.role,
      })

      if (error) {
        const message = error.message ?? "Could not create your account"
        if (error.code === "USER_ALREADY_EXISTS" || /already exist/i.test(message)) {
          setError("email", { message: "An account with this email already exists" })
        } else {
          setFormError(message)
          toast.error(message)
        }
        return
      }

      toast.success("Account created. Welcome to Bechedaw!")
      router.push(roleHome(values.role))
      router.refresh()
    } catch {
      const message = "Network error. Check your connection and try again."
      setFormError(message)
      toast.error(message)
    }
  }

  async function handleGoogle() {
    setFormError(null)
    setSocialLoading(true)
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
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
          Create account
        </p>
        <h1 className="text-3xl leading-tight font-black tracking-[-0.03em] sm:text-4xl">
          Join Bechedaw
        </h1>
        <p className="text-sm text-graphite-muted sm:text-base">
          Create a free account to buy, sell and track your orders.
        </p>
      </header>

      {formError ? (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {formError}
        </p>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <fieldset className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                <legend className="mb-2 text-sm font-semibold text-graphite">I want to</legend>
                {roleOptions.map(({ value, title, hint, icon: Icon }) => (
                  <label
                    key={value}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1.5 rounded-lg border border-bone-300 bg-bone-50 p-3 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ignition",
                      field.value === value && "border-ignition bg-ignition-100"
                    )}
                  >
                    <input
                      type="radio"
                      name={field.name}
                      value={value}
                      checked={field.value === value}
                      onChange={() => field.onChange(value)}
                      className="sr-only"
                    />
                    <Icon className="size-5 text-graphite" aria-hidden="true" />
                    <span className="text-sm font-bold text-graphite">{title}</span>
                    <span className="text-xs text-graphite-muted">{hint}</span>
                  </label>
                ))}
              </fieldset>
            )}
          />

          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
            <FieldError errors={[errors.name]} />
          </Field>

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
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <ul className="flex flex-col gap-1" aria-label="Password requirements">
              {passwordRules.map((rule) => {
                const ok = rule.test(password ?? "")
                return (
                  <li
                    key={rule.key}
                    className={cn(
                      "flex items-center gap-2 text-xs",
                      ok ? "text-graphite" : "text-graphite-muted"
                    )}
                  >
                    {ok ? (
                      <Check className="size-3.5 text-success" aria-hidden="true" />
                    ) : (
                      <X className="size-3.5" aria-hidden="true" />
                    )}
                    {rule.label}
                  </li>
                )
              })}
            </ul>
            <FieldError errors={[errors.password]} />
          </Field>

          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
            {confirmPassword && password === confirmPassword && !errors.confirmPassword ? (
              <p className="flex items-center gap-2 text-xs text-graphite">
                <Check className="size-3.5 text-success" aria-hidden="true" />
                Passwords match
              </p>
            ) : null}
            <FieldError errors={[errors.confirmPassword]} />
          </Field>

          <Field>
            <FieldLabel>Profile image (optional)</FieldLabel>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUploader
                  label="Add photo"
                  value={field.value ? [field.value] : []}
                  onChange={(urls) => field.onChange(urls[0] ?? "")}
                />
              )}
            />
            <p className="text-xs text-graphite-muted">JPG, PNG or WebP, up to 5 MB.</p>
          </Field>

          <Button type="submit" size="lg" disabled={isSubmitting || socialLoading}>
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Creating account..." : "Create account"}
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
          <p className="text-center text-xs text-graphite-muted">
            Google sign-up creates a buyer account. You can apply to sell after signing in.
          </p>
        </>
      ) : null}

      <p className="text-center text-sm text-graphite-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-graphite underline decoration-ignition underline-offset-4">
          Log in
        </Link>
      </p>
    </div>
  )
}
