"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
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
import { userService } from "@/services/users"
import { profileSchema, type ProfileValues } from "@/validators/dashboard"

export function ProfileForm({ business = false }: { business?: boolean }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: me, isPending, isError, refetch } = useQuery({
    queryKey: ["users", "me"],
    queryFn: async () => (await userService.getMe()).data,
  })

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", image: "", phone: "", address: "", businessName: "", businessDescription: "" },
  })
  const { register, control, handleSubmit, reset, formState: { errors } } = form

  React.useEffect(() => {
    if (me) {
      reset({
        name: me.name ?? "",
        image: me.image ?? "",
        phone: me.phone ?? "",
        address: me.address ?? "",
        businessName: me.businessName ?? "",
        businessDescription: me.businessDescription ?? "",
      })
    }
  }, [me, reset])

  const mutation = useMutation({
    mutationFn: (values: ProfileValues) =>
      userService.updateMe({
        name: values.name,
        image: values.image || undefined,
        phone: values.phone || undefined,
        address: values.address || undefined,
        ...(business
          ? { businessName: values.businessName || undefined, businessDescription: values.businessDescription || undefined }
          : {}),
      }),
    onSuccess: async () => {
      toast.success("Profile updated")
      queryClient.invalidateQueries({ queryKey: ["users", "me"] })
      // Tell every useSession() consumer (navbar avatar, menus) to refetch the updated user.
      authClient.$store.notify("$sessionSignal")
      router.refresh()
    },
    onError: (e) => toast.error(apiError(e)),
  })

  if (isPending) return <Skeleton className="h-96 max-w-2xl rounded-xl" />
  if (isError) return <ErrorState onRetry={() => refetch()} />

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate className="max-w-2xl rounded-xl border border-bone-300 bg-bone-50 p-4 md:p-6">
      <FieldGroup>
        <Field>
          <FieldLabel>Profile image</FieldLabel>
          <Controller
            control={control}
            name="image"
            render={({ field }) => (
              <ImageUploader value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} />
            )}
          />
        </Field>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" aria-invalid={!!errors.name} {...register("name")} />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" value={me?.email ?? ""} readOnly disabled />
        </Field>
        <Field data-invalid={!!errors.phone}>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input id="phone" placeholder="01XXXXXXXXX" aria-invalid={!!errors.phone} {...register("phone")} />
          <FieldError errors={[errors.phone]} />
        </Field>
        <Field data-invalid={!!errors.address}>
          <FieldLabel htmlFor="address">Address</FieldLabel>
          <Textarea id="address" rows={3} aria-invalid={!!errors.address} {...register("address")} />
          <FieldError errors={[errors.address]} />
        </Field>
        {business ? (
          <>
            <Field data-invalid={!!errors.businessName}>
              <FieldLabel htmlFor="businessName">Business name</FieldLabel>
              <Input id="businessName" {...register("businessName")} />
              <FieldError errors={[errors.businessName]} />
            </Field>
            <Field data-invalid={!!errors.businessDescription}>
              <FieldLabel htmlFor="businessDescription">Business description</FieldLabel>
              <Textarea id="businessDescription" rows={4} {...register("businessDescription")} />
              <FieldError errors={[errors.businessDescription]} />
            </Field>
          </>
        ) : null}
        <Button type="submit" disabled={mutation.isPending} className="w-fit">
          {mutation.isPending ? "Saving..." : "Save changes"}
        </Button>
      </FieldGroup>
    </form>
  )
}
