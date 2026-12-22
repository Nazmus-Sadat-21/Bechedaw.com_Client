import { cache } from "react"

import type { ApiResponse } from "@/types"

const baseUrl = process.env.NEXT_PUBLIC_API_URL

/** GET helper for Server Components. Returns null on 404, throws on other failures.
 *  Cached per request so generateMetadata and the page share one upstream call. */
export const serverGet = cache(async <T>(
  path: string,
  params?: Record<string, string | number | undefined>
): Promise<ApiResponse<T> | null> => {
  const url = new URL(`${baseUrl}${path}`)
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined) url.searchParams.set(key, String(value))
  })

  const response = await fetch(url, { cache: "no-store" })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Request to ${path} failed with ${response.status}`)
  return (await response.json()) as ApiResponse<T>
})
