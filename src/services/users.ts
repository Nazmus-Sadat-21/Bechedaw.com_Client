import type { ApiResponse, User } from "@/types"

import { api, result } from "@/services/http"
import { toUserStats, type RawUserStats } from "@/services/stats"

export type ProfileUpdate = Partial<
  Pick<
    User,
    "name" | "image" | "phone" | "address" | "businessName" | "businessDescription"
  >
>

export const userService = {
  getMe: () => result<User>(api.get<ApiResponse<User>>("/users/me")),

  updateMe: (payload: ProfileUpdate) =>
    result<User>(api.patch<ApiResponse<User>>("/users/me", payload)),

  getMyStats: () =>
    result<RawUserStats>(api.get<ApiResponse<RawUserStats>>("/users/me/stats")).then((response) => ({
      ...response,
      data: toUserStats(response.data),
    })),
}
