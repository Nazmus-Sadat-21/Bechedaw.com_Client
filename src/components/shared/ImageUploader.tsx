"use client"

import * as React from "react"
/* eslint-disable @next/next/no-img-element */
import { ImagePlus, Loader2, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { IMAGE_TYPES, uploadImage, validateImage } from "@/lib/imgbb"
import { cn } from "@/lib/utils"

interface ImageUploaderProps {
  value: string[]
  onChange: (urls: string[]) => void
  multiple?: boolean
  max?: number
  disabled?: boolean
  label?: string
  className?: string
}

export function ImageUploader({
  value,
  onChange,
  multiple = false,
  max = 5,
  disabled,
  label = "Upload image",
  className,
}: ImageUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = React.useState(false)
  const limit = multiple ? max : 1
  const full = value.length >= limit

  async function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).slice(0, limit - value.length)
    event.target.value = ""
    if (files.length === 0) return

    const invalid = files.map(validateImage).find(Boolean)
    if (invalid) {
      toast.error(invalid)
      return
    }

    setUploading(true)
    try {
      const urls = await Promise.all(files.map(uploadImage))
      onChange(multiple ? [...value, ...urls] : urls.slice(0, 1))
    } catch (error) {
      const message = error instanceof Error ? error.message : "Image upload failed"
      console.error("Image upload failed:", error)
      toast.error(message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {value.map((url) => (
        <div
          key={url}
          className="relative size-20 overflow-hidden rounded-lg border border-bone-300 bg-bone-50"
        >
          <img src={url} alt="Uploaded preview" className="size-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(value.filter((item) => item !== url))}
            aria-label="Remove image"
            className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-ink text-paper"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </div>
      ))}
      {!full ? (
        <Button
          type="button"
          variant="outline"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="h-20 min-w-20 flex-col gap-1 border-dashed px-3 text-xs"
        >
          {uploading ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="size-5" aria-hidden="true" />
          )}
          {uploading ? "Uploading..." : label}
        </Button>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        multiple={multiple}
        onChange={handleFiles}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  )
}
