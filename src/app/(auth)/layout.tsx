import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { BackButton } from "@/components/auth/BackButton"
import { Logo } from "@/components/shared/Logo"
import { auth } from "@/lib/auth"
import { roleHome } from "@/lib/auth-redirect"

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) {
    const role = (session.user as { role?: string }).role
    redirect(roleHome(role))
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-graphite p-12 text-bone lg:flex">
        <div className="inline-flex items-center gap-2">
          <Logo compact />
          <span className="font-display text-xl font-black tracking-[-0.04em]">
            bechedaw<span className="text-bone/60">.com</span>
          </span>
        </div>
        <div className="relative z-10 flex flex-col gap-4">
          <p className="font-mono text-xs uppercase tracking-widest text-ignition">
            Verified. Moderated. Secure.
          </p>
          <h2 className="font-display text-5xl leading-[0.95] font-black tracking-[-0.04em]">
            Give good things a second life.
          </h2>
          <p className="max-w-md text-bone/70">
            Buy and sell pre-owned goods with verified sellers, moderated
            listings and secure payments.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-ignition/90"
        />
        <p className="relative z-10 font-mono text-xs text-bone/50">
          &copy; {new Date().getFullYear()} bechedaw.com
        </p>
      </aside>
      <section className="flex flex-col bg-bone px-4 py-8 md:px-10">
        <div className="mb-8 flex items-center justify-between">
          <BackButton />
          <div className="lg:hidden">
            <Logo />
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
          {children}
        </div>
      </section>
    </main>
  )
}
