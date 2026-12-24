"use client"

import * as React from "react"
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles } from "lucide-react"

import { Barcode } from "@/components/shared/Barcode"

const STAGES = [
  { icon: Sparkles, label: "Warming up the marketplace" },
  { icon: BadgeCheck, label: "Checking verified sellers" },
  { icon: ShieldCheck, label: "Securing every payment" },
] as const

const DURATION_MS = 2300
const EXIT_MS = 700
const INTRO_KEY = "bechedaw:intro-seen"

/** First-visit curtain: a swinging Bechedaw shop tag with staged trust signals. */
export function IntroLoader() {
  const [progress, setProgress] = React.useState(0)
  const [exiting, setExiting] = React.useState(false)
  const [done, setDone] = React.useState(false)

  const finish = React.useCallback(() => {
    setProgress(100)
    setExiting(true)
    try {
      sessionStorage.setItem(INTRO_KEY, "1")
    } catch {
      // Storage unavailable — intro simply replays next load.
    }
  }, [])

  React.useEffect(() => {
    if (document.documentElement.dataset.intro === "seen") {
      const t = window.setTimeout(() => setDone(true), 0)
      return () => window.clearTimeout(t)
    }

    const started = performance.now()
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(((performance.now() - started) / DURATION_MS) * 100))
      setProgress(next)
      if (next >= 100) {
        window.clearInterval(timer)
        setExiting(true)
        try {
          sessionStorage.setItem(INTRO_KEY, "1")
        } catch {
          // ignore
        }
      }
    }, 30)

    return () => window.clearInterval(timer)
  }, [])

  React.useEffect(() => {
    if (!exiting) return
    const t = window.setTimeout(() => setDone(true), EXIT_MS)
    return () => window.clearTimeout(t)
  }, [exiting])

  React.useEffect(() => {
    if (done) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [done])

  if (done) return null

  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor((progress / 100) * STAGES.length))]
  const StageIcon = stage.icon

  return (
    <div
      data-intro-loader
      data-exit={exiting ? "true" : undefined}
      role="status"
      aria-live="polite"
      aria-label="Loading Bechedaw marketplace"
      className="intro-curtain fixed inset-0 z-[200] flex flex-col items-center justify-between overflow-hidden bg-ink px-5 py-7 text-paper sm:px-10"
    >
      <div aria-hidden="true" className="intro-glow pointer-events-none absolute -top-48 -right-32 size-[34rem] rounded-full" />
      <div aria-hidden="true" className="intro-glow-2 pointer-events-none absolute -bottom-56 -left-36 size-[36rem] rounded-full" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,var(--paper)_1px,transparent_1px),linear-gradient(to_bottom,var(--paper)_1px,transparent_1px)] [background-size:64px_64px]"
      />

      <div className="relative z-10 flex w-full max-w-6xl items-center justify-between mono-label text-paper/55">
        <span className="flex items-center gap-2">
          <span className="intro-pulse size-2 rounded-full bg-ignition" />
          bechedaw.com
        </span>
        <span className="hidden sm:inline">SECOND-HAND, FIRST-CLASS</span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 text-center sm:gap-10">
        <div className="intro-rise relative flex flex-col items-center">
          <div className="intro-swing relative flex flex-col items-center">
            <span aria-hidden="true" className="intro-string" />
            <div className="hang-tag relative flex w-52 flex-col items-center gap-2.5 overflow-hidden bg-paper px-7 pt-9 pb-7 text-ink shadow-[0_24px_60px_-12px_rgb(0_0_0/0.65)] sm:w-60">
              <span aria-hidden="true" className="intro-shimmer pointer-events-none absolute inset-0" />
              <span className="font-display text-4xl font-black leading-none tracking-[-0.06em] sm:text-5xl">
                B<span className="text-ignition">.</span>
              </span>
              <span className="font-display text-lg font-black tracking-[-0.04em] sm:text-xl">
                bechedaw<span className="text-ink/50">.com</span>
              </span>
              <span className="mono-label text-[8px] text-ink/60">GIVE GOOD THINGS A SECOND LIFE</span>
              <Barcode className="mt-1 h-7 opacity-80" />
            </div>
            <span className="intro-stamp absolute -right-5 bottom-7 rotate-12 rounded-full bg-ignition px-2.5 py-1 mono-label text-[9px] text-ink shadow-lg">
              2ND LIFE
            </span>
          </div>
        </div>

        <div className="intro-rise flex flex-col items-center gap-3 [animation-delay:120ms]">
          <h2 className="display-wide text-[2rem] text-paper sm:text-5xl">
            Give good things <span className="text-ignition">a second life.</span>
          </h2>
          <p className="flex h-6 items-center gap-2 text-sm text-paper/70">
            <StageIcon className="size-4 text-ignition" aria-hidden="true" />
            <span key={stage.label} className="intro-stage">
              {stage.label}
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 flex w-full max-w-6xl flex-col gap-2.5">
        <div className="flex items-end justify-between mono-label text-paper/55">
          <span>Loading the marketplace</span>
          <span className="font-display text-lg font-black text-paper tabular-nums">{progress}%</span>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-paper/15">
          <div
            className="h-full rounded-full bg-ignition shadow-[0_0_16px_var(--ignition)]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={finish}
            className="mono-label flex items-center gap-1.5 text-paper/50 transition-colors hover:text-ignition"
          >
            Skip <ArrowRight className="size-3" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
