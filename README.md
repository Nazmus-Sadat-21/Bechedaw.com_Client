# Bechedaw.com: Frontend (Client)

> Community Buy & Sell Marketplace for Pre-Owned Goods
> Verified sellers · Moderated listings · Secure Stripe payments · AI shopping assistant

| | |
|---|---|
| **Live URL** | `<ADD_AFTER_DEPLOY>` |
| **Server repo** | `https://github.com/Nazmus-Sadat-21/Bechedaw.com_Server.git` |
| **Client repo** | `https://github.com/Nazmus-Sadat-21/Bechedaw.com_Client.git` |
| **Stack** | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Better Auth |
| **Companion doc** | `USECASE.md` (use cases, RBAC matrix, state machines, business rules). Read it before coding. |

> **Run commands:** `npm run dev` (Turbopack, default) · `npm run dev:webpack` (fallback on low-RAM machines) · `npm run typecheck` · `npm run lint` · `npm run build` · `npm run start`.

---

## 0. HOW AN AI CODING AGENT (Claude Code / OpenCode) MUST USE THIS FILE

Read this entire file and `USECASE.md` first. Then follow these rules without exception.

1. **One module at a time**, in order `M0 → M19`. Never start module N+1 until module N's **Acceptance Checklist** is fully satisfied.
2. Before committing a module run `npm run lint` and `npm run build`. Both must pass.
3. **Commit after every module** (and after each sub-step where the module lists several commits) using the **exact commit messages** given in the module. Use Conventional Commits. The assignment requires **at least 20 meaningful client commits**; this plan produces about 50.
4. After committing, print: `MODULE Mx DONE: <one-line summary>`, then continue to the next module.
5. **Never invent API endpoints.** Use only the contract in section 8. If an endpoint is not ready, write the service function against the contract and keep going. Do not hardcode fake data into pages.
6. **Never calculate money or statistics on the frontend.** Prices, totals, revenue, counts and trends come from the backend. The frontend only formats and displays them. Never send an `amount` or `price` for an order or payment.
7. **Never hardcode secrets.** Every key lives in `.env.local` (git-ignored). Commit only `.env.example`.
8. **Never use raw hex colors in components.** Use design tokens (section 4). Follow the 70/20/10 ratio.
9. **Every data view has 3 states:** loading (Skeleton), empty (EmptyState with a CTA), error (ErrorState with Retry).
10. **Every form:** React Hook Form + Zod, inline error messages, submit button disabled and showing a spinner while pending, `sonner` toast on success and failure.
11. **Every destructive or irreversible action** (delete, cancel, ban, refund, reject, remove) uses `AlertDialog` confirmation.
12. TypeScript `strict: true`. No `any`. Shared types live in `src/types`.
13. All cards in a grid are **equal height and width**. All images use a fixed aspect ratio with `object-cover`.
14. When this file and `USECASE.md` disagree, `USECASE.md` wins for behavior and this file wins for UI and structure.

---

## 1. Project overview

Bechedaw.com replaces chaotic social-media buy/sell groups with one trusted marketplace.

**Three roles** (see `USECASE.md` section 3 for the full RBAC matrix):

| Role | Summary |
|---|---|
| `user` (Buyer) | Browse, wishlist, buy, track orders, review, apply to become a seller |
| `seller` | Everything a buyer does, plus listings and sales. Listing and seller APIs work only when `sellerStatus = approved` |
| `admin` | Manages users, sellers, listings, categories, orders, transactions, reviews, analytics |

**Core flow:** seller creates listing (`pending`) → admin approves → buyer clicks **Buy Now** → checkout → Stripe → backend verifies → order `confirmed` + `paid` → seller ships → buyer marks delivered → buyer reviews.

**Architecture:** Next.js hosts the UI **and Better Auth** (`/api/auth/*`, MongoDB adapter, JWT plugin). The separate Express server verifies Better Auth JWTs through the JWKS endpoint (`/api/auth/jwks`) and exposes all business APIs. Both connect to the **same MongoDB database**.

---

## 2. Tech stack & packages

| Area | Choice |
|---|---|
| Framework | Next.js (App Router), TypeScript |
| Styling | Tailwind CSS |
| UI library | **shadcn/ui** (copied into `src/components/ui`) |
| Animation | `motion` (Framer Motion) |
| Auth | `better-auth` + MongoDB adapter + `jwt` plugin |
| Server state | `@tanstack/react-query` |
| HTTP | `axios` |
| Forms | `react-hook-form`, `zod`, `@hookform/resolvers` |
| Toasts | `sonner` (via shadcn) |
| Charts | shadcn `chart` (Recharts) |
| Icons | `lucide-react`, plus `react-icons` (only for the **X** logo: `FaXTwitter`, and Google) |
| Dates | `date-fns` |
| Images upload | ImgBB (`NEXT_PUBLIC_IMGBB_API_KEY`) |
| DB driver (Better Auth only) | `mongodb` |
| Payments | Stripe Checkout (hosted page; the frontend only redirects) |

```bash
npx create-next-app@latest bechedaw-client --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd bechedaw-client
npm i better-auth mongodb axios @tanstack/react-query react-hook-form zod @hookform/resolvers motion date-fns lucide-react react-icons
npx shadcn@latest init
npx shadcn@latest add button card input label textarea select badge dialog alert-dialog dropdown-menu sheet tabs table skeleton avatar form checkbox radio-group separator pagination sidebar sonner chart popover command scroll-area breadcrumb tooltip switch navigation-menu
```

---

## 3. Product principles for the UI

- **Unique identity, not "default shadcn".** Bold grotesk headlines, mono micro-labels, big numerals, an orange stat strip. See section 4.
- Marketplace first: listing cards are the hero of the product. Clean, dense, scannable.
- No excessive gradients. No decorative animation that does not help comprehension.
- Same button styles, same radius, same shadows, same spacing scale everywhere.

---

## 4. DESIGN SYSTEM

### 4.1 Palette (from the "Volt" reference)

| Token | Name | Hex | Role |
|---|---|---|---|
| `bone` | Bone | `#ECE8E1` | **70%** (dominant canvas) |
| `graphite` | Graphite | `#17181B` | **20%** (structure and text) |
| `ignition` | Ignition Orange | `#FF5A1F` | **10%** (action and emphasis) |

### 4.2 The 70 / 20 / 10 rule

Within any single screen, roughly **70% of the visible area is Bone, 20% Graphite, 10% Orange.**

| Share | Color | Use it for |
|---|---|---|
| **70%** | Bone `#ECE8E1` (+ tints) | Page background, dashboard content area, section backgrounds, cards (`bone-50`), inputs, table bodies |
| **20%** | Graphite `#17181B` (+ tints) | All body and heading text, footer, dashboard sidebar, CTA band, hero info panel, secondary buttons, table header text, dark chips |
| **10%** | Ignition Orange `#FF5A1F` | Primary CTA buttons, active nav indicator, "Featured" badge, the home stat strip, key chart series, focus ring, price underline, small accents |

**Hard rules**
- Orange is **never a background for large areas** except the single stat strip and the primary buttons. If a screen looks orange-heavy, reduce it.
- **Text on Orange is always Graphite** (contrast about 5.7:1). **Never white text on orange** for normal-size text (about 3.1:1).
- **Orange text on Bone fails contrast** (about 2.5:1). Use it only for large decorative numerals (at least 48px, bold), never for readable body or label text. For links use Graphite with an orange underline or hover state.
- Bone on Graphite is about 14.5:1 (excellent). Muted text color is `#5A5D65` on Bone (about 5.4:1).
- Status colors (success / danger) are small, low-saturation exceptions used only in badges, so they stay under 2% of the surface.

### 4.3 CSS tokens (`src/app/globals.css`)

Adapt to the file `shadcn init` generates (keep its structure, replace the values):

```css
:root {
  /* raw brand */
  --bone: #ECE8E1;
  --bone-50: #F6F4F0;      /* card surface */
  --bone-200: #DDD8CE;     /* subtle borders */
  --bone-300: #CFC9BD;     /* strong borders */
  --graphite: #17181B;
  --graphite-800: #232428;
  --graphite-600: #3A3C42;
  --graphite-muted: #5A5D65; /* muted text */
  --ignition: #FF5A1F;
  --ignition-600: #E04A12; /* hover */
  --ignition-100: #FFE3D6; /* soft badge background (text stays graphite) */
  --success: #2F7D4F;
  --danger: #B3261E;

  /* shadcn semantic mapping */
  --background: var(--bone);
  --foreground: var(--graphite);
  --card: var(--bone-50);
  --card-foreground: var(--graphite);
  --popover: var(--bone-50);
  --popover-foreground: var(--graphite);
  --primary: var(--ignition);
  --primary-foreground: var(--graphite);
  --secondary: var(--graphite);
  --secondary-foreground: var(--bone);
  --muted: var(--bone-200);
  --muted-foreground: var(--graphite-muted);
  --accent: var(--ignition-100);
  --accent-foreground: var(--graphite);
  --destructive: var(--danger);
  --border: var(--bone-300);
  --input: var(--bone-300);
  --ring: var(--ignition);
  --radius: 0.75rem;

  /* sidebar (graphite surface) */
  --sidebar: var(--graphite);
  --sidebar-foreground: var(--bone);
  --sidebar-primary: var(--ignition);
  --sidebar-primary-foreground: var(--graphite);
  --sidebar-accent: var(--graphite-800);
  --sidebar-accent-foreground: var(--bone);
  --sidebar-border: var(--graphite-600);
  --sidebar-ring: var(--ignition);
}
```

Expose brand colors to Tailwind (`@theme inline` in Tailwind v4, or `tailwind.config` `extend.colors` in v3) as `bone`, `graphite`, `ignition` so classes like `bg-bone`, `text-graphite`, `bg-ignition` work. Do **not** build a dark mode. The brand is a single light theme with graphite panels.

### 4.4 Typography (`next/font/google`)

| Use | Font | Notes |
|---|---|---|
| Display / headings | **Archivo** (700/800/900) | Tight tracking (`-0.02em`), uppercase optional for hero |
| Body / UI | **Inter** (400/500/600) | 16px base |
| Micro-labels, prices, IDs, stats | **JetBrains Mono** (500) | `text-xs uppercase tracking-widest` for labels |

Scale: `h1` 48–72px (Archivo 900), `h2` 32–40px, `h3` 20–24px, body 16px, small 14px, label 12px mono.
Signature motif (borrowed from the reference): big bold numerals + small mono caption, for example `02` over `OF 03`, or `2.9` over `SEC`. Use it for stats and the "How it works" step numbers.

### 4.5 Components and style rules

| Element | Rule |
|---|---|
| Radius | Cards `rounded-xl`, buttons/inputs `rounded-lg`, badges `rounded-full`, one `--radius` everywhere |
| Shadow | One soft shadow: `0 1px 0 rgba(23,24,27,.06), 0 8px 24px -12px rgba(23,24,27,.25)`. Hover lifts by 4px and deepens the shadow |
| Borders | 1px `border` token. Cards on Bone use `bone-50` + border |
| Spacing | Tailwind 4/8 scale; sections `py-16 md:py-24`; container `max-w-7xl px-4 md:px-6` |
| Button · primary | bg Orange, text Graphite, hover `ignition-600`, `font-semibold` |
| Button · secondary | bg Graphite, text Bone, hover `graphite-800` |
| Button · outline | 1px Graphite border, transparent, hover bg `bone-200` |
| Button · ghost / destructive | ghost for toolbars; destructive uses `danger` bg with white text only at 14px+ semibold |
| Button sizes | `default` h-10, `lg` h-12, `sm` h-9, `icon` 10x10. Identical across the site |
| Focus | 2px orange ring with 2px offset on every interactive element |
| Listing/Category card | `h-full flex flex-col`; image `aspect-[4/3]`; CTA pinned with `mt-auto` |
| Images | Fixed `aspect-*` + `object-cover` + `next/image` with `sizes`. Allow `images.unsplash.com`, `i.ibb.co` in `next.config` |
| Tables | Graphite header text on `bone-200`, row hover `bone-200/50`, wrapped in `overflow-x-auto` |
| Badges | Condition: neutral outline. Status: success/danger/orange-soft/graphite. Featured: Orange + Graphite text |
| Logo | Orange rounded square with Graphite `B` + wordmark `bechedaw` in Archivo 900 + `.com` in Graphite 60% opacity. Same in navbar, footer, auth pages |
| Social | Use the **X logo** (`FaXTwitter`), never the Twitter bird |

### 4.6 Motion (`motion`)

- Provide `components/motion/Reveal.tsx` (fade + 16px rise, `whileInView`, `once: true`, 0.5s) and `Stagger` for grids.
- Hover: card `y: -4`; buttons `scale: 0.98` on tap.
- Respect `prefers-reduced-motion` (disable transforms).
- Smooth scrolling: `html { scroll-behavior: smooth }`.
- No parallax, no looping animation, no animation that delays access to content.

---

## 5. Environment variables

Create `.env.example` (commit it) and `.env.local` / `.env` (never commit).

```env
# ---- Public (exposed to browser) ----
NEXT_PUBLIC_APP_URL=http://localhost:3000   # also used for metadataBase and Open Graph URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_IMGBB_API_KEY=

# optional demo-login buttons for evaluators
NEXT_PUBLIC_DEMO_ADMIN_EMAIL=
NEXT_PUBLIC_DEMO_ADMIN_PASSWORD=
NEXT_PUBLIC_DEMO_SELLER_EMAIL=
NEXT_PUBLIC_DEMO_SELLER_PASSWORD=
NEXT_PUBLIC_DEMO_USER_EMAIL=
NEXT_PUBLIC_DEMO_USER_PASSWORD=

# ---- Server-only (Better Auth inside Next.js) ----
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=
MONGODB_DB=bechedaw
# Google sign-in buttons appear automatically when both values are set.
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

`.gitignore` must include `.env*` except `.env.example`. In production set `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` to the deployed URL (no trailing slash).

---

## 6. Folder structure

```
src/
├─ app/
│  ├─ layout.tsx                 # fonts, Providers, Toaster, AssistantWidget
│  ├─ globals.css
│  ├─ not-found.tsx              # custom 404
│  ├─ error.tsx
│  ├─ unauthorized/page.tsx
│  ├─ api/auth/[...all]/route.ts # Better Auth handler
│  ├─ (public)/                  # layout: Navbar + Footer
│  │  ├─ page.tsx                # Home
│  │  ├─ listings/page.tsx       # Browse (Challenge 2)
│  │  ├─ listings/[id]/page.tsx
│  │  ├─ categories/page.tsx
│  │  ├─ categories/[id]/page.tsx
│  │  ├─ about/page.tsx
│  │  ├─ contact/page.tsx
│  │  ├─ terms/page.tsx
│  │  ├─ become-seller/page.tsx  # redirects into dashboard route
│  │  ├─ checkout/[listingId]/page.tsx
│  │  └─ payment/{success,failed,cancelled}/page.tsx
│  ├─ (auth)/login/page.tsx
│  ├─ (auth)/register/page.tsx
│  └─ dashboard/
│     ├─ layout.tsx              # server: session + redirect
│     ├─ page.tsx                # redirect by role
│     ├─ user/...                # see section 9
│     ├─ seller/...
│     └─ admin/...
├─ components/
│  ├─ ui/                        # shadcn
│  ├─ layout/                    # Navbar, MobileNav, UserMenu, SearchBar, Footer, Logo
│  ├─ shared/                    # Container, SectionHeading, EmptyState, ErrorState, StatusBadge, ConditionBadge, PriceTag, ConfirmDialog, ImageUploader, Pagination, Rating
│  ├─ motion/                    # Reveal, Stagger
│  ├─ home/                      # Hero, StatStrip, HowItWorks, WhyChoose, Testimonials, CtaBand
│  ├─ listings/                  # ListingCard, ListingCardSkeleton, ListingGrid, FilterPanel, Gallery, SellerCard
│  ├─ dashboard/                 # DashboardShell, AppSidebar, DashboardHeader, StatCard, ChartCard, DataTable, FilterBar, OrderTimeline, NotificationBell
│  ├─ forms/                     # ListingForm, ProfileForm, SellerApplicationForm, ReviewDialog, CategoryForm, ShippingForm
│  └─ ai/                        # AssistantWidget, ChatMessage, ListingMiniCard
├─ config/                       # dashboard-nav.ts, site.ts, constants.ts
├─ hooks/                        # useDebounce, useRole, useListings, useOrders, ...
├─ lib/                          # auth.ts, auth-client.ts, api.ts, imgbb.ts, utils.ts, format.ts, query-client.ts
├─ services/                     # one file per API area (listings.ts, orders.ts, ...)
├─ validators/                   # zod schemas (auth, listing, order, review, ...)
├─ types/index.ts
└─ proxy.ts (or middleware.ts)   # coarse cookie check for /dashboard and /checkout
```

---

## 7. Core conventions

### 7.1 Shared types (`src/types/index.ts`)

```ts
export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type Condition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";
export type TxStatus = "pending" | "paid" | "failed" | "refunded";
export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface ApiResponse<T> { success: boolean; message?: string; data: T; meta?: PageMeta }
export interface PageMeta { page: number; limit: number; total: number; totalPages: number }

export interface User {
  id: string; name: string; email: string; image?: string; phone?: string; address?: string;
  role: Role; sellerStatus?: SellerStatus; businessName?: string; businessDescription?: string;
  isBanned: boolean; createdAt: string;
}
export interface Category { _id: string; name: string; description?: string; image?: string; isActive: boolean; listingCount?: number }
export interface Listing {
  _id: string; title: string; description: string; images: string[]; price: number;
  categoryId: string; category?: Pick<Category, "_id" | "name">;
  condition: Condition; location: string; status: ListingStatus; isFeatured: boolean; views: number;
  seller?: { _id: string; name: string; image?: string; businessName?: string; avgRating?: number; reviewCount?: number };
  createdAt: string; updatedAt: string;
}
export interface Order {
  _id: string; amount: number; status: OrderStatus; paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress; createdAt: string; updatedAt: string;
  listing: Pick<Listing, "_id" | "title" | "images" | "price">; // snapshot, survives listing deletion
  buyer?: Pick<User, "id" | "name" | "email" | "phone" | "image">;
  seller?: Pick<User, "id" | "name" | "businessName" | "image">;
  timeline?: { status: OrderStatus; at: string }[]; hasReview?: boolean;
}
export interface ShippingAddress { fullName: string; phone: string; address: string; city: string; postalCode?: string }
export interface Payment { _id: string; orderId: string; transactionId: string; amount: number; method: string; status: TxStatus; createdAt: string }
export interface Review { _id: string; orderId: string; rating: 1|2|3|4|5; comment: string; createdAt: string; reviewer?: Pick<User,"name"|"image">; listing?: Pick<Listing,"_id"|"title"> }
export interface SellerApplication { _id: string; userId: string; businessName: string; businessDescription: string; nidOrDocument: string; status: ApplicationStatus; reviewNote?: string; createdAt: string }
export interface AppNotification { _id: string; type: string; title: string; message: string; link?: string; isRead: boolean; createdAt: string }
```

### 7.2 Auth architecture

- `src/lib/auth.ts` (server only): Better Auth with MongoDB adapter, `jwt()` plugin, additional user fields, database hooks.
- `src/lib/auth-client.ts`: `createAuthClient({ plugins: [jwtClient(), inferAdditionalFields<typeof auth>()] })`.
- Route handler: `app/api/auth/[...all]/route.ts` using `toNextJsHandler(auth)`.
- **JWT for Express:** the client obtains a short-lived JWT with `authClient.token()`, caches it in memory until about 60s before `exp`, and attaches `Authorization: Bearer <jwt>` to every API call. The Express server verifies it against `NEXT_PUBLIC_APP_URL/api/auth/jwks` and **re-checks role, sellerStatus and isBanned from the database** (never trust token claims alone).
- **Server components** guard pages with `auth.api.getSession({ headers: await headers() })`. This is what keeps a refreshed private route from bouncing to `/login`.
- **`proxy.ts` / `middleware.ts`** does only a cheap cookie presence check (`getSessionCookie`) for `/dashboard/*`, `/checkout/*`. The real role check happens in layouts.
- After seller approval, refresh the session with `authClient.getSession({ query: { disableCookieCache: true } })` so the role and status update without logging out.

```ts
// src/lib/auth.ts (shape; adjust to installed better-auth version)
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);
const db = client.db(process.env.MONGODB_DB);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL!],
  database: mongodbAdapter(db, { client }),
  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", defaultValue: "user", input: true },
      sellerStatus: { type: "string", required: false, input: false },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
      isBanned: { type: "boolean", defaultValue: false, input: false },
    },
  },
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  socialProviders: process.env.GOOGLE_CLIENT_ID ? {
    google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! },
  } : undefined,
  databaseHooks: {
    user: {
      create: {
        before: async (u) => {
          // SECURITY: never allow admin from signup; only "user" or "seller"
          const wantsSeller = (u as any).role === "seller";
          return { data: { ...u, role: wantsSeller ? "seller" : "user",
                           sellerStatus: wantsSeller ? "pending" : undefined, isBanned: false } };
        },
      },
    },
    session: {
      create: { before: async (s) => { /* throw if the user isBanned (look up user by s.userId) */ return { data: s }; } },
    },
  },
  plugins: [
    jwt({ jwt: { definePayload: ({ user }) => ({
      id: user.id, email: user.email, role: (user as any).role,
      sellerStatus: (user as any).sellerStatus, isBanned: (user as any).isBanned,
    }) } }),
    nextCookies(),
  ],
});
```

```ts
// src/lib/api.ts (axios + JWT)
import axios from "axios";
import { authClient } from "./auth-client";

let cache: { token: string; exp: number } | null = null;
async function getToken() {
  if (cache && cache.exp - 60_000 > Date.now()) return cache.token;
  const { data } = await authClient.token();
  if (!data?.token) return null;
  const payload = JSON.parse(atob(data.token.split(".")[1]));
  cache = { token: data.token, exp: payload.exp * 1000 };
  return cache.token;
}
export const clearTokenCache = () => { cache = null; };

export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL });
api.interceptors.request.use(async (cfg) => {
  const t = await getToken();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const s = err.response?.status, code = err.response?.data?.code;
    if (s === 403 && code === "ACCOUNT_BANNED") { clearTokenCache(); await authClient.signOut(); window.location.href = "/login?banned=1"; }
    if (s === 401) { clearTokenCache(); }
    return Promise.reject(err);
  }
);
export const apiError = (e: unknown) =>
  (axios.isAxiosError(e) && (e.response?.data?.message as string)) || "Something went wrong. Please try again.";
```

### 7.3 Data fetching

- **Public SEO pages** (home sections, listing details, category) may fetch in Server Components with `fetch(..., { next: { revalidate: 60 } })`. Interactive lists (browse, dashboards) use TanStack Query with the `api` axios instance.
- Query keys: `["listings", params]`, `["listing", id]`, `["orders", "mine"]`, `["admin","stats"]`, and so on. Mutations invalidate the related keys.
- Browse filters live in the **URL search params** (shareable, refresh-safe). Never filter loaded data on the client.

### 7.4 Validation rules (Zod, mirror the backend)

| Field | Rule |
|---|---|
| name | 2–60 chars |
| email | valid email |
| password | min 6, at least 1 uppercase and 1 lowercase |
| listing.title | 5–100 chars |
| listing.description | 20–2000 chars |
| listing.price | number > 0 (max 10,000,000) |
| listing.images | 1–5 images, each jpg/png/webp ≤ 5 MB |
| listing.categoryId | required, must be an active category |
| listing.condition | one of `new, like-new, used, refurbished` |
| listing.location | 2–80 chars |
| phone | BD format `^(\+?88)?01[3-9]\d{8}$` |
| review.rating | integer 1–5 |
| review.comment | 5–500 chars |
| seller.businessName | 2–80 chars; description 20–500; document required (jpg/png ≤ 5 MB) |

### 7.5 Image upload (`src/lib/imgbb.ts`)

`uploadImage(file): Promise<string>` posts to `https://api.imgbb.com/1/upload?key=${NEXT_PUBLIC_IMGBB_API_KEY}` with `FormData` and returns `data.url`. `ImageUploader` handles multi-select, preview thumbnails, remove, size/type validation, and an upload spinner.

---

## 8. API CONTRACT THE FRONTEND CONSUMES

Base: `NEXT_PUBLIC_API_URL` (for example `https://api.example.com/api`). Response envelope: `{ success, message?, data, meta? }`. Errors: `{ success:false, message, code?, errors? }`.
Auth column: **P** public · **A** any logged-in · **U** user · **S** approved seller · **AD** admin · **B** buyer-capable (user or approved seller).

**Public**

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/categories?active=true` | P | includes `listingCount` |
| GET | `/listings` | P | query: `search, category, minPrice, maxPrice, condition, location, sort(newest\|price_asc\|price_desc\|popular), page, limit` returns only `approved/active` and `meta` |
| GET | `/listings/featured?limit=8` | P | |
| GET | `/listings/:id` | P | increments views; includes `seller` summary |
| GET | `/reviews/seller/:sellerId` | P | paginated |
| GET | `/reviews/testimonials?limit=6` | P | top-rated with comments |
| GET | `/stats/public` | P | `{ activeListings, verifiedSellers, completedOrders, categories }` |
| POST | `/ai/chat` | P (optional auth) | body `{ message, history[] }` returns `{ reply, listings[] }` |
| POST | `/contact` | P | `{ name, email, subject, message }` (optional endpoint) |

**Any logged-in user**

| Method | Path | Notes |
|---|---|---|
| GET / PATCH | `/users/me` | PATCH: name, image, phone, address (+ business fields if seller) |
| GET | `/notifications?page&limit` | plus `meta.unread` |
| PATCH | `/notifications/:id/read`, `/notifications/read-all` | |
| GET / POST / DELETE | `/wishlist`, `/wishlist/:listingId` | B |
| POST | `/seller-applications` | `{ businessName, businessDescription, nidOrDocument }` |
| GET | `/seller-applications/my` | latest application or null |

**Buyer-capable (user and approved seller)**

| Method | Path | Notes |
|---|---|---|
| POST | `/orders` | `{ listingId, shippingAddress }` returns the `pending/unpaid` order. **No amount sent.** |
| POST | `/payments/checkout-session` | `{ orderId }` returns `{ url }`. Backend reads the amount from the DB |
| GET | `/orders/my` | `page, limit, status` |
| GET | `/orders/:id` | only the buyer, the seller of that order, or admin |
| PATCH | `/orders/:id/cancel` | only while `pending` + `unpaid` |
| PATCH | `/orders/:id/deliver` | buyer (primary) or the seller, only when `shipped` |
| POST | `/reviews` | `{ orderId, rating, comment }`; the order must be `delivered`, once per order |
| GET | `/reviews/my` | |
| GET | `/payments/my` | payment history |
| GET | `/payments/:orderId/receipt` | optional (PDF) |
| GET | `/users/me/stats` | buyer overview (aggregation) |

**Approved seller**

| Method | Path | Notes |
|---|---|---|
| GET | `/seller/stats` | aggregation: listing status counts, orders, revenue, pending shipments, monthly revenue/orders, recent orders |
| GET | `/seller/listings` | `page, limit, status, search` |
| POST | `/listings` | creates as `pending` |
| PATCH | `/listings/:id` | owner only; returns `409` with `code: "LISTING_HAS_ORDERS"` for locked fields |
| DELETE | `/listings/:id` | owner only; soft-delete if orders exist |
| GET | `/seller/sales` | orders received |
| PATCH | `/orders/:id/ship` | only when `confirmed` |
| GET | `/seller/payments` | payment history |

**Admin** (all under `/admin`)

| Method | Path | Notes |
|---|---|---|
| GET | `/admin/stats` | totals, revenue, monthly listing + order trends, status distribution, popular categories, application counts and approval trend |
| GET | `/admin/users` | `search, role, page, limit`; role in `user` (+ `admin`) accounts |
| GET | `/admin/users/:id` | detail plus their orders |
| PATCH | `/admin/users/:id/ban` | `{ isBanned }` |
| PATCH | `/admin/users/:id/promote` | promotes to seller (`approved`) |
| GET | `/admin/sellers` | `sellerStatus, search, page` |
| GET | `/admin/sellers/:id` | listings + sales summary |
| GET | `/admin/seller-applications` | `status` |
| PATCH | `/admin/seller-applications/:id/review` | `{ status: "approved"\|"rejected", note? }` |
| PATCH | `/admin/sellers/:id/suspend` | `{ suspended: boolean }` (ban or unban seller) |
| GET | `/admin/listings` | `search, status, category, sort, page` |
| PATCH | `/admin/listings/:id/status` | `{ status: "approved"\|"rejected", note? }` |
| PATCH | `/admin/listings/:id/feature` | `{ isFeatured }` |
| DELETE | `/admin/listings/:id` | remove inappropriate listing |
| POST / PATCH / DELETE | `/categories`, `/categories/:id` | delete returns `409` if listings are attached |
| GET | `/admin/orders` | `search, status, paymentStatus, from, to, page` |
| PATCH | `/admin/orders/:id/refund` | |
| GET | `/admin/transactions` | with buyer, seller, order |
| GET | `/admin/reviews` | |
| DELETE | `/admin/reviews/:id` | |

**Error codes the UI handles:** `401` (clear token, go to login), `403 ACCOUNT_BANNED` (sign out), `403` (go to `/unauthorized`), `404`, `409` (show message), `422/400` (map `errors` to form fields), `429` (AI rate limit message), `5xx` (generic ErrorState with Retry).

---

## 9. ROUTE MAP & ACCESS

| Route | Access |
|---|---|
| `/`, `/listings`, `/listings/[id]`, `/categories`, `/categories/[id]`, `/about`, `/contact`, `/terms` | Public |
| `/login`, `/register` | Guests only (logged-in users are redirected to their dashboard) |
| `/become-seller` | Logged-in `user`; guests go to login and then return |
| `/checkout/[listingId]`, `/payment/*` | Logged-in `user` or approved `seller` (not the listing owner) |
| `/dashboard` | Redirects by role |
| `/dashboard/user/*` | role `user` |
| `/dashboard/seller/*` | role `seller` (pending or rejected sellers see a status page only) |
| `/dashboard/admin/*` | role `admin` |
| `/unauthorized`, `not-found` | Any |

**User dashboard:** `/dashboard/user` (overview) · `/orders` · `/orders/[id]` · `/reviews` · `/wishlist` · `/payments` · `/become-seller` · `/notifications` · `/profile`
**Seller dashboard:** `/dashboard/seller` · `/listings` · `/listings/create` · `/listings/[id]/edit` · `/sales` · `/purchases` · `/purchases/[id]` · `/payments` · `/notifications` · `/profile`
**Admin dashboard:** `/dashboard/admin` · `/users` · `/users/[id]` · `/sellers` · `/listings` · `/categories` · `/orders` · `/transactions` · `/reviews` · `/notifications`

---

# 10. MODULES (build in this exact order)

Each module has: **Goal**, **Tasks**, **Acceptance Checklist**, **Commits**.

---

### M0: Project setup & tooling
**Goal:** a clean, building Next.js project with all dependencies and folders.
**Tasks**
- Create the app and install the packages (section 2). Run `shadcn init`, then add the listed components.
- Create the folder structure (section 6) with empty `index`/placeholder files where needed.
- Add `.env.example`, update `.gitignore`.
- `next.config.ts`: `images.remotePatterns` for `images.unsplash.com`, `i.ibb.co`, `res.cloudinary.com`, `lh3.googleusercontent.com`.
- Add `src/types/index.ts` (section 7.1) and `src/config/site.ts` (name, tagline, nav links).
- Init git, set the remote to the client repo.
**Acceptance**
- [ ] `npm run dev` and `npm run build` pass
- [ ] `.env.local` is ignored by git; `.env.example` exists
- [ ] folders match section 6
**Commits**
1. `chore: initialize Next.js app with TypeScript and Tailwind`
2. `chore: configure shadcn ui and install core dependencies`
3. `chore: add folder structure, shared types, env example and image config`

---

### M1: Design system & shared components
**Goal:** the Bechedaw visual identity in code before any page exists.
**Tasks**
- Implement section 4: tokens in `globals.css`, Tailwind color aliases, `next/font` (Archivo, Inter, JetBrains Mono), `scroll-behavior: smooth`.
- Customize shadcn `button` (variants and sizes from 4.5), `badge`, `card`, `input`, `table`.
- Build `Logo`, `Container`, `SectionHeading` (mono eyebrow + Archivo title), `StatusBadge` (maps every Order/Payment/Listing/Application status to a style), `ConditionBadge`, `PriceTag` (mono, `৳` currency via `Intl.NumberFormat("en-BD")`), `Rating` (stars), `EmptyState`, `ErrorState`, `ConfirmDialog` (AlertDialog wrapper), `Reveal`, `Stagger`.
- Build `ListingCardSkeleton` and `TableSkeleton`.
- Temporary `/design` page showing every component, button variant, badge and color swatch for visual QA. **Delete it in M18.**
**Acceptance**
- [ ] Palette hex values appear only in `globals.css`
- [ ] Contrast rules in 4.2 respected (text on orange is Graphite)
- [ ] All button variants look consistent in `/design`
**Commits**
1. `feat(design): add brand tokens, 70/20/10 palette and typography`
2. `feat(ui): customize button, badge, card and input variants`
3. `feat(shared): add logo, section heading, status badges, empty and error states`
4. `feat(motion): add reveal and stagger animation helpers`

---

### M2: Better Auth setup & API client
**Goal:** working auth backend inside Next.js and an authenticated axios client.
**Tasks**
- Implement `src/lib/auth.ts`, `auth-client.ts`, the route handler, as in 7.2. Collection name `users`. Role sanitizing hook (never `admin` from signup).
- Implement `src/lib/api.ts` (token cache, interceptors, `apiError`), `query-client.ts`, a `Providers` component (QueryClientProvider + `Toaster`), and wrap `app/layout.tsx`.
- `hooks/useRole.ts`: returns `{ session, role, sellerStatus, isPending, isAuthenticated, isApprovedSeller }`.
- `services/` skeletons for each API area from section 8 (typed functions, no UI yet).
- Add `src/lib/format.ts` (currency, date, short order id `#` + last 8 chars of the id).
**Acceptance**
- [ ] `GET /api/auth/ok` (or the session endpoint) responds
- [ ] `authClient.token()` returns a JWT after login (verify manually in M4)
- [ ] The `users` collection is used and extra fields exist
**Commits**
1. `feat(auth): configure Better Auth with MongoDB adapter, JWT plugin and role fields`
2. `feat(api): add axios client with JWT interceptor and error helpers`
3. `feat(core): add providers, query client, role hook and service layer`

---

### M3: Layout: Navbar & Footer
**Goal:** responsive global chrome used by all public pages.
**Tasks**
- `app/(public)/layout.tsx` renders Navbar + children + Footer.
- **Navbar** (Bone surface, Graphite text, sticky, subtle bottom border): Logo (+ site name), links **Home, Browse Listings, Categories, About Us, Contact** (active link has an orange underline), **SearchBar** (submits to `/listings?search=`), **Login** (outline) and **Register** (primary) for guests. Authenticated: avatar dropdown (`UserMenu`) with **Dashboard** (role-specific link), **My Listings** (sellers only), **My Orders** (role-specific: `/dashboard/user/orders` or `/dashboard/seller/purchases`), **Profile Settings**, **Logout**. Admin sees Dashboard + Logout.
- **MobileNav:** hamburger opens a `Sheet` with the same links and search.
- **Footer** (Graphite surface, Bone text): logo and short description, quick links, About/Contact/Terms, contact info, social icons (**X logo `FaXTwitter`**, Facebook, Instagram, LinkedIn), newsletter (email input + Subscribe, **UI only**: validate, show a success toast, clear the field), copyright.
- While the session loads show a skeleton avatar (no layout shift).
- Logout: `authClient.signOut()`, `clearTokenCache()`, clear react-query cache, toast, go to `/`.
**Acceptance**
- [ ] Works at 360px, 768px, 1280px
- [ ] Role-specific menu items are correct for guest, user, seller, admin
- [ ] Footer uses the X logo, not the Twitter bird
**Commits**
1. `feat(layout): add responsive navbar with search and mobile menu`
2. `feat(layout): add role-aware user menu with logout`
3. `feat(layout): add footer with newsletter, social links and quick navigation`

---

### M4: Authentication pages
**Goal:** Register and Login that match `USECASE.md` UC-01 to UC-06.
**Tasks**
- `(auth)` layout: split screen (left Graphite panel with brand motif and a short pitch, right Bone form). Fully responsive.
- **Register:** name, email, password (live rules checklist), profile image (ImageUploader single), **role selector** as two big selectable cards: *"I want to Buy"* (`user`) and *"I want to Sell"* (`seller`). `?role=seller` preselects Sell. Submit `authClient.signUp.email({ name, email, password, image, role })`. Success toast. Buyer goes to `/dashboard/user`; Seller goes to `/dashboard/seller` (status gate, M13). Handle "email already exists".
- **Login:** email + password, **Google button** (only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set), "Demo accounts" quick-fill buttons when the demo env vars exist, `?redirect=` support, `?banned=1` shows a ban message. Meaningful errors: invalid credentials, banned account, network error.
- After login, redirect by role (`admin` → `/dashboard/admin`, `seller` → `/dashboard/seller`, `user` → `/dashboard/user`) or to `redirect`.
- Logged-in users visiting `/login` or `/register` are redirected away.
**Acceptance**
- [ ] Password rule (6+, upper, lower) enforced client and server side
- [ ] Seller registration yields `role=seller`, `sellerStatus=pending` (check DB)
- [ ] Session persists after a hard refresh
- [ ] Wrong credentials show a clear message
**Commits**
1. `feat(auth): build register page with role selection and image upload`
2. `feat(auth): build login page with validation, demo accounts and Google option`
3. `feat(auth): add role-based redirects after login and auth-page guards`

---

### M5: Route protection, error & loading pages
**Goal:** secure routing that survives refresh.
**Tasks**
- `proxy.ts`/`middleware.ts`: if no session cookie on `/dashboard/*` or `/checkout/*`, redirect to `/login?redirect=<path>`.
- `app/dashboard/layout.tsx` (server): `auth.api.getSession`; no session → login; banned → login with `banned=1`. `app/dashboard/page.tsx` redirects by role.
- Role layouts: `dashboard/user/layout.tsx` requires `role==="user"`, `dashboard/seller/layout.tsx` requires `role==="seller"`, `dashboard/admin/layout.tsx` requires `role==="admin"`. Otherwise redirect to `/unauthorized`.
- `unauthorized/page.tsx`: clear message, **Go Home** and **Go to my dashboard** buttons.
- `not-found.tsx` (custom 404 with brand motif and a **Go Home** button), `error.tsx`, root `loading.tsx` and dashboard `loading.tsx` (skeletons, never a blank screen).
- `components/shared/RoleGate.tsx` for client-side conditional UI (hide, never rely on it for security).
**Acceptance**
- [ ] Refreshing `/dashboard/user/orders` while logged in stays on the page
- [ ] A seller visiting `/dashboard/admin` lands on `/unauthorized`
- [ ] A guest visiting `/dashboard/*` goes to login and returns after login
- [ ] Unknown URL shows the custom 404
**Commits**
1. `feat(security): add proxy cookie check and dashboard role layouts`
2. `feat(pages): add custom 404, unauthorized and error pages`
3. `feat(ux): add global and dashboard loading skeletons`

---

### M6: Home page
**Goal:** the full landing page from the spec.
**Tasks** (all sections animated with `Reveal`)
1. **Hero:** Archivo 900 headline (for example *"Give good things a second life."*), supporting paragraph about verified, moderated, secure resale, **primary CTA "Start Selling"** (guest → `/register?role=seller`; user → `/dashboard/user/become-seller`; seller → `/dashboard/seller`; admin → hidden) and **secondary CTA "Explore Listings"** → `/listings`. Right side: grid of 3–4 relevant, equal-size Unsplash images (rounded, tight gap). Mono micro-labels for flavor.
2. **StatStrip** (the only large orange area): 4 big numerals with mono captions from `GET /stats/public` (skeleton while loading; hide on error).
3. **Featured Listings:** `GET /listings/featured`. Grid 1/2/3/4 columns, **ListingCard** (image, title, short description, price, category, condition badge, seller location, **View Details** button), `ListingCardSkeleton` x8 while loading, EmptyState if none.
4. **Popular Categories:** interactive cards (icon or image, name, listing count) linking to `/categories/[id]`.
5. **How Bechedaw.com Works:** 4 steps with icons and big mono step numbers: Create your account · List or browse · Secure transaction · Receive and review.
6. **Why Choose Bechedaw.com:** Verified Sellers · Moderated Listings · Secure Payments · Community Reviews · AI Shopping Assistant.
7. **Testimonials:** `GET /reviews/testimonials` (hide the section if empty).
8. **CTA band** (Graphite): "Ready to sell what you no longer need?" with an orange **Start Selling** button.
- Build the reusable **ListingCard** here (heart button appears when authenticated; see M8).
**Acceptance**
- [ ] All cards equal size; images fixed aspect
- [ ] Skeletons and empty state both verified (stop the API to test)
- [ ] Animations respect reduced motion
- [ ] Orange stays near 10% of the page
**Commits**
1. `feat(home): add hero section with primary and secondary CTAs`
2. `feat(listings): add reusable listing card and skeleton`
3. `feat(home): add stat strip and featured listings from API`
4. `feat(home): add popular categories, how it works and why choose us`
5. `feat(home): add testimonials and selling CTA with motion`

---

### M7: Browse listings & categories (Challenge 2 UI)
**Goal:** advanced search/filter/sort/pagination that is 100% backend-driven.
**Tasks**
- `/listings`: **FilterPanel** (desktop sidebar; mobile `Sheet`): search (debounced 400ms), category select, min price + max price, condition (radio incl. "Any"), location text, **Sort** select (Newest, Price low to high, Price high to low, Most popular). All state lives in URL params; changing a filter resets `page=1`.
- Results grid with ListingCard, `meta.total` count, **active filter chips** with remove, **Clear all**, shadcn `Pagination` (limit 12, at least 2 pages must be reachable), skeleton during fetch (use `placeholderData: keepPreviousData`), EmptyState with a reset action, ErrorState with Retry.
- Validate that `minPrice <= maxPrice` before requesting.
- `/categories`: grid of all active categories (equal cards).
- `/categories/[id]`: header (name, description, image) + the same listing grid scoped by `category` with search and sort and pagination.
- Navbar SearchBar links into `/listings?search=`.
**Acceptance**
- [ ] Network tab shows backend queries with the params; no client-side filtering
- [ ] Refresh keeps filters and page
- [ ] Back/forward buttons work
**Commits**
1. `feat(listings): add browse page with URL-driven search and filters`
2. `feat(listings): add sorting, pagination and active filter chips`
3. `feat(categories): add categories index and category listing pages`

---

### M8: Listing details & wishlist
**Goal:** a trustworthy product page and the wishlist.
**Tasks**
- `/listings/[id]` (Server Component + `generateMetadata`): image **Gallery** (main + thumbnails), title, `PriceTag`, `ConditionBadge`, category link, location, posted date, views, description, **SellerCard** (avatar, name, business name, average rating, review count), seller reviews list (`GET /reviews/seller/:id`), related listings (same category, 4 cards), breadcrumb.
- **Buy Now** rules: guest → `/login?redirect=/listings/[id]`; owner → disabled with "This is your listing"; admin → hidden; `sold` → disabled "Sold"; otherwise → `/checkout/[id]`.
- **Wishlist:** heart toggle on ListingCard and the details page (optimistic update, toast, auth required; guests are sent to login). Services: `GET/POST/DELETE /wishlist`.
- 404 handling for unknown or non-public listings (`notFound()`).
**Acceptance**
- [ ] Buy Now behaves correctly for every role and state
- [ ] Wishlist persists across refresh
- [ ] Page has proper title and description metadata
**Commits**
1. `feat(listing): build listing details page with gallery and seller card`
2. `feat(listing): add seller reviews, related listings and buy-now rules`
3. `feat(wishlist): add wishlist toggle on cards and details page`

---

### M9: Checkout & payment
**Goal:** secure Stripe flow with zero trust in frontend values.
**Tasks**
- `/checkout/[listingId]` (protected): fetch the listing (price comes from the API response and is **display only**). Show a summary and a **ShippingForm** (fullName, phone, address, city, postalCode optional).
- Submit: `POST /orders { listingId, shippingAddress }` → `POST /payments/checkout-session { orderId }` → `window.location.href = data.url`. **Never send an amount.** Show a full-screen processing state while redirecting.
- Block checkout for: own listing, sold or unavailable listing (redirect with a toast).
- `/payment/success?orderId=`: fetch the order; if `paymentStatus` is still `unpaid`, poll every 2s up to 5 times; show a confirmation card (order id, amount, status) and buttons **View order** and **Continue browsing**. `/payment/failed` and `/payment/cancelled`: explain what happened with **Retry payment** (calls `checkout-session` again for the same order) and **Cancel order**.
- Duplicate protection UX: disable the pay button after click; if the server returns "already paid", show the success state.
**Acceptance**
- [ ] A Stripe test card completes payment in the deployed environment
- [ ] The order shows `confirmed` + `paid` only after backend verification
- [ ] Tampering with the displayed price changes nothing (the backend decides)
**Commits**
1. `feat(checkout): add checkout page with shipping form and order summary`
2. `feat(payment): integrate Stripe checkout redirect via backend session`
3. `feat(payment): add success, failed and cancelled result pages with retry`

---

### M10: Dashboard shell & shared dashboard components
**Goal:** one responsive dashboard frame for all three roles.
**Tasks**
- `config/dashboard-nav.ts`: nav items per role (label, href, lucide icon, optional badge key). Use the route lists in section 9.
- `DashboardShell` with shadcn **Sidebar** (Graphite, orange active indicator, collapses to an offcanvas drawer on mobile), `DashboardHeader` (SidebarTrigger, breadcrumb, notification bell placeholder, **profile section** with avatar, name, role badge, menu), full-width content area on Bone.
- Reusable: `StatCard` (big mono numeral + mono caption), `ChartCard` (wraps shadcn chart, with skeleton and empty state), `DataTable` (horizontal scroll on small screens), `FilterBar` (search + selects), `DashboardPageHeader` (title, description, actions), `OrderTimeline` (stepper), `ImageUploader` (if not built earlier), `ConfirmDialog` usage patterns.
- Consistent theme across the three dashboards (same components, only nav and content differ).
**Acceptance**
- [ ] Sidebar works at mobile, tablet, desktop
- [ ] Each role sees only its nav
- [ ] Tables stay usable on a 360px screen
**Commits**
1. `feat(dashboard): add responsive sidebar shell with role-based navigation`
2. `feat(dashboard): add header with profile section and breadcrumbs`
3. `feat(dashboard): add stat card, chart card, data table and filter bar components`

---

### M11: User (Buyer) dashboard
**Goal:** everything in `USECASE.md` UC-20 to UC-28 for `role=user`. Build the order components reusable, because the seller's **Purchases** pages reuse them.
**Tasks**
- **Overview** `/dashboard/user`: StatCards (Total Orders, Total Amount Spent, Wishlist Count) + recent orders table + recent reviews + optional spending chart, all from `GET /users/me/stats`.
- **My Orders** `/orders`: table (order id, listing title, amount, payment status badge, order status badge, date, View), status filter, pagination.
- **Order Details** `/orders/[id]`: listing info, seller info, amount, payment status, `OrderTimeline`, and the actions:
  - **Mark as Delivered** (only when `shipped`, with confirmation)
  - **Leave a Review** (only when `delivered` and no review) opens `ReviewDialog` (star rating 1–5 + comment)
  - **Cancel Order** (only `pending` + `unpaid`, with confirmation), **Pay now** if pending
  - **Download Receipt** (only when `paid`; optional endpoint)
- **My Reviews** `/reviews`: list of submitted reviews. No duplicate reviews (hide the review button once reviewed).
- **Wishlist** `/wishlist`: grid of saved listings with remove.
- **Payments** `/payments`: payment history table (transaction id, order, amount, method, status, date).
- **Profile** `/profile`: ProfileForm (name, image, phone, address); email read-only.
**Acceptance**
- [ ] Review button never appears for non-delivered orders or already-reviewed orders
- [ ] Every table has loading, empty and error states
- [ ] Status badges are consistent with `USECASE.md` colors
**Commits**
1. `feat(user-dashboard): add overview with stats, recent orders and reviews`
2. `feat(user-dashboard): add orders list and order details with timeline`
3. `feat(user-dashboard): add mark delivered, cancel order and review flow`
4. `feat(user-dashboard): add reviews, wishlist and payment history pages`
5. `feat(user-dashboard): add profile management`

---

### M12: Become a Seller
**Goal:** the upgrade flow (UC-08, UC-09).
**Tasks**
- `/dashboard/user/become-seller` and public `/become-seller` (guest → login → back; seller/admin → their dashboard).
- Load `GET /seller-applications/my`:
  - none → **SellerApplicationForm** (businessName, businessDescription, NID/document image upload → `nidOrDocument` URL), submit `POST /seller-applications`.
  - `pending` → status card "Under review" (read-only summary).
  - `rejected` → show the admin note and a **Re-apply** button (opens the form).
  - `approved` → refresh the session (`disableCookieCache`) and redirect to `/dashboard/seller`.
- The same form is reused by the seller status gate in M13 (sellers who registered with "I want to Sell").
**Acceptance**
- [ ] Application stored with `status=pending`
- [ ] Cannot submit a second pending application
- [ ] Rejection and approval are both reflected on reload
**Commits**
1. `feat(seller-application): add become-a-seller form with document upload`
2. `feat(seller-application): show application status and redirect when approved`

---

### M13: Seller dashboard
**Goal:** UC-30 to UC-38. Only `sellerStatus=approved` sees the real dashboard.
**Tasks**
- **SellerGate** in `dashboard/seller/layout.tsx`: if `sellerStatus !== "approved"` render a status page instead of the dashboard: `pending` → "Application under review"; no application yet → embed **SellerApplicationForm**; `rejected` → reason and re-apply. Pending sellers must not see seller-only pages.
- **Overview** `/dashboard/seller`: StatCards (Total Listings split into active/pending/sold, Orders Received, Total Sales Revenue, Pending Shipments), monthly revenue chart, listing-status distribution chart, recent orders. Data from `GET /seller/stats`.
- **My Listings** `/listings`: table (thumbnail, title, price, status badge, views, created date, Edit, Delete) with search + status filter + pagination. Delete uses `ConfirmDialog` with the note "Existing orders will not be affected."
- **Create Listing** `/listings/create`: **ListingForm** (title, description, category from API, condition, price, location, images 1–5). Validate everything (section 7.4). On success toast "Submitted for admin approval" and go to My Listings. Status is `pending`.
- **Edit Listing** `/listings/[id]/edit`: prefilled; if the API returns `LISTING_HAS_ORDERS`, lock price, category and condition with an explanatory banner while still allowing description and images. Editing an approved listing may return it to `pending`: show that notice.
- **My Sales** `/sales`: table (buyer name, phone, shipping address, amount, payment status, order status). Actions: **Mark as Shipped** (when `confirmed`), **Mark as Delivered** (when `shipped`), both with confirmation.
- **My Purchases** `/purchases` and `/purchases/[id]`: reuse the M11 order components (the seller as a buyer).
- **Payments** `/payments`: payment history.
- **Profile** `/profile`: business name, business description, contact info, profile image.
**Acceptance**
- [ ] A pending seller cannot reach `/dashboard/seller/listings/create` (gate shows status)
- [ ] Listings are created as `pending`
- [ ] Delete of a listing with orders does not break any order page
- [ ] Sales actions follow the allowed transitions only
**Commits**
1. `feat(seller): add seller status gate for pending and rejected sellers`
2. `feat(seller): add seller overview with stats and charts`
3. `feat(seller): add listings table with edit and delete confirmation`
4. `feat(seller): add create and edit listing forms with image upload`
5. `feat(seller): add sales management with ship and deliver actions`
6. `feat(seller): add purchases, payment history and business profile`

---

### M14: Admin dashboard
**Goal:** UC-40 to UC-47. Build and commit each sub-page separately.

**14a Overview** `/dashboard/admin`: StatCards (Total Users, Total Sellers pending+approved, Total Listings active/pending/sold, Total Orders, Total Revenue), charts: monthly listing trend, monthly order trend, listing status distribution, popular categories, seller application approval trend. All from `GET /admin/stats`.
**14b Users** `/users`: search by name or email, role filter, table with Ban/Unban (confirm) and **Promote to Seller** (confirm), `/users/[id]` detail with their orders.
**14c Sellers** `/sellers`: filter by `sellerStatus` (pending/approved/rejected), table, **Review application** dialog (business info, document image preview, note field, **Approve** / **Reject**), Suspend/Unsuspend (confirm), seller detail view (listings and sales).
**14d Listings** `/listings`: search, filters (status, category), sort, table with thumbnail; **Approve**, **Reject** (with optional note), **Feature/Unfeature** toggle, **Remove** (confirm).
**14e Categories** `/categories`: full CRUD (name, description, image, isActive) in a dialog form; delete blocked with a friendly message when the API returns `409`.
**14f Orders** `/orders`: search by order id or user, filters (status, payment status, date range), details drawer, **Refund** (confirm).
**14g Transactions** `/transactions`: table (transaction id, order id, buyer, seller, amount, method, status), total revenue card, filters.
**14h Reviews** `/reviews`: table and **Remove** (confirm) for abusive reviews.

**Acceptance**
- [ ] Every list has loading, empty and error states and server-side pagination
- [ ] Every destructive action asks for confirmation
- [ ] Approving a seller or listing triggers a visible toast and the data refreshes
**Commits**
1. `feat(admin): add overview dashboard with aggregation-based charts`
2. `feat(admin): add user management with ban and promote actions`
3. `feat(admin): add seller management and application review`
4. `feat(admin): add listing moderation with approve, reject and feature`
5. `feat(admin): add category CRUD with deletion guard`
6. `feat(admin): add order management with refund handling`
7. `feat(admin): add transactions and revenue monitoring`
8. `feat(admin): add review moderation`

---

### M15: Notifications
**Goal:** UC-28, UC-50 on the UI side.
**Tasks**
- `NotificationBell` in the dashboard header and the navbar (authenticated): unread count badge, `Popover` with the latest 10, "Mark all as read", item click marks read and navigates to `link`.
- Poll `GET /notifications` every 30 seconds (`refetchInterval`). When a new unread id appears, show a toast.
- Full pages `/dashboard/{user|seller|admin}/notifications` with pagination.
- Display order status updates in dashboards (badges already reflect them; invalidate order queries on notification receipt).
- Types to render: `listing_approved`, `listing_rejected`, `seller_approved`, `seller_rejected`, `order_placed`, `payment_success`, `order_shipped`, `order_delivered`, `review_received`, `refund_processed` (icon per type).
**Acceptance**
- [ ] Seller sees "order placed", buyer sees "payment successful" after a purchase
- [ ] Approving or rejecting an application or listing notifies the owner
**Commits**
1. `feat(notifications): add notification bell with polling and unread badge`
2. `feat(notifications): add notification pages and toast on new events`

---

### M16: AI Shopping Assistant (Challenge 1)
**Goal:** "Bechedaw Assistant" chat. All AI calls go through the backend; the frontend has **no AI key**.
**Tasks**
- `AssistantWidget` mounted in the root layout: floating orange round button (bottom-right), opens a `Sheet` (full-width on mobile, 420px on desktop).
- Header: Bechedaw Assistant + small "AI" mono tag + clear chat button.
- Welcome message + **suggested prompts** (chips): "Used iPhone under 30,000 BDT in Dhaka", "How do payments work?", "How do I become a seller?", "What does 'like-new' mean?".
- Message list in `ScrollArea` with auto-scroll. User bubbles Graphite, assistant bubbles Bone-50 with a border.
- On send: append the user message, show a **typing indicator** (three animated dots) and disable input, `POST /ai/chat { message, history: last 10 }`. Render `reply` plus `listings[]` as compact `ListingMiniCard`s (image, title, price, condition, location, link to the details page). **Render only listings returned by the backend. Never invent any.**
- Errors: network/5xx shows an inline error bubble with **Retry**; `429` shows "Too many requests, please wait a moment."
- Persist the conversation in `sessionStorage` (UI convenience only, wrapped in try/catch).
**Acceptance**
- [ ] No AI key in client code, network calls go only to `NEXT_PUBLIC_API_URL`
- [ ] Loading indicator and error handling visible
- [ ] Recommended listing links open the real listing page
**Commits**
1. `feat(ai): add floating assistant widget with chat interface`
2. `feat(ai): connect assistant to backend with suggestions, listing cards and error handling`

---

### M17: About, Contact & Terms
**Tasks**
- **About Us:** mission, how the community stays safe (verification, moderation, secure payments), values with the big-numeral motif, CTA.
- **Contact:** ContactForm (name, email, subject, message) validated with Zod, `POST /contact` (if the endpoint is unavailable, show a success toast without crashing), contact info card, optional embedded map link.
- **Terms:** structured sections (accounts, listings, payments and refunds, reviews, prohibited items). Add a Privacy section if time allows.
**Commits**
1. `feat(pages): add about us page`
2. `feat(pages): add contact page with validated form`
3. `feat(pages): add terms and conditions page`

---

### M18: Polish, responsiveness, accessibility, SEO
**Tasks**
- Delete the `/design` page.
- Test every page at **360 / 768 / 1024 / 1440**. Fix overflow, equal-height cards, table scrolling.
- Accessibility: visible focus ring, labels on all inputs, `aria-label` on icon buttons, alt text on every image, keyboard navigation for dialogs and menus.
- Performance: `next/image` `sizes`, `priority` only on the hero image, dynamic import for charts and the assistant.
- SEO: metadata per page, favicon (orange `B` mark), Open Graph image.
- Consistency pass: button variants, radius, shadows, spacing, headings, orange ratio check.
- Optional extras (no marks): PDF receipt download, price-drop wishlist notification UI.
**Commits**
1. `refactor: remove design preview page and clean up unused code`
2. `fix(ui): responsive and equal-height card fixes across pages`
3. `feat(a11y): improve focus states, labels and keyboard navigation`
4. `feat(seo): add metadata, favicon and open graph assets`

---

### M19: Deployment & final README
**Tasks**
- Deploy on Vercel. Set all env vars in the Vercel dashboard. `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` = the production URL. `NEXT_PUBLIC_API_URL` = the deployed server.
- Better Auth `trustedOrigins` includes the production URL. Google OAuth redirect URI updated (if enabled).
- The server's CORS allows the production client origin; the server fetches JWKS from `<client>/api/auth/jwks`.
- Stripe: success and cancel URLs point to the deployed server and client.
- Verify the **Deployment Checklist** (section 12).
- Replace this README's placeholders with the real live URL and repository links; add the final "Submission README" content (section 13).
**Commits**
1. `chore: production configuration and environment updates`
2. `docs: finalize README with live url, credentials and packages`

---

## 11. Commit policy

- Conventional Commits: `feat`, `fix`, `chore`, `refactor`, `docs`, `style`, `test`.
- Lowercase, imperative, specific. Bad: `update`. Good: `feat(listings): add price range filter to browse page`.
- Run `git rev-list --count HEAD` at the end: it must be **20 or more** (this plan produces about 55).

## 12. Deployment checklist (a failure here means a score of 0)

- [ ] Live link loads without errors on first landing
- [ ] No CORS, 404 or 504 errors in the console for any role
- [ ] Refreshing **any** route works (public, dashboard, nested, dynamic)
- [ ] Logged-in users are **not** redirected to login when refreshing a private route
- [ ] Login/logout/registration work in production for **user, seller (pending and approved) and admin**
- [ ] Seller application approval flow works end to end
- [ ] Listing creation → admin approval → visible on the marketplace
- [ ] Stripe test payment completes in production; order becomes `confirmed` + `paid`
- [ ] Seller ships → buyer delivers → buyer reviews; a second review is blocked
- [ ] AI assistant answers using real listings only
- [ ] No secret appears in the repository or the browser bundle
- [ ] Footer uses the X logo; palette ratio holds; all cards equal height

## 13. Submission README template (use this content in the final README)

```md
# Bechedaw.com
Community Buy & Sell Marketplace for pre-owned goods.

## Purpose
Replaces unverified social-media buy/sell groups with a verified, moderated, searchable marketplace with secure payments and an AI shopping assistant.

## Live URL
https://<your-domain>

## Key Features
- Role-based access (Admin, User, Seller) with Better Auth + JWT
- Seller verification and listing moderation
- Backend search, filter, sort and pagination
- Stripe payments verified on the server
- Orders, reviews, wishlist, notifications
- Aggregation-based analytics dashboards
- AI shopping assistant (Gemini via backend)

## Test Credentials
| Role | Email | Password |
|---|---|---|
| Admin | <email> | <password> |
| Seller (approved) | <email> | <password> |
| User | <email> | <password> |

## NPM Packages
next, react, typescript, tailwindcss, shadcn/ui (radix-ui), better-auth, mongodb, axios,
@tanstack/react-query, react-hook-form, zod, @hookform/resolvers, motion, date-fns,
lucide-react, react-icons, sonner, recharts (via shadcn chart)

## Run Locally
npm install → copy .env.example to .env.local → fill values → npm run dev
```

---

**END. Start with M0. Do not skip ahead.**
