import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { hashPassword } from "better-auth/crypto"
import { nextCookies } from "better-auth/next-js"
import { jwt } from "better-auth/plugins"
import { APIError, createAuthMiddleware, getOAuthState } from "better-auth/api"
import { MongoClient, ObjectId } from "mongodb"

const mongoUri = process.env.MONGODB_URI ?? "mongodb://localhost:27017"
const client = new MongoClient(mongoUri)
const db = client.db(process.env.MONGODB_DB ?? "bechedaw")

type AdditionalUserFields = Record<string, unknown>

function validatePassword(password: string) {
  if (
    password.length < 6 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password)
  ) {
    throw new Error("Password must be at least 6 characters with uppercase and lowercase letters")
  }
  return password
}

export function isGoogleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
}

/**
 * During a Google sign-up the register page passes the chosen role through the OAuth
 * flow as `additionalData.signupRole`. It is client-supplied, so only "user" or "seller"
 * is accepted, and a seller still starts as "pending" like an email sign-up.
 */
async function oauthSignupRole(): Promise<"user" | "seller" | null> {
  try {
    const state = await getOAuthState<{ signupRole?: unknown }>()
    const role = state?.signupRole
    return role === "seller" || role === "user" ? role : null
  } catch {
    // Not inside an OAuth request (e.g. email sign-up).
    return null
  }
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"],
  database: mongodbAdapter(db, { client }),
  hooks: {
    // If the driver's first connection attempt fails, it keeps the closed topology and every later
    // query throws MongoTopologyClosedError until the serverless instance is recycled. An explicit
    // connect() opens a fresh topology in that case, and does nothing when already connected.
    before: createAuthMiddleware(async () => {
      await client.connect()
    }),
  },
  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", defaultValue: "user", input: true },
      sellerStatus: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
      businessName: { type: "string", required: false, input: false },
      businessDescription: { type: "string", required: false, input: false },
      isBanned: { type: "boolean", defaultValue: false, input: false },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    password: {
      hash: async (password) => hashPassword(validatePassword(password)),
    },
  },
  socialProviders: isGoogleConfigured()
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
          // Always let the user pick which Google account to use.
          prompt: "select_account",
        },
      }
    : undefined,
  account: {
    accountLinking: {
      enabled: true,
      // Google verifies emails, so an existing email/password account can be linked on first Google login.
      trustedProviders: ["google"],
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const fields = user as AdditionalUserFields
          const wantsSeller = fields.role === "seller" || (await oauthSignupRole()) === "seller"

          return {
            data: {
              ...user,
              role: wantsSeller ? "seller" : "user",
              sellerStatus: wantsSeller ? "pending" : undefined,
              isBanned: false,
            },
          }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const userId = ObjectId.isValid(session.userId)
            ? new ObjectId(session.userId)
            : session.userId
          const user = await db
            .collection("users")
            .findOne({ $or: [{ _id: userId as ObjectId }, { id: session.userId }] })
          if (user?.isBanned === true) {
            throw new APIError("FORBIDDEN", { message: "ACCOUNT_BANNED" })
          }
          return { data: session }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => {
          const fields = user as AdditionalUserFields
          return {
            id: user.id,
            email: user.email,
            role: fields.role ?? "user",
            sellerStatus: fields.sellerStatus ?? null,
            isBanned: Boolean(fields.isBanned),
          }
        },
      },
    }),
    nextCookies(),
  ],
})
