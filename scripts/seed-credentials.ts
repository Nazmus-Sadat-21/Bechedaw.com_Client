/**
 * Gives the demo users (created by the server's `npm run dummy`) a Better Auth
 * email/password credential so they can log in. Idempotent.
 * Run: npx tsx --env-file=.env scripts/seed-credentials.ts
 */
import { MongoClient } from "mongodb"

import { auth } from "../src/lib/auth"

const demo = (["ADMIN", "SELLER", "USER"] as const).map((r) => ({
  email: process.env[`NEXT_PUBLIC_DEMO_${r}_EMAIL`],
  password: process.env[`NEXT_PUBLIC_DEMO_${r}_PASSWORD`],
}))

async function main() {
  const ctx = await auth.$context
  const client = new MongoClient(process.env.MONGODB_URI ?? "mongodb://localhost:27017")
  const users = client.db(process.env.MONGODB_DB ?? "bechedaw").collection("users")

  for (const { email, password } of demo) {
    if (!email || !password) continue
    const user = await users.findOne({ email })
    if (!user) {
      console.log(`skip ${email}: user not found (run "npm run dummy" in the server first)`)
      continue
    }
    const userId = String(user._id)
    const hash = await ctx.password.hash(password)
    const accounts = await ctx.internalAdapter.findAccounts(userId)
    if (accounts.some((a) => a.providerId === "credential")) {
      await ctx.internalAdapter.updatePassword(userId, hash)
      console.log(`updated password for ${email}`)
    } else {
      await ctx.internalAdapter.linkAccount({ userId, providerId: "credential", accountId: userId, password: hash })
      console.log(`created credential for ${email}`)
    }
    await users.updateOne({ _id: user._id }, { $set: { emailVerified: true } })
  }
  await client.close()
  process.exit(0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
