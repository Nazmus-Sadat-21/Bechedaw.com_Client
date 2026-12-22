export type Role = "admin" | "user" | "seller"
export type SellerStatus = "pending" | "approved" | "rejected"
export type Condition = "new" | "like-new" | "used" | "refurbished"
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active"
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded"
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded"
export type TxStatus = "pending" | "paid" | "failed" | "refunded"
export type ApplicationStatus = "pending" | "approved" | "rejected"

export interface PageMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
  meta?: PageMeta
}

export interface User {
  id: string
  name: string
  email: string
  image?: string
  phone?: string
  address?: string
  role: Role
  sellerStatus?: SellerStatus
  businessName?: string
  businessDescription?: string
  isBanned: boolean
  createdAt: string
}

export interface Category {
  _id: string
  name: string
  description?: string
  image?: string
  isActive: boolean
  listingCount?: number
}

export interface Listing {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  category?: Pick<Category, "_id" | "name">
  condition: Condition
  location: string
  status: ListingStatus
  /** Why an admin turned it down. */
  rejectionNote?: string | null
  isFeatured: boolean
  views: number
  seller?: {
    _id: string
    name: string
    image?: string
    businessName?: string
    avgRating?: number
    reviewCount?: number
  }
  createdAt: string
  updatedAt: string
}

export interface ShippingAddress {
  fullName: string
  phone: string
  address: string
  city: string
  postalCode?: string
}

export interface Order {
  _id: string
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: ShippingAddress
  createdAt: string
  updatedAt: string
  listing: Pick<Listing, "_id" | "title" | "images" | "price">
  buyer?: Pick<User, "id" | "name" | "email" | "phone" | "image">
  seller?: Pick<User, "id" | "name" | "businessName" | "image">
  timeline?: { status: OrderStatus; at: string }[]
  hasReview?: boolean
}

export interface Payment {
  _id: string
  orderId: string
  transactionId: string
  amount: number
  method: string
  status: TxStatus
  createdAt: string
  buyer?: { name: string }
  seller?: { name: string }
  /** Only sent to admins. */
  order?: { listingSnapshot?: { title: string; image?: string }; shippingAddress?: ShippingAddress }
  gatewayResponse?: { receiptUrl?: string }
}

export interface Review {
  _id: string
  orderId: string
  rating: 1 | 2 | 3 | 4 | 5
  comment: string
  createdAt: string
  reviewer?: Pick<User, "name" | "image">
  seller?: Pick<User, "name" | "businessName">
  listing?: Pick<Listing, "_id" | "title"> & { images?: string[] }
}

export interface SellerApplication {
  _id: string
  userId: string
  businessName: string
  businessDescription: string
  nidOrDocument: string
  status: ApplicationStatus
  reviewNote?: string
  createdAt: string
}

export interface AppNotification {
  _id: string
  type: string
  title: string
  message: string
  link?: string
  isRead: boolean
  createdAt: string
}

export interface PublicStats {
  activeListings: number
  verifiedSellers: number
  completedOrders: number
  categories: number
}

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
}

export interface AiChatResponse {
  reply: string
  listings: Listing[]
}

export interface ContactPayload {
  name: string
  email: string
  subject: string
  message: string
}

export interface ListingInput {
  title: string
  description: string
  images: string[]
  price: number
  categoryId: string
  condition: Condition
  location: string
}

export interface CategoryInput {
  name: string
  description?: string
  image?: string
  isActive: boolean
}

export interface UserStats {
  totalOrders: number
  totalSpent: number
  wishlistCount: number
  recentOrders: Order[]
  recentReviews: Review[]
  spendingChart?: { month: string; amount: number }[]
}

export interface SellerStats {
  listingCounts: Record<"approved" | "pending" | "sold", number>
  ordersReceived: number
  revenue: number
  pendingShipments: number
  monthlyRevenue: { month: string; amount: number }[]
  recentOrders: Order[]
}

export interface AdminStats {
  totals: {
    users: number
    sellers: number
    sellersPending: number
    sellersApproved: number
    listings: number
    orders: number
    revenue: number
  }
  monthlyRevenue: { month: string; amount: number }[]
  monthlyListingTrend: { month: string; count: number }[]
  monthlyOrderTrend: { month: string; count: number }[]
  listingStatusDistribution: Record<string, number>
  popularCategories: { name: string; count: number }[]
  applicationApprovalTrend: { month: string; count: number }[]
}

export interface ListResult<T> {
  items: T[]
  meta: PageMeta
}
