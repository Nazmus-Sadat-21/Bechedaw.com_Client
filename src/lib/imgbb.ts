export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export function validateImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Only JPG, PNG or WebP images are allowed"
  if (file.size > MAX_IMAGE_SIZE) return "Image must be 5 MB or smaller"
  return null
}

export async function uploadImage(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim()
  if (!key) {
    throw new Error("Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to .env.local.")
  }

  const body = new FormData()
  body.append("image", file)

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, {
    method: "POST",
    body,
  })

  const json = (await res.json().catch(() => null)) as
    | {
        data?: { url?: string; display_url?: string }
        error?: { message?: string } | string
        success?: boolean
      }
    | null

  const url = json?.data?.display_url || json?.data?.url
  if (!res.ok || !url) {
    const message =
      (typeof json?.error === "object" && json?.error?.message) ||
      (typeof json?.error === "string" && json.error) ||
      `Image upload failed (${res.status}). Please try again.`
    throw new Error(message)
  }

  return url
}
