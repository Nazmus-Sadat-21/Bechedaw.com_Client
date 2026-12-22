"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { Barcode } from "@/components/shared/Barcode"
import { cn } from "@/lib/utils"
import type { Role } from "@/types"

const roleLabels: Record<Role, string> = { user: "Buyer", seller: "Seller", admin: "Admin" }

interface HangTagProps {
  tone: "orange" | "paper"
  /** Changing this value makes the tag swing again. */
  swingKey: string
  children: React.ReactNode
}

/** A shop tag on a string. It swings once when it appears or changes. */
export function HangTag({ tone, swingKey, children }: HangTagProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      key={swingKey}
      className="flex w-72 origin-top flex-col items-center"
      initial={{ rotate: reduceMotion ? 3 : 16 }}
      animate={{ rotate: 3 }}
      transition={{ type: "spring", stiffness: 45, damping: 4 }}
    >
      <span aria-hidden="true" className="-mb-8 h-28 w-0.5 bg-paper/80 lg:h-[clamp(5rem,14vh,9rem)]" />
      <div className="drop-shadow-2xl">
        <div
          className={cn(
            "hang-tag flex h-80 w-72 flex-col px-7 pt-16 pb-6 text-ink",
            tone === "orange" ? "bg-ignition" : "bg-paper"
          )}
        >
          {children}
          <Barcode className="mt-auto" />
        </div>
      </div>
    </motion.div>
  )
}

/** The visitor's own tag, filled in as they complete the sign-up form. */
export function MemberTag({
  name,
  image,
  role,
}: {
  name: string
  image?: string
  role: Role
}) {
  const shownName = name.trim() || "Your name"

  return (
    <HangTag tone={role === "user" ? "paper" : "orange"} swingKey={role}>
      <span className="flex size-20 items-center justify-center overflow-hidden rounded-2xl bg-ink font-display text-2xl font-extrabold text-paper">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="size-full object-cover" />
        ) : (
          shownName.charAt(0).toUpperCase()
        )}
      </span>
      <span className="display-wide mt-3 line-clamp-2 text-2xl break-words">{shownName}</span>
      <span className="mt-2 text-base font-semibold">{roleLabels[role]} at Bechedaw</span>
    </HangTag>
  )
}

export function WelcomeTag() {
  return (
    <HangTag tone="orange" swingKey="welcome">
      <span className="display-wide text-[2.6rem]">Good to see you again.</span>
    </HangTag>
  )
}
