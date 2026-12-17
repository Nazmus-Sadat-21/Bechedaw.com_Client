import type { ReactNode } from "react"

import { Logo } from "@/components/shared/Logo"

interface StatusPageProps {
  code: string
  title: string
  message: string
  actions: ReactNode
}

export function StatusPage({ code, title, message, actions }: StatusPageProps) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden bg-bone px-4 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-ignition/20"
      />
      <Logo />
      <p className="font-display text-8xl leading-none font-black tracking-[-0.06em] text-graphite md:text-9xl">
        {code}
      </p>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-2xl font-black tracking-[-0.03em] text-graphite">
          {title}
        </h1>
        <p className="max-w-md text-graphite-muted">{message}</p>
      </div>
      <div className="relative flex flex-wrap justify-center gap-3">{actions}</div>
    </main>
  )
}
