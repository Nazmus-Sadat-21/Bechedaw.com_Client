import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    // Keep dev memory bounded on low-RAM machines (Turbopack evicts cache after disk snapshot).
    turbopackMemoryEviction: "full",
    // Avoid re-fetching Server Component data on every hot reload in local dev.
    serverComponentsHmrCache: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
}

export default nextConfig
