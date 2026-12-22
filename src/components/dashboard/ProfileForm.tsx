"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { CalendarDays, Circle, CircleCheck, Lock } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { MemberTag } from "@/components/auth/HangTag"
import { ErrorState } from "@/components/shared/ErrorState"
import { ImageUploader } from "@/components/shared/ImageUploader"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { unsplash } from "@/config/images"
import { apiError } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { userService } from "@/services/users"
import type { Role, User } from "@/types"
import { profileSchema, type ProfileValues } from "@/validators/dashboard"

const inputClass = "h-12 rounded-xl px-4"

const toFormValues = (me: User): ProfileValues => ({
  name: me.name ?? "",
  image: me.image ?? "",
  phone: me.phone ?? "",
  address: me.address ?? "",
  businessName: me.businessName ?? "",
  businessDescription: me.businessDescription ?? "",
})

export function ProfileForm({ role = "user" }: { role?: Role }) {
  const { data: me, isPending, isError, refetch } = useQuery({
    queryKey: ["users", "me"],
    queryFn: async () => (await userService.getMe()).data,
  })

  if (isPending) return <Skeleton className="h-[34rem] w-full rounded-[2rem]" />
  if (isError) return <ErrorState onRetry={() => refetch()} />
  return <ProfileEditor me={me} role={role} />
}

function ProfileEditor({ me, role }: { me: User; role: Role }) {
  const business = role === "seller"
  const router = useRouter()
  const queryClient = useQueryClient()
  const {
    register,
    control,
    handleSubmit,
    reset,
    resetField,
    setValue,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: toFormValues(me) })
  const values = useWatch({ control })

  function publish(user: User) {
    queryClient.setQueryData(["users", "me"], user)
    // Tell every useSession() consumer (navbar avatar, menus) to refetch the updated user.
    authClient.$store.notify("$sessionSignal")
    router.refresh()
  }

  // Empty strings are sent on purpose: leaving a field out would keep its old value.
  const mutation = useMutation({
    mutationFn: ({ name, phone, address, businessName, businessDescription }: ProfileValues) =>
      userService.updateMe({ name, phone, address, ...(business ? { businessName, businessDescription } : {}) }),
    onSuccess: ({ data }) => {
      toast.success("Profile updated")
      reset(toFormValues(data))
      publish(data)
    },
    onError: (e) => toast.error(apiError(e)),
  })

  // The photo saves on its own, without touching unsaved edits in the other fields.
  const photo = useMutation({
    mutationFn: (image: string) => userService.updateMe({ image }),
    onSuccess: ({ data }, image) => {
      toast.success(image ? "Photo updated" : "Photo removed")
      resetField("image", { defaultValue: data.image ?? "" })
      publish(data)
    },
    onError: (e) => {
      setValue("image", me.image ?? "")
      toast.error(apiError(e))
    },
  })

  const image = values.image ?? ""
  const checklist = [
    { label: "Photo", done: Boolean(image) },
    { label: "Phone", done: Boolean(values.phone) },
    { label: "Address", done: Boolean(values.address) },
    ...(business
      ? [
          { label: "Business name", done: Boolean(values.businessName) },
          { label: "Business description", done: Boolean(values.businessDescription) },
        ]
      : []),
  ]
  const doneCount = checklist.filter((item) => item.done).length

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[23rem_minmax(0,1fr)]">
      {/* The member tag updates as the form is edited. */}
      <aside className="xl:sticky xl:top-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink text-paper">
        <Image
          src={unsplash("photo-1567401893414-76b7b1e5a7a5", 900)}
          alt=""
          fill
          preload
          sizes="(min-width: 1280px) 23rem, 100vw"
          className="object-cover opacity-45"
        />
        <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/20" />
        <div className="relative flex flex-col items-center gap-8 px-6 pb-7 md:max-xl:flex-row md:max-xl:justify-evenly md:max-xl:pb-10">
          <MemberTag name={values.name ?? ""} image={image || undefined} role={role} />
          <div className="w-full max-w-xs">
            <p className="flex items-center gap-2 text-sm text-paper/80">
              <CalendarDays className="size-4 shrink-0 text-ignition" aria-hidden="true" />
              Member since {formatDate(me.createdAt)}
            </p>
            <div className="mt-5 flex items-baseline justify-between gap-3">
              <p className="font-display text-lg font-extrabold">
                {doneCount === checklist.length ? "Profile complete" : "Finish your profile"}
              </p>
              <p className="text-sm text-paper/70 tabular-nums">
                {doneCount} of {checklist.length}
              </p>
            </div>
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {checklist.map((item) => (
                <span key={item.label} className={cn("h-2 flex-1 rounded-full", item.done ? "bg-ignition" : "bg-paper/20")} />
              ))}
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {checklist.map((item) => (
                <li key={item.label} className={cn("flex items-center gap-1.5", !item.done && "text-paper/60")}>
                  {item.done ? (
                    <CircleCheck className="size-4 text-ignition" aria-hidden="true" />
                  ) : (
                    <Circle className="size-4" aria-hidden="true" />
                  )}
                  {item.label}
                  <span className="sr-only">{item.done ? "added" : "missing"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        </div>
      </aside>

      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        noValidate
        className="rounded-[2rem] border border-bone-300 bg-bone-50 p-5 shadow-brand sm:p-8"
      >
        <FieldGroup>
          <h2 className="text-2xl md:text-3xl">Your details</h2>
          <Field>
            <FieldLabel>Photo</FieldLabel>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUploader
                  label="Add photo"
                  value={field.value ? [field.value] : []}
                  disabled={photo.isPending}
                  onChange={(urls) => {
                    field.onChange(urls[0] ?? "")
                    photo.mutate(urls[0] ?? "")
                  }}
                />
              )}
            />
            <p className="text-sm text-graphite-muted">Your photo is saved as soon as it uploads.</p>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input id="name" autoComplete="name" className={inputClass} aria-invalid={!!errors.name} {...register("name")} />
              <FieldError errors={[errors.name]} />
            </Field>
            <Field data-invalid={!!errors.phone}>
              <FieldLabel htmlFor="phone">Phone</FieldLabel>
              <Input id="phone" type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className={inputClass} aria-invalid={!!errors.phone} {...register("phone")} />
              <FieldError errors={[errors.phone]} />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <div className="relative">
              <Lock className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-graphite-muted" aria-hidden="true" />
              <Input id="email" value={me.email ?? ""} readOnly disabled className={cn(inputClass, "pl-11")} />
            </div>
            <p className="text-sm text-graphite-muted">You log in with this email, so it can&apos;t be changed here.</p>
          </Field>
          <Field data-invalid={!!errors.address}>
            <FieldLabel htmlFor="address">Address</FieldLabel>
            <Textarea id="address" rows={3} autoComplete="street-address" className="rounded-xl px-4 py-3" aria-invalid={!!errors.address} {...register("address")} />
            <FieldError errors={[errors.address]} />
          </Field>
          {business ? (
            <>
              <h2 className="border-t border-dashed border-bone-300 pt-6 text-2xl md:text-3xl">Your business</h2>
              <Field data-invalid={!!errors.businessName}>
                <FieldLabel htmlFor="businessName">Business name</FieldLabel>
                <Input id="businessName" className={inputClass} {...register("businessName")} />
                <FieldError errors={[errors.businessName]} />
              </Field>
              <Field data-invalid={!!errors.businessDescription}>
                <FieldLabel htmlFor="businessDescription">Business description</FieldLabel>
                <Textarea id="businessDescription" rows={4} className="rounded-xl px-4 py-3" {...register("businessDescription")} />
                <FieldError errors={[errors.businessDescription]} />
              </Field>
            </>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" size="lg" disabled={mutation.isPending || photo.isPending || !isDirty} className="rounded-full">
              {mutation.isPending ? "Saving..." : "Save changes"}
            </Button>
            {isDirty ? (
              <Button type="button" size="lg" variant="ghost" onClick={() => reset()} className="rounded-full shadow-none">
                Undo changes
              </Button>
            ) : null}
          </div>
        </FieldGroup>
      </form>
    </div>
  )
}
