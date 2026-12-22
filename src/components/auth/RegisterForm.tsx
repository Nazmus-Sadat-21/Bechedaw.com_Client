"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Loader2, ShoppingBag, Store, X } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { AuthHeading, AuthShell, OrDivider } from "@/components/auth/AuthShell"
import { MemberTag } from "@/components/auth/HangTag"
import { GoogleAuthButton, describeOAuthError } from "@/components/auth/GoogleAuthButton"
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

interface RegisterFormProps {
  defaultRole: "user" | "seller"
  googleEnabled?: boolean
  /** Error code Better Auth appended after a failed Google sign-up. */
  oauthError?: string
}

export function RegisterForm({ defaultRole, googleEnabled, oauthError }: RegisterFormProps) {
  const router = useRouter()
  const [formError, setFormError] = React.useState<string | null>(() => describeOAuthError(oauthError))
  const [socialLoading, setSocialLoading] = React.useState(false)

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", image: "", role: defaultRole },
  })
  const { register, handleSubmit, control, setError, formState } = form
  const { errors, isSubmitting } = formState
  const password = useWatch({ control, name: "password" })
  const confirmPassword = useWatch({ control, name: "confirmPassword" })
  const name = useWatch({ control, name: "name" })
  const image = useWatch({ control, name: "image" })
  const selectedRole = useWatch({ control, name: "role" })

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

  return (
    <AuthShell
      page="register"
      tag={<MemberTag name={name ?? ""} image={image} role={selectedRole} />}
    >
      <AuthHeading title="Make your tag" text="One free account to buy, sell and track your orders." />

      {formError ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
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
                <legend className="sr-only">What do you want to do?</legend>
                {roleOptions.map(({ value, title, hint, icon: Icon }) => (
                  <label
                    key={value}
                    className={cn(
                      "relative flex cursor-pointer flex-col gap-1 rounded-2xl border-2 border-bone-300 bg-bone-50 p-4 transition-colors hover:border-graphite/40 has-focus-visible:ring-2 has-focus-visible:ring-ignition",
                      field.value === value && "border-ignition bg-ignition-100 hover:border-ignition"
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
                    <span className="mb-2 flex items-center justify-between">
                      <Icon className="size-7 text-graphite" aria-hidden="true" />
                      {field.value === value ? (
                        <span className="flex size-6 items-center justify-center rounded-full bg-ignition text-ink">
                          <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                        </span>
                      ) : null}
                    </span>
                    <span className="font-display text-lg font-extrabold text-graphite">{title}</span>
                    <span className="text-sm text-graphite-muted">{hint}</span>
                  </label>
                ))}
              </fieldset>
            )}
          />

          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input id="name" autoComplete="name" placeholder="Shown on your tag" className="h-12 rounded-xl px-4" aria-invalid={!!errors.name} {...register("name")} />
            <FieldError errors={[errors.name]} />
          </Field>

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
              autoComplete="new-password"
              className="h-12 rounded-xl px-4"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <ul className="grid gap-x-4 gap-y-1.5 min-[420px]:grid-cols-2" aria-label="Password requirements">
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
              className="h-12 rounded-xl px-4"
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

          <Button type="submit" size="lg" disabled={isSubmitting || socialLoading} className="h-13 rounded-full">
            {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </FieldGroup>
      </form>

      {googleEnabled ? (
        <>
          <OrDivider />
          <GoogleAuthButton
            label="Create account with Google"
            callbackURL="/dashboard"
            newUserCallbackURL="/dashboard"
            errorCallbackURL={`/register?role=${selectedRole}`}
            signupRole={selectedRole}
            disabled={isSubmitting}
            onLoadingChange={(loading) => {
              if (loading) setFormError(null)
              setSocialLoading(loading)
            }}
            onError={setFormError}
          />
          <p className="text-center text-xs text-graphite-muted">
            {selectedRole === "seller"
              ? "Your Google account will be created as a seller, pending admin approval."
              : "Your Google account will be created as a buyer."}{" "}
            If you already have an account, Google logs you into it.
          </p>
        </>
      ) : null}
    </AuthShell>
  )
}
