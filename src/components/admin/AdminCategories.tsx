"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react"
import { Controller, useForm } from "react-hook-form"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader"
import { ItemCell } from "@/components/dashboard/ItemCell"
import { ConfirmIconAction } from "@/components/shared/ConfirmIconAction"
import { IconAction } from "@/components/shared/IconAction"
import { ImageUploader } from "@/components/shared/ImageUploader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { categoryImage } from "@/config/images"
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
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:max-w-xl sm:p-7">
        <DialogHeader><DialogTitle className="display-wide text-2xl font-extrabold">{category ? "Edit category" : "New category"}</DialogTitle></DialogHeader>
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
              <Input id="cat-name" className="h-12 rounded-xl px-4" aria-invalid={!!errors.name} {...register("name")} />
              <FieldError errors={[errors.name]} />
            </Field>
            <Field>
              <FieldLabel htmlFor="cat-desc">Description</FieldLabel>
              <Textarea id="cat-desc" rows={3} className="rounded-xl px-4 py-3" {...register("description")} />
            </Field>
            <Field>
              <FieldLabel>Image</FieldLabel>
              <Controller control={control} name="image" render={({ field }) => (
                <ImageUploader value={field.value ? [field.value] : []} onChange={(urls) => field.onChange(urls[0] ?? "")} />
              )} />
            </Field>
            <Controller control={control} name="isActive" render={({ field }) => (
              <label className="flex items-center gap-2 font-semibold">
                <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(Boolean(v))} />
                Visible to buyers
              </label>
            )} />
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="button" size="lg" variant="outline" className="rounded-full shadow-none" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="lg" className="rounded-full" disabled={save.isPending}>{save.isPending ? "Saving..." : category ? "Save changes" : "Create category"}</Button>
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
    queryKey: ["admin", "categories", "all"],
    queryFn: async () => (await adminService.getCategories({ limit: 100, active: false })).data,
  })
  const remove = useAdminMutation((id: string) => adminService.deleteCategory(id), "Category deleted", {
    409: "This category still has listings, so it can't be deleted. Deactivate it instead.",
  })

  const columns: Column<Category>[] = [
    {
      header: "Category",
      primary: true,
      cell: (c) => <ItemCell image={categoryImage(c) ?? undefined} title={c.name} detail={`${c.listingCount ?? 0} listings`} />,
    },
    {
      header: "Description",
      cell: (c) => <span className="line-clamp-2 max-w-80 whitespace-normal text-graphite-muted @max-4xl:text-right">{c.description || "No description"}</span>,
    },
    {
      header: "Status",
      cell: (c) => (
        <Badge variant={c.isActive ? "success" : "outline"}>
          {c.isActive ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
          {c.isActive ? "Visible" : "Hidden"}
        </Badge>
      ),
    },
    {
      header: "Actions",
      cell: (c) => (
        <div className="flex items-center gap-1.5">
          <IconAction label="Edit category" icon={<Pencil aria-hidden="true" />} onClick={() => { setEditing(c); setOpen(true) }} />
          <ConfirmIconAction
            label="Delete category"
            icon={<Trash2 aria-hidden="true" />}
            tone="danger"
            title={`Delete ${c.name}?`}
            description="This cannot be undone."
            pending={remove.isPending}
            onConfirm={async () => { await remove.mutateAsync(c._id) }}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <DashboardPageHeader
        title="Categories"
        description="Create and organise marketplace categories."
        actions={
          <Button size="lg" className="rounded-full" onClick={() => { setEditing(null); setOpen(true) }}>
            <Plus aria-hidden="true" /> New category
          </Button>
        }
      />
      <DataTable columns={columns} rows={query.data} rowKey={(c) => c._id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No categories yet" />
      <CategoryDialog open={open} category={editing} onClose={() => setOpen(false)} />
    </div>
  )
}

