"use client"

import * as React from "react"
import axios from "axios"
import { ArrowUp, RotateCcw, Sparkles, Trash2 } from "lucide-react"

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
  "Used iPhone under 30,000 BDT in Dhaka",
  "How do payments work?",
  "How do I become a seller?",
  "What does 'like-new' mean?",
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
      <SheetContent side="right" className="gap-0 overflow-hidden border-bone-300 data-[side=right]:w-full sm:rounded-[1.75rem] sm:border data-[side=right]:sm:inset-y-4 data-[side=right]:sm:right-4 data-[side=right]:sm:h-auto data-[side=right]:sm:max-w-105 [&>[data-slot=sheet-close]]:top-5 [&>[data-slot=sheet-close]]:right-4 [&>[data-slot=sheet-close]]:text-paper [&>[data-slot=sheet-close]]:shadow-none [&>[data-slot=sheet-close]]:hover:bg-ink-600">
        <SheetHeader className="bg-ink p-4 text-paper">
          <SheetTitle className="flex items-center gap-3 pr-10 text-paper">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-ignition text-ink">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-lg leading-tight font-extrabold">Bechedaw Assistant</span>
              <span className="block font-sans text-xs font-normal tracking-normal text-paper/70">AI help with listings and orders</span>
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={clear}
              disabled={messages.length === 0}
              aria-label="Clear chat"
              className="ml-auto text-paper shadow-none hover:bg-ink-600"
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </SheetTitle>
          <SheetDescription className="sr-only">
            Chat with the AI shopping assistant
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-3 p-4">
            <Bubble role="assistant">{WELCOME}</Bubble>
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-bone-300 bg-bone-50 px-4 py-2 text-left text-sm font-medium transition-colors hover:border-ignition hover:bg-ignition-100"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div key={m.id} className="flex flex-col gap-2">
                <Bubble role={m.role} error={m.error}>
                  {m.content}
                </Bubble>
                {m.listings?.map((l) => <ListingMiniCard key={l.id} listing={l} />)}
                {m.error && i === messages.length - 1 && !m.content.startsWith("Too many") && (
                  <Button variant="outline" size="sm" onClick={retry} className="self-start">
                    <RotateCcw aria-hidden="true" /> Retry
                  </Button>
                )}
              </div>
            ))}
            {loading && (
              <div
                className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-bone-200 px-4 py-3.5"
                role="status"
                aria-label="Assistant is typing"
              >
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="size-1.5 animate-bounce rounded-full bg-graphite-muted"
                    style={{ animationDelay: `${d * 150}ms` }}
                  />
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </ScrollArea>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="m-3 flex items-center gap-2 rounded-full border border-bone-300 bg-bone-50 p-1.5 focus-within:border-ignition"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Ask about listings or the platform"
            maxLength={500}
            aria-label="Message"
            className="h-10 border-0 bg-transparent px-4 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send" className="rounded-full">
            <ArrowUp aria-hidden="true" />
          </Button>
        </form>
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
  return (
    <p
      className={cn(
        "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
        role === "user"
          ? "self-end rounded-br-md bg-ignition font-medium text-ink"
          : "rounded-bl-md bg-bone-200 text-graphite",
        error && "border border-destructive text-destructive"
      )}
    >
      {children}
    </p>
  )
}
