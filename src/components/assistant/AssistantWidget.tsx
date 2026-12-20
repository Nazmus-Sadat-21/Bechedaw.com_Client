"use client"

import * as React from "react"
import axios from "axios"
import { Bot, RotateCcw, Send, Trash2 } from "lucide-react"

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
  SheetTrigger,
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

export function AssistantWidget() {
  const [open, setOpen] = React.useState(false)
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
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            size="icon-lg"
            aria-label="Open Bechedaw Assistant"
            className="fixed right-4 bottom-4 z-40 size-14 rounded-full bg-ignition text-white shadow-lg hover:bg-ignition/90"
          />
        }
      >
        <Bot className="size-6" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-105">
        <SheetHeader className="border-b border-bone-200">
          <SheetTitle className="flex items-center gap-2 pr-10">
            Bechedaw Assistant
            <span className="mono-label border border-graphite px-1.5 py-0.5 text-[10px]">AI</span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={clear}
              disabled={messages.length === 0}
              aria-label="Clear chat"
              className="ml-auto"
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
                    className="border border-bone-200 bg-bone-50 px-3 py-1.5 text-left text-xs font-semibold hover:border-graphite"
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
                className="flex w-fit gap-1 border border-bone-200 bg-bone-50 px-3 py-3"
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
          className="flex gap-2 border-t border-bone-200 p-3"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Ask about listings or the platform"
            maxLength={500}
            aria-label="Message"
          />
          <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send">
            <Send aria-hidden="true" />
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
        "max-w-[85%] px-3 py-2 text-sm whitespace-pre-wrap",
        role === "user"
          ? "self-end bg-graphite text-bone-50"
          : "border border-bone-200 bg-bone-50 text-graphite",
        error && "border-destructive text-destructive"
      )}
    >
      {children}
    </p>
  )
}
