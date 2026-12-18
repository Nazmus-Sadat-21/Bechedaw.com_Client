"use client"

import * as React from "react"
import Image from "next/image"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { Controller, useForm } from "react-hook-form"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { ImageUploader } from "@/components/shared/ImageUploader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { adminService } from "@/services/admin"
import { categorySchema, type CategoryValues } from "@/validators/dashboard"
import type { Category } from "@/types"

function CategoryDialog({ open, category, onClose }: { open: boolean; category: Category | null; onClose: () => void }) {
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", image: "", isActive: true },
  })
  React.useEffect(() => {
    if (open) {
      reset({ name: category?.name ?? "", description: category?.description ?? "", image: category?.image ?? "", isActive: category?.isActive ?? true })
    }
  }, [open, category, reset])

  const save = useAdminMutation(
    (values: CategoryValues) =>
      category ? adminService.updateCategory(category._id, values) : adminService.createCategory(values),
    category ? "Category updated" : "Category created"
  )

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{category ? "Edit category" : "New category"}</DialogTitle></DialogHeader>
        <form
          noValidate
          onSubmit={handleSubmit(async (values) => {
            await save.mutateAsync(values)
            onClose()
          })}
        >
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="cat-name">Name</FieldLabel>
              <Input id="cat-name" aria-invalid={!!errors.name} {...register("name")} />
              <FieldError errors={[errors.name]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="cat-desc">Description</FieldLabel>
              <Textarea id="cat-desc" rows={3} {...register("description")} />
            </Field>
            <Field>
              <FieldLabel>Image</FieldLabel>
              <Controller control={control} name="image" render={({ field }) => (
                <ImageUploader value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} />
              )} />
            </Field>
            <Controller control={control} name="isActive" render={({ field }) => (
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                Active (visible to buyers)
              </label>
            )} />
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function AdminCategories() {
  const [editing, setEditing] = React.useState<Category | null>(null)
  const [open, setOpen] = React.useState(false)
  const query = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => (await adminService.getCategories({ limit: 100 })).data,
  })
  const remove = useAdminMutation((id: string) => adminService.deleteCategory(id), "Category deleted", {
    409: "This category still has listings, so it can't be deleted. Deactivate it instead.",
  })

  const columns: Column<Category>[] = [
    {
      header: "Category",
      cell: (c) => (
        <div className="flex items-center gap-3">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-bone-200">
            {c.image ? <Image src={c.image} alt="" fill sizes="40px" className="object-cover" /> : null}
          </div>
          <span className="font-medium">{c.name}</span>
        </div>
      ),
    },
    { header: "Description", cell: (c) => <span className="line-clamp-2 max-w-64 text-xs">{c.description ?? "—"}</span> },
    { header: "Listings", cell: (c) => <span className="font-mono">{c.listingCount ?? 0}</span> },
    { header: "Status", cell: (c) => (c.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="outline">Inactive</Badge>) },
    {
      header: "Actions",
      cell: (c) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { setEditing(c); setOpen(true) }}>Edit</Button>
          <ConfirmDialog
            trigger="Delete"
            triggerSize="sm"
            title={`Delete ${c.name}?`}
            description="This cannot be undone."
            confirmLabel="Delete"
            pending={remove.isPending}
            onConfirm={async () => { await remove.mutateAsync(c._id) }}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button onClick={() => { setEditing(null); setOpen(true) }}><Plus aria-hidden="true" /> New category</Button>
      </div>
      <DataTable columns={columns} rows={query.data} rowKey={(c) => c._id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No categories yet" />
      <CategoryDialog open={open} category={editing} onClose={() => setOpen(false)} />
    </div>
  )
}
