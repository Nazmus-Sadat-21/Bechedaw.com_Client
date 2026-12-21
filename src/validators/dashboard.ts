import { z } from "zod"

const bdPhone = /^(\+?88)?01[3-9]\d{8}$/
export const phoneRegex = bdPhone

function normalizeBdPhone(value: string) {
  const digits = value.replace(/[\s\-()]/g, "")
  // Normalize +8801XXXXXXXXX / 8801XXXXXXXXX to 01XXXXXXXXX (common backend format)
  if (/^(\+?88)01[3-9]\d{8}$/.test(digits)) return digits.replace(/^(\+?88)/, "")
  return digits
}

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60, "Name must be 60 characters or fewer"),
  image: z.string().optional(),
  phone: z
    .string()
    .trim()
    .transform(normalizeBdPhone)
    .refine((v) => v === "" || bdPhone.test(v), "Enter a valid Bangladeshi phone number (e.g. 01XXXXXXXXX)"),
  address: z.string().trim().max(200, "Address is too long"),
  businessName: z.string().trim().max(80).optional(),
  businessDescription: z.string().trim().max(500).optional(),
})
export type ProfileValues = z.infer<typeof profileSchema>

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the recipient's full name").max(60, "Name must be 60 characters or fewer"),
  phone: z
    .string()
    .trim()
    .transform(normalizeBdPhone)
    .refine((v) => bdPhone.test(v), "Enter a valid Bangladeshi phone number (e.g. 01XXXXXXXXX)"),
  address: z.string().trim().min(5, "Enter a complete delivery address").max(200, "Address must be 200 characters or fewer"),
  city: z.string().trim().min(2, "Enter a city").max(80, "City must be 80 characters or fewer"),
  postalCode: z
    .string()
    .trim()
    .max(20, "Postal code is too long")
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
})
export type ShippingAddressValues = z.infer<typeof shippingAddressSchema>

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Choose a rating").max(5),
  comment: z.string().trim().min(5, "Comment must be at least 5 characters").max(500, "Comment must be 500 characters or fewer"),
})
export type ReviewValues = z.infer<typeof reviewSchema>

export const sellerApplicationSchema = z.object({
  businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(80, "Business name must be 80 characters or fewer"),
  businessDescription: z.string().trim().min(20, "Describe your business in at least 20 characters").max(500, "Description must be 500 characters or fewer"),
  nidOrDocument: z.string().min(1, "Upload an NID or business document"),
})
export type SellerApplicationValues = z.infer<typeof sellerApplicationSchema>

export const listingSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(100, "Title must be 100 characters or fewer"),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(2000, "Description must be 2000 characters or fewer"),
  price: z.number({ error: "Enter a price" }).positive("Price must be greater than 0").max(10_000_000, "Price is too high"),
  categoryId: z.string().min(1, "Choose a category"),
  condition: z.enum(["new", "like-new", "used", "refurbished"]),
  location: z.string().trim().min(2, "Location must be at least 2 characters").max(80, "Location must be 80 characters or fewer"),
  images: z.array(z.string()).min(1, "Add at least one image").max(5, "You can add up to 5 images"),
})
export type ListingValues = z.infer<typeof listingSchema>

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  description: z.string().trim().max(300).optional(),
  image: z.string().optional(),
  isActive: z.boolean(),
})
export type CategoryValues = z.infer<typeof categorySchema>
