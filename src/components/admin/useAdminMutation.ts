import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiError } from "@/lib/api"

/** Runs an admin action, toasts the result and refreshes every admin query. */
export function useAdminMutation<V = string>(
  fn: (value: V) => Promise<unknown>,
  success: string,
  errorMap?: Record<number, string>
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      toast.success(success)
      queryClient.invalidateQueries({ queryKey: ["admin"] })
    },
    onError: (error: unknown) => {
      const status = (error as { response?: { status?: number } })?.response?.status
      toast.error((status && errorMap?.[status]) || apiError(error))
    },
  })
}
