import type { ApiResponse, User, UserStats } from "@/types"

import { api, result } from "@/services/http"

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
    result<UserStats>(api.get<ApiResponse<UserStats>>("/users/me/stats")),
}
