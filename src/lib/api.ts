import axios from "axios"

import { authClient } from "@/lib/auth-client"

interface TokenCache {
  token: string
  exp: number
}

let cache: TokenCache | null = null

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

  const { data, error } = await authClient.$fetch<{ token: string }>("/token", {
    method: "GET",
  })
  if (error || !data?.token) return null

  cache = { token: data.token, exp: decodeExpiration(data.token) }
  return cache.token
}

export function clearTokenCache() {
  cache = null
}

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
})

api.interceptors.request.use(async (config) => {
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

export function apiError(
  error: unknown,
  fallback = "Something went wrong. Please try again."
) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback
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
  if (!axios.isAxiosError<{ errors?: Record<string, unknown> }>(error)) return undefined
  const errors = error.response?.data?.errors
  if (!errors) return undefined

  const messages: Record<string, string> = {}
  Object.entries(errors).forEach(([field, value]) => {
    if (typeof value === "string") messages[field] = value
  })
  return Object.keys(messages).length > 0 ? messages : undefined
}
