"use client"

import * as React from "react"
import axios from "axios"
import {
  ArrowUp,
  ArrowUpRight,
  BadgeCheck,
  CreditCard,
  RotateCcw,
  Search,
  Sparkles,
  Store,
  Trash2,
} from "lucide-react"

import { ListingMiniCard, type AssistantListing } from "@/components/assistant/ListingMiniCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  listings?: AssistantListing[]
  error?: boolean
}

const STORAGE_KEY = "bechedaw:assistant"
const WELCOME =
  "Hi! I'm the Bechedaw Assistant. Ask me to find listings, or how buying, selling and payments work."
const SUGGESTIONS = [
  { label: "Used iPhone under 30,000 BDT in Dhaka", icon: Search },
  { label: "How do payments work?", icon: CreditCard },
  { label: "How do I become a seller?", icon: Store },
  { label: "What does 'like-new' mean?", icon: BadgeCheck },
]

const uid = () => Math.random().toString(36).slice(2)

function loadMessages(): ChatMessage[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as ChatMessage[]) : []
  } catch {
    return []
  }
}

function errorText(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 429) {
    return "Too many requests, please wait a moment."
  }
  return "Something went wrong reaching the assistant."
}

function AssistantAvatar({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-xl bg-ignition text-ink shadow-sm",
        className
      )}
    >
      <Sparkles className="size-3.5" aria-hidden="true" />
    </span>
  )
}

export function AssistantWidget({
  open,
  onOpenChange,
}: {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const isOpen = open ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [hydrated, setHydrated] = React.useState(false)
  const bottomRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setMessages(loadMessages())
    setHydrated(true)
  }, [])

  React.useEffect(() => {
    if (!hydrated) return
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch {
      // storage is a UI convenience only
    }
  }, [messages, hydrated])

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" })
  }, [messages, loading, open])

  async function request(history: ChatMessage[], message: string) {
    setLoading(true)
    try {
      const { data } = await api.post("/ai/chat", {
        message,
        history: history
          .filter((m) => !m.error)
          .slice(-10)
          .filter((m) => m.content.trim())
          .map(({ role, content }) => ({ role, content: content.slice(0, 500) })),
      })
      const body = (data?.data ?? data) as { reply?: string; listings?: AssistantListing[] }
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          content: body.reply ?? "",
          listings: Array.isArray(body.listings) ? body.listings : [],
        },
      ])
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { id: uid(), role: "assistant", content: errorText(error), error: true },
      ])
    } finally {
      setLoading(false)
    }
  }

  function send(text: string) {
    const message = text.trim()
    if (!message || loading) return
    const history = messages
    setMessages([...history, { id: uid(), role: "user", content: message }])
    setInput("")
    void request(history, message)
  }

  function retry() {
    const last = messages.at(-1)
    if (!last?.error || loading) return
    const rest = messages.slice(0, -1)
    const lastUser = [...rest].reverse().find((m) => m.role === "user")
    if (!lastUser) return
    const idx = rest.lastIndexOf(lastUser)
    setMessages(rest)
    void request(rest.slice(0, idx), lastUser.content)
  }

  function clear() {
    setMessages([])
    setInput("")
  }

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="gap-0 overflow-hidden border-0 bg-bone p-0 data-[side=right]:w-full sm:rounded-[1.75rem] sm:border sm:border-bone-300 sm:shadow-2xl data-[side=right]:sm:inset-y-4 data-[side=right]:sm:right-4 data-[side=right]:sm:h-auto data-[side=right]:sm:max-w-105 [&>[data-slot=sheet-close]]:top-5 [&>[data-slot=sheet-close]]:right-4 [&>[data-slot=sheet-close]]:size-9 [&>[data-slot=sheet-close]]:rounded-full [&>[data-slot=sheet-close]]:bg-paper/10 [&>[data-slot=sheet-close]]:text-paper [&>[data-slot=sheet-close]]:shadow-none [&>[data-slot=sheet-close]]:hover:bg-paper/20 [&>[data-slot=sheet-close]]:hover:text-paper"
      >
        <SheetHeader className="assistant-header gap-0 p-5 text-paper">
          <SheetTitle className="flex items-center gap-3 pr-10 text-paper">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-ignition text-ink shadow-[0_8px_20px_-8px_rgba(255,90,31,0.9)] ring-1 ring-paper/15">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-display text-lg leading-tight font-extrabold">
                Bechedaw Assistant
                <span className="inline-flex items-center gap-1 rounded-full bg-paper/10 px-2 py-0.5 font-sans text-[0.65rem] font-semibold tracking-normal text-paper/90 ring-1 ring-paper/15">
                  <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                  Online
                </span>
              </span>
              <span className="mt-0.5 block font-sans text-xs font-normal tracking-normal text-paper/70">
                AI help with listings and orders
              </span>
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={clear}
              disabled={messages.length === 0}
              aria-label="Clear chat"
              className="ml-auto mr-1 rounded-full bg-paper/10 text-paper shadow-none hover:bg-paper/20 hover:text-paper"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </SheetTitle>
          <SheetDescription className="sr-only">
            Chat with the AI shopping assistant
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-4 p-4">
            <Bubble role="assistant">{WELCOME}</Bubble>
            {messages.length === 0 && (
              <div className="flex flex-col gap-2 pl-9">
                <p className="mono-label text-graphite-muted">Try asking</p>
                {SUGGESTIONS.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => send(label)}
                    className="group/suggestion flex cursor-pointer items-center gap-3 rounded-2xl border border-bone-200 bg-bone-50 px-3 py-2.5 text-left text-sm font-medium text-graphite shadow-xs transition-all hover:-translate-y-0.5 hover:border-ignition hover:bg-ignition-100/50 hover:shadow-brand focus-visible:ring-2 focus-visible:ring-ignition motion-reduce:transition-none"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-bone-200 text-graphite transition-colors group-hover/suggestion:bg-ignition group-hover/suggestion:text-ink">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1 leading-snug">{label}</span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-graphite-muted transition-all group-hover/suggestion:translate-x-0.5 group-hover/suggestion:-translate-y-0.5 group-hover/suggestion:text-ignition"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div key={m.id} className="flex flex-col gap-2">
                <Bubble role={m.role} error={m.error}>
                  {m.content}
                </Bubble>
                {m.listings?.length ? (
                  <div className="flex flex-col gap-2 pl-9">
                    {m.listings.map((l) => <ListingMiniCard key={l.id} listing={l} />)}
                  </div>
                ) : null}
                {m.error && i === messages.length - 1 && !m.content.startsWith("Too many") && (
                  <div className="pl-9">
                    <Button variant="outline" size="sm" onClick={retry} className="rounded-full">
                      <RotateCcw aria-hidden="true" /> Retry
                    </Button>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-end gap-2" role="status" aria-label="Assistant is typing">
                <AssistantAvatar />
                <div className="flex w-fit items-center gap-2.5 rounded-2xl rounded-bl-sm border border-bone-200 bg-bone-50 px-4 py-3 shadow-sm">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="size-1.5 animate-bounce rounded-full bg-ignition"
                        style={{ animationDelay: `${d * 150}ms` }}
                      />
                    ))}
                  </span>
                  <span className="text-xs font-medium text-graphite-muted">Thinking…</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        <div className="px-3 pb-3">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-end gap-2 rounded-3xl border border-bone-300 bg-bone-50 p-2 shadow-brand transition-all focus-within:border-ignition focus-within:ring-2 focus-within:ring-ignition/30"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask about listings or the platform"
              maxLength={500}
              aria-label="Message"
              className="h-11 flex-1 border-0 bg-transparent px-3 shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="size-11 shrink-0 rounded-2xl shadow-none transition-transform hover:scale-105 disabled:hover:scale-100 motion-reduce:transition-none"
            >
              <ArrowUp className="size-5" aria-hidden="true" />
            </Button>
          </form>
          <p className="mt-2 text-center text-[11px] text-graphite-muted">
            Answers are AI-generated — double-check listing details before buying.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function Bubble({
  role,
  error,
  children,
}: {
  role: "user" | "assistant"
  error?: boolean
  children: React.ReactNode
}) {
  const isUser = role === "user"
  return (
    <div className={cn("flex items-end gap-2", isUser ? "justify-end" : "justify-start")}>
      {!isUser ? <AssistantAvatar /> : null}
      <p
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap",
          isUser
            ? "rounded-br-sm bg-ignition font-medium text-ink shadow-[0_8px_20px_-10px_rgba(255,90,31,0.8)]"
            : "rounded-bl-sm border border-bone-200 bg-bone-50 text-graphite shadow-sm",
          error && "border-danger/50 bg-danger/5 text-danger"
        )}
      >
        {children}
      </p>
    </div>
  )
}
