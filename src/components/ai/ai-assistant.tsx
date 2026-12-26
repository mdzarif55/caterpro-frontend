"use client";

import { ArrowUpRight, Bot, Send, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/utils";

interface RecommendedPkg {
  id: string;
  name: string;
  pricePerPerson: number;
  minimumGuests: number;
  categoryName: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommendedPackages?: RecommendedPkg[];
}

const SUGGESTIONS = [
  "Recommend a wedding package for 150 guests",
  "Best corporate catering under 800 BDT per person",
  "How does Pay After Service Completion work?",
];

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Welcome to CaterPro! Tell me about your event type, guest count, and budget — I'll recommend real catering packages from our live catalog and calculate exact BDT estimates.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const historyPayload = nextMessages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await apiRequest<{
        reply: string;
        recommendedPackages: RecommendedPkg[];
      }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: trimmed, history: historyPayload }),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.data.reply,
          recommendedPackages: res.data.recommendedPackages,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "Sorry, I couldn't connect to the assistant right now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#173d32] px-4 py-3 text-sm font-medium text-white shadow-lg border border-[#c6a46c]/40 transition-all hover:bg-[#102b24] hover:scale-[1.03] cursor-pointer"
        aria-label="Open CaterPro AI Assistant"
      >
        {open ? (
          <X className="h-5 w-5 text-[#c6a46c]" />
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-[#c6a46c]" />
            <span className="hidden sm:inline">CaterPro Assistant</span>
          </>
        )}
      </button>

      {/* Chat Drawer */}
      {open && (
        <div className="fixed bottom-20 right-5 z-50 flex h-[520px] max-h-[75vh] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-[#eae8e1] bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#173d32] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c6a46c]/20 text-[#c6a46c]">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">CaterPro Assistant</p>
                <p className="text-[11px] text-white/70">Grounded in live packages</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto bg-[#faf8f3]/60 p-4 space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#173d32] text-white rounded-br-sm"
                      : "bg-white text-[#252a27] border border-[#eae8e1] rounded-bl-sm shadow-xs"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.recommendedPackages && msg.recommendedPackages.length > 0 && (
                  <div className="mt-2 w-[90%] space-y-1.5">
                    {msg.recommendedPackages.map((pkg) => (
                      <Link
                        key={pkg.id}
                        href={`/packages/${pkg.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between rounded-xl border border-[#eae8e1] bg-white px-3 py-2 text-xs transition-colors hover:border-[#c6a46c]"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate font-semibold text-[#173d32]">
                            {pkg.name}
                          </p>
                          <p className="text-[#777d77]">
                            {formatBDT(pkg.pricePerPerson)}/person · Min {pkg.minimumGuests}
                          </p>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#c6a46c]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-1.5 rounded-2xl border border-[#eae8e1] bg-white px-3.5 py-2.5 w-fit">
                <span className="h-2 w-2 rounded-full bg-[#c6a46c] animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2 w-2 rounded-full bg-[#c6a46c] animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2 w-2 rounded-full bg-[#c6a46c] animate-bounce" />
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-medium text-[#777d77] uppercase tracking-wider">
                  Suggested questions
                </p>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="block w-full rounded-xl border border-[#eae8e1] bg-white px-3 py-2 text-left text-xs text-[#252a27] transition-colors hover:border-[#173d32] hover:bg-[#faf8f3] cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#eae8e1] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about packages, guests, budget..."
              maxLength={1000}
              className="h-10 flex-1 rounded-lg border border-[#eae8e1] bg-[#faf8f3] px-3 text-sm text-[#252a27] focus:border-[#173d32] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#173d32] text-white transition-colors hover:bg-[#102b24] disabled:opacity-40 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
