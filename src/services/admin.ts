import type {
  ApiResponse,
  ApplicationStatus,
  Category,
  CategoryInput,
  Listing,
  ListingStatus,
  Order,
  Payment,
  Review,
  Role,
  SellerApplication,
  SellerStatus,
  User,
} from "@/types"

import { api, result } from "@/services/http"
import { ordersResult } from "@/services/orders"
import type { PaginatedQuery } from "@/services/public"
import { toAdminStats, toOrder, type RawAdminStats, type RawOrder } from "@/services/stats"

export interface AdminUserQuery extends PaginatedQuery {
  search?: string
  role?: Role
}

export interface AdminSellerQuery extends PaginatedQuery {
  search?: string
  sellerStatus?: SellerStatus
}

export interface AdminListingQuery extends PaginatedQuery {
  search?: string
  status?: ListingStatus
  category?: string
  sort?: "newest" | "price_asc" | "price_desc"
}

export interface AdminOrderQuery extends PaginatedQuery {
  search?: string
  status?: string
  paymentStatus?: string
  date?: string
  sort?: "newest" | "oldest"
}

export const adminService = {
  getStats: () =>
    result<RawAdminStats>(api.get<ApiResponse<RawAdminStats>>("/admin/stats")).then((response) => ({
      ...response,
      data: toAdminStats(response.data),
    })),

  getUsers: (params: AdminUserQuery) =>
    result<User[]>(api.get<ApiResponse<User[]>>("/admin/users", { params })),

  getUser: (id: string) =>
    result<User & { orders?: RawOrder[] }>(
      api.get<ApiResponse<User & { orders?: RawOrder[] }>>(`/admin/users/${id}`)
    ).then((response) => ({
      ...response,
      data: { ...response.data, orders: (response.data.orders ?? []).map(toOrder) },
    })),

  setBan: (id: string, isBanned: boolean) =>
    result<User>(api.patch<ApiResponse<User>>(`/admin/users/${id}/ban`, { isBanned })),

  promote: (id: string) =>
    result<User>(api.patch<ApiResponse<User>>(`/admin/users/${id}/promote`)),

  getSellers: (params: AdminSellerQuery) =>
    result<User[]>(api.get<ApiResponse<User[]>>("/admin/sellers", { params })),

  getSeller: (id: string) =>
    result<User & { listings: Listing[] }>(
      api.get<ApiResponse<User & { listings: Listing[] }>>(`/admin/sellers/${id}`)
    ),

  getApplications: (params: PaginatedQuery & { status?: ApplicationStatus }) =>
    result<SellerApplication[]>(
      api.get<ApiResponse<SellerApplication[]>>("/admin/seller-applications", { params })
    ),

  reviewApplication: (
    id: string,
    payload: { status: "approved" | "rejected"; note?: string }
  ) =>
    result<SellerApplication>(
      api.patch<ApiResponse<SellerApplication>>(
        `/admin/seller-applications/${id}/review`,
        payload
      )
    ),

  setSellerSuspended: (id: string, suspended: boolean) =>
    result<User>(
      api.patch<ApiResponse<User>>(`/admin/sellers/${id}/suspend`, { suspended })
    ),

  getListings: (params: AdminListingQuery) =>
    result<Listing[]>(api.get<ApiResponse<Listing[]>>("/admin/listings", { params })),

  setListingStatus: (
    id: string,
    payload: { status: "approved" | "rejected"; rejectionNote?: string }
  ) =>
    result<Listing>(
      api.patch<ApiResponse<Listing>>(`/admin/listings/${id}/status`, payload)
    ),

  setFeatured: (id: string, isFeatured: boolean) =>
    result<Listing>(
      api.patch<ApiResponse<Listing>>(`/admin/listings/${id}/feature`, { isFeatured })
    ),

  deleteListing: (id: string) =>
    result<{ success: boolean }>(
      api.delete<ApiResponse<{ success: boolean }>>(`/admin/listings/${id}`)
    ),

  getCategories: (params?: PaginatedQuery & { active?: boolean }) =>
    result<Category[]>(api.get<ApiResponse<Category[]>>("/categories", { params })),

  createCategory: (payload: CategoryInput) =>
    result<Category>(api.post<ApiResponse<Category>>("/categories", payload)),

  updateCategory: (id: string, payload: Partial<CategoryInput>) =>
    result<Category>(api.patch<ApiResponse<Category>>(`/categories/${id}`, payload)),

  deleteCategory: (id: string) =>
    result<{ success: boolean }>(
      api.delete<ApiResponse<{ success: boolean }>>(`/categories/${id}`)
    ),

  getOrders: (params: AdminOrderQuery) =>
    ordersResult(api.get<ApiResponse<RawOrder[]>>("/admin/orders", { params })),

  refundOrder: (id: string) =>
    result<Order>(api.patch<ApiResponse<Order>>(`/admin/orders/${id}/refund`)),

  getTransactions: (params: PaginatedQuery & { status?: string; search?: string }) =>
    result<Payment[]>(api.get<ApiResponse<Payment[]>>("/admin/transactions", { params })),

  getReviews: (params: PaginatedQuery) =>
    result<Review[]>(api.get<ApiResponse<Review[]>>("/admin/reviews", { params })),

  deleteReview: (id: string) =>
    result<{ success: boolean }>(
      api.delete<ApiResponse<{ success: boolean }>>(`/admin/reviews/${id}`)
    ),
}
