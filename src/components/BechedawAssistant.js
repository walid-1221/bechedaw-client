"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT } from "@/components/ListingCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const GREETING = {
  role: "assistant",
  content:
    "Hi! I'm Bechedaw Assistant. Tell me what you're looking for — or ask how buying, selling, payments and reviews work.",
};

const QUICK_PROMPTS = [
  "Find a phone under 600",
  "How do I sell an item?",
  "How do refunds work?",
  "How do reviews work?",
];

function RecommendedCards({ listings, onNavigate }) {
  if (!listings?.length) return null;
  return (
    <div className="mt-2.5 flex flex-col gap-2">
      {listings.map((listing) => (
        <Link
          key={listing.id}
          href={`/browse/${listing.id}`}
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-white p-2 transition hover:border-brand-600/40 hover:shadow-sm"
        >
          {listing.images?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={listing.images[0]} alt="" className="h-11 w-14 shrink-0 rounded-lg object-cover" />
          ) : (
            <span className="h-11 w-14 shrink-0 rounded-lg bg-brand-50" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-stone-900">
              {listing.title}
            </span>
            <span className="block text-xs capitalize text-stone-500">
              {listing.condition} · {listing.location || "Location n/a"}
            </span>
          </span>
          <span className="shrink-0 text-sm font-bold text-brand-700">
            {formatBDT(listing.price)}
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function BechedawAssistant() {
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending, open]);

  async function sendMessage(textOverride) {
    const text = (textOverride ?? input).trim();
    if (!text || sending) return;

    const history = messages.slice(-10).map((item) => ({
      role: item.role,
      content: item.content,
    }));

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setError("");
    setSending(true);

    try {
      const result = await apiFetch("/ai/chat", {
        method: "POST",
        body: { message: text, history },
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.data?.reply || "I couldn't come up with an answer just now.",
          recommendedListings: result.data?.recommendedListings || [],
        },
      ]);
    } catch (err) {
      setError(err.message || "Assistant is unavailable right now. Please try again.");
      setInput(text);
    } finally {
      setSending(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  const showQuickPrompts = messages.length <= 1 && !sending;

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            aria-label="Bechedaw Assistant chat"
            className="fixed inset-x-4 bottom-24 z-[60] flex max-h-[min(620px,calc(100dvh-7rem))] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[380px]"
          >
            <header className="flex items-center gap-2.5 bg-brand-800 px-4 py-3.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold leading-tight">Bechedaw Assistant</h2>
                <p className="text-xs leading-tight text-brand-100">
                  {user ? "Ask about listings, buying, selling or payments" : "Log in to chat"}
                </p>
              </div>
              <Button variant="ghost" size="raw"
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="rounded-full p-1.5 transition hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </Button>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-stone-50 px-4 py-4">
              {messages.map((item, index) =>
                item.role === "user" ? (
                  <div key={index} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand-700 px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm">
                    {item.content}
                  </div>
                ) : (
                  <div key={index} className="max-w-[92%]">
                    <div className="rounded-2xl rounded-bl-md border border-stone-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-stone-700 shadow-sm">
                      {item.content}
                      <RecommendedCards
                        listings={item.recommendedListings}
                        onNavigate={() => setOpen(false)}
                      />
                    </div>
                  </div>
                )
              )}

              {sending ? (
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-500 shadow-sm">
                  <Loader2 className="h-4 w-4 animate-spin text-brand-700" />
                  Searching listings…
                </div>
              ) : null}

              {showQuickPrompts && user ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((prompt) => (
                    <Button variant="ghost" size="raw"
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-800 transition hover:border-brand-600 hover:bg-brand-50"
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>

            {error ? (
              <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs font-medium text-red-700" role="alert">
                {error}
              </p>
            ) : null}

            {isPending ? (
              <p className="px-4 py-3.5 text-sm text-stone-500">Loading…</p>
            ) : !user ? (
              <div className="border-t border-stone-200 p-3.5">
                <Link
                  href="/login"
                  className="block rounded-full bg-brand-700 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  Log in to chat with the assistant
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-stone-200 p-3">
                <Label htmlFor="assistant-input" className="sr-only">Message Bechedaw Assistant</Label>
                <Input
                  id="assistant-input"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about listings, buying, selling…"
                  maxLength={1000}
                  className="min-w-0 flex-1 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 outline-none focus:border-brand-600"
                />
                <Button variant="ghost" size="raw"
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white transition hover:bg-brand-600 disabled:opacity-50"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </form>
            )}
          </motion.section>
        ) : null}
      </AnimatePresence>

      <Button variant="ghost" size="raw"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Bechedaw Assistant"
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-[60] flex h-14 items-center gap-2 rounded-full bg-brand-700 px-4 text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-brand-600 sm:px-5"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        <span className="hidden text-sm font-bold sm:inline">Assistant</span>
      </Button>
    </>
  );
}
