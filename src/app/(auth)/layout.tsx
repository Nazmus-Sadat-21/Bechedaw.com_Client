import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { BadgeCheck, ShieldCheck, Wallet } from "lucide-react"

import { BackButton } from "@/components/auth/BackButton"
import { Logo } from "@/components/shared/Logo"
import { auth } from "@/lib/auth"
import { roleHome } from "@/lib/auth-redirect"

const perks = [
  { icon: BadgeCheck, text: "Every seller is verified before they can list" },
  { icon: ShieldCheck, text: "Listings are moderated by our team" },
  { icon: Wallet, text: "Secure Stripe payments on every order" },
]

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
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-paper lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(var(--paper)_1px,transparent_1px)] [background-size:22px_22px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -bottom-28 size-[26rem] rounded-full bg-ignition"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 bottom-40 size-24 rounded-full border-2 border-ignition"
        />
        <div className="relative z-10">
          <Logo tone="light" />
        </div>
        <div className="relative z-10 flex max-w-md flex-col gap-6">
          <p className="font-mono text-xs tracking-widest text-ignition uppercase">
            Verified · Moderated · Secure
          </p>
          <h2 className="font-display text-5xl leading-[0.98] font-black tracking-[-0.04em] text-paper xl:text-6xl">
            Give good things a second life.
          </h2>
          <p className="text-base leading-relaxed text-paper/70">
            Buy and sell pre-owned goods with people you can trust.
          </p>
          <ul className="flex flex-col gap-3">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-paper/85">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-paper/10">
                  <Icon className="size-4 text-ignition" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 font-mono text-xs text-paper/50">
          &copy; {new Date().getFullYear()} bechedaw.com
        </p>
      </aside>

      <main className="flex flex-col bg-background px-4 py-6 sm:px-8 md:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <BackButton />
          <div className="lg:hidden">
            <Logo />
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8 sm:py-12">
          {children}
        </div>
      </main>
    </div>
  )
}
