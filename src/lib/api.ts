import axios from "axios"

import { authClient } from "@/lib/auth-client"

declare module "axios" {
  interface AxiosRequestConfig {
    /** Public endpoint: send immediately instead of waiting for an auth token. */
    skipAuth?: boolean
  }
}

interface TokenCache {
  token: string
  exp: number
}

let cache: TokenCache | null = null
// Shared by parallel requests so a page load asks for one token, not one per query.
let pending: Promise<string | null> | null = null
// Bumped by clearTokenCache() so a request already in flight cannot refill the cache.
let generation = 0

function decodeExpiration(token: string) {
  try {
    const payloadPart = token.split(".")[1]
    if (!payloadPart) return 0
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/")
    const payload = JSON.parse(atob(normalized)) as { exp?: number }
    return (payload.exp ?? 0) * 1000
  } catch {
    return 0
  }
}

async function getToken() {
  if (cache && cache.exp - 60_000 > Date.now()) return cache.token
  if (pending) return pending

  const startedAt = generation
  const request = (async () => {
    const { data, error } = await authClient.$fetch<{ token: string }>("/token", {
      method: "GET",
    })
    if (error || !data?.token) return null
    if (startedAt === generation) {
      cache = { token: data.token, exp: decodeExpiration(data.token) }
    }
    return data.token
  })()
  pending = request

  try {
    return await request
  } finally {
    if (pending === request) pending = null
  }
}

export function clearTokenCache() {
  cache = null
  pending = null
  generation += 1
}

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
})

api.interceptors.request.use(async (config) => {
  if (config.skipAuth) return config
  const token = await getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)

    const status = error.response?.status
    const code = (error.response?.data as { code?: string } | undefined)?.code

    if (status === 403 && code === "ACCOUNT_BANNED") {
      clearTokenCache()
      await authClient.signOut()
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("bechedaw:session-banned"))
      }
    }

    if (status === 401) clearTokenCache()

    return Promise.reject(error)
  }
)

function pickMessage(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim()) return value
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>
    if (typeof record.message === "string" && record.message.trim()) return record.message
    if (typeof record.msg === "string" && record.msg.trim()) return record.msg
  }
  return undefined
}

export function apiError(
  error: unknown,
  fallback = "Something went wrong. Please try again."
) {
  if (axios.isAxiosError<{ message?: string; error?: string }>(error)) {
    const data = error.response?.data
    const message =
      (typeof data?.message === "string" && data.message) ||
      (typeof data?.error === "string" && data.error) ||
      undefined
    return message ?? fallback
  }
  return fallback
}

export function apiErrorCode(error: unknown) {
  if (axios.isAxiosError<{ code?: string }>(error)) {
    return error.response?.data?.code
  }
  return undefined
}

export function apiFieldErrors(error: unknown) {
  if (!axios.isAxiosError<{ errors?: unknown; issues?: unknown }>(error)) return undefined
  const data = error.response?.data
  const raw = data?.errors ?? data?.issues
  if (!raw) return undefined

  const messages: Record<string, string> = {}

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== "object") continue
      const record = item as Record<string, unknown>
      const path =
        (typeof record.path === "string" && record.path) ||
        (Array.isArray(record.path) && record.path.filter((p) => typeof p === "string").join(".")) ||
        (typeof record.field === "string" && record.field) ||
        (typeof record.param === "string" && record.param) ||
        undefined
      const message = pickMessage(record) ?? pickMessage(record.message)
      if (!path || !message) continue
      // Support nested paths like "shippingAddress.phone" -> "phone"
      const key = path.includes(".") ? path.split(".").pop()! : path
      if (!messages[key]) messages[key] = message
    }
  } else if (typeof raw === "object") {
    for (const [field, value] of Object.entries(raw as Record<string, unknown>)) {
      const message = pickMessage(value)
      if (message) {
        const key = field.includes(".") ? field.split(".").pop()! : field
        messages[key] = message
      }
    }
  }

  return Object.keys(messages).length > 0 ? messages : undefined
}
