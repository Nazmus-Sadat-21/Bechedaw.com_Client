/** Builds a sized Unsplash URL. */
export const unsplash = (id: string, width: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=75`

// Used when a category has no image of its own yet.
const categoryFallbacks: Record<string, string> = {
  books: "photo-1495446815901-a7297e633e8d",
  electronics: "photo-1498049794561-7780e7231661",
  fashion: "photo-1567401893414-76b7b1e5a7a5",
  furniture: "photo-1493663284031-b7e3aefcae8e",
  "home appliances": "photo-1626806787461-102c1bfaaea1",
  vehicles: "photo-1558981403-c5f9899a28bc",
}

export function categoryImage(category: { name: string; image?: string }) {
  if (category.image) return category.image
  const id = categoryFallbacks[category.name.trim().toLowerCase()]
  return id ? unsplash(id, 900) : null
}
