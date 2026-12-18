"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquareText, Send, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "I am organizing a birthday party for 80 guests. My budget is 40,000 BDT. Can you suggest a suitable catering package?",
  "How does Pay After Service Completion work on CaterPro?",
  "Recommend wedding catering packages for 150+ guests.",
];

function renderAssistantMessage(text: string) {
  // Turn /packages/<id> mentions into clickable links
  const parts = text.split(/(\/packages\/[a-f0-9]{24})/gi);
  return parts.map((part, idx) => {
    if (/^\/packages\/[a-f0-9]{24}$/i.test(part)) {
      return (
        <Link
          key={idx}
          href={part}
          className="font-semibold text-amber-800 underline hover:text-amber-900"
        >
          View Package
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function CaterProAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I’m CaterPro Assistant. Tell me your event type, guest count, budget (in BDT), or food preferences — I’ll recommend matching live packages and explain how booking & payment work.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextHistory = [...messages, { role: "user" as const, content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    setTimeout(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 50);

    try {
      const res = await apiFetch<{ data: { reply: string } }>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6),
        }),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "Sorry, CaterPro Assistant could not reach the AI service right now. Please try again shortly.",
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 60);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open CaterPro AI Assistant"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-stone-900 px-5 py-3.5 text-sm font-semibold text-white shadow-xl border border-stone-700 hover:bg-amber-800 transition-colors cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>CaterPro Assistant</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-50 flex h-[540px] w-[min(92vw,390px)] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-stone-900 px-5 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700">
                <MessageSquareText className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  CaterPro Assistant
                </h3>
                <p className="text-[11px] text-stone-300">
                  Powered by live catalog & Gemini AI
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-stone-300 hover:bg-stone-800 hover:text-white cursor-pointer"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto bg-[#FAF8F5] p-4 space-y-3"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-amber-700 text-white rounded-br-xs"
                      : "border border-stone-200 bg-white text-stone-800 rounded-bl-xs shadow-2xs"
                  }`}
                >
                  {msg.role === "assistant"
                    ? renderAssistantMessage(msg.content)
                    : msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs text-stone-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-700" />
                  Searching catering packages...
                </div>
              </div>
            )}

            {messages.length === 1 && (
              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Try asking:
                </p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="block w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-left text-xs text-stone-700 hover:border-amber-600 hover:bg-amber-50/40 transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-stone-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about budget, guests, or menus..."
              className="flex-1 rounded-xl border border-stone-300 px-3.5 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-amber-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
