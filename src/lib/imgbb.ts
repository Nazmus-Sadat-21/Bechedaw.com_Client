export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export function validateImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Only JPG, PNG or WebP images are allowed"
  if (file.size > MAX_IMAGE_SIZE) return "Image must be 5 MB or smaller"
  return null
}

export async function uploadImage(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY
  if (!key) throw new Error("Image upload is not configured")

  const body = new FormData()
  body.append("image", file)

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body,
  })
  const json = await res.json().catch(() => null)
  const url = json?.data?.url as string | undefined
  if (!res.ok || !url) throw new Error("Image upload failed. Please try again.")
  return url
}
