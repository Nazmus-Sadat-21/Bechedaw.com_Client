"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { usePathname, useRouter } from "next/navigation"
import { toast } from "sonner"

import { useRole } from "@/hooks/useRole"
import { apiError } from "@/lib/api"
import { wishlistService } from "@/services/wishlist"
import type { Listing } from "@/types"

const KEY = ["wishlist"] as const

export function useWishlist() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, role } = useRole()

  const { data } = useQuery({
    queryKey: KEY,
    queryFn: async () => (await wishlistService.list()).data,
    enabled: isAuthenticated && role !== "admin",
  })
  const ids = new Set((data ?? []).map((listing) => listing._id))

  const mutation = useMutation({
    mutationFn: ({ id, wished }: { id: string; wished: boolean }) =>
      wished ? wishlistService.remove(id) : wishlistService.add(id),
    onMutate: async ({ id, wished }) => {
      await queryClient.cancelQueries({ queryKey: KEY })
      const previous = queryClient.getQueryData<Listing[]>(KEY)
      queryClient.setQueryData<Listing[]>(KEY, (old = []) =>
        wished
          ? old.filter((listing) => listing._id !== id)
          : [...old, { _id: id } as Listing]
      )
      return { previous }
    },
    onError: (error, _vars, context) => {
      queryClient.setQueryData(KEY, context?.previous)
      toast.error(apiError(error))
    },
    onSuccess: (_data, { wished }) => {
      toast.success(wished ? "Removed from wishlist" : "Added to wishlist")
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  })

  function toggle(id: string) {
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`)
      return
    }
    mutation.mutate({ id, wished: ids.has(id) })
  }

  return {
    enabled: role !== "admin",
    isWished: (id: string) => ids.has(id),
    toggle,
  }
}
