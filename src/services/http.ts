import { api } from "@/lib/api"
import type { ApiResponse } from "@/types"

export function result<T>(promise: Promise<{ data: ApiResponse<T> }>) {
  return promise.then((response) => response.data)
}

export { api }
