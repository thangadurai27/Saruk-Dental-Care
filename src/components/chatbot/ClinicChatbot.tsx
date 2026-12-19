"use client";

import * as React from "react";
import Link from "next/link";
import { Bot, ExternalLink, MessageSquare, Send, X } from "lucide-react";
import { VERIFIED_CLINIC_INFO, getWhatsAppUrl } from "@/config/clinic";

export interface ClinicChatbotProps {
  clinicName: string;
  phone: string;
  whatsappNumber: string;
}

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  suggestedActions?: { label: string; href: string; external?: boolean }[];
}

const QUICK_PROMPTS = {
  en: [
    "What are your opening hours?",
    "Where is the clinic located?",
    "How do I request an appointment?",
    "What treatments are available?",
  ],
  ta: [
    "மருத்துவமனை நேரம் என்ன?",
    "மருத்துவமனை முகவரி என்ன?",
    "அப்பாயிண்ட்மெண்ட் எப்படி கோருவது?",
  ],
};

export function ClinicChatbot({
  clinicName,
  phone,
  whatsappNumber,
}: ClinicChatbotProps) {
  const [open, setOpen] = React.useState(false);
  const [language, setLanguage] = React.useState<"en" | "ta">("en");
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: `Vanakkam! Welcome to ${clinicName}. Ask about clinic hours, location, contact details, or appointment requests.`,
      suggestedActions: [
        { label: "Request Appointment", href: "/appointment" },
        {
          label: "WhatsApp",
          href: getWhatsAppUrl(undefined, whatsappNumber),
          external: true,
        },
      ],
    },
  ]);

  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `user-${prev.length}`,
        sender: "user",
        text: trimmed,
      },
    ]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, language }),
      });

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${prev.length}`,
          sender: "bot",
          text:
            data?.reply ||
            data?.error ||
            `Please call ${phone} or message us on WhatsApp for assistance.`,
          suggestedActions: data?.suggestedActions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${prev.length}`,
          sender: "bot",
          text: `Could not reach the assistant right now. Please call ${phone} or use WhatsApp.`,
          suggestedActions: [
            {
              label: "WhatsApp",
              href: getWhatsAppUrl(undefined, whatsappNumber),
              external: true,
            },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-[76px] right-3 z-40 lg:bottom-5 lg:right-5">
      {open && (
        <section
          aria-label="Saruk Dental Care FAQ Assistant"
          className="mb-3 flex h-[min(75dvh,32rem)] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-2xl border border-[#C5E3DC] bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#164E63] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F766E]">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">Clinic FAQ Assistant</h2>
                <p className="text-[11px] text-[#E6F4F1]/85">
                  English & தமிழ் • Non-diagnostic info
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLanguage((l) => (l === "en" ? "ta" : "en"))}
                className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25 cursor-pointer"
                aria-label="Toggle language between English and Tamil"
              >
                {language === "en" ? "தமிழ்" : "ENG"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close FAQ assistant"
                className="rounded-lg p-1.5 hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#F8FBFA] p-4"
            aria-live="polite"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#0F766E] text-white"
                      : "border border-[#DCEAE7] bg-white text-[#1F2937]"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.suggestedActions.map((act) =>
                      act.external ? (
                        <a
                          key={act.label}
                          href={act.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F766E]/30 bg-[#E6F4F1] px-2.5 py-1 text-xs font-semibold text-[#0F766E] hover:bg-[#D5ECE7]"
                        >
                          <span>{act.label}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          key={act.label}
                          href={act.href}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#0F766E]/30 bg-[#E6F4F1] px-2.5 py-1 text-xs font-semibold text-[#0F766E] hover:bg-[#D5ECE7]"
                        >
                          {act.label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <p className="text-xs text-[#4B5563]">
                {language === "ta" ? "பதில் தயாராகிறது…" : "Checking clinic FAQ…"}
              </p>
            )}
          </div>

          {/* Quick Questions */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-gray-100 bg-white px-3 py-2">
            {QUICK_PROMPTS[language].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-[#C5E3DC] bg-[#E6F4F1] px-3 py-1 text-xs font-medium text-[#164E63] hover:bg-[#D5ECE7] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#DCEAE7] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
              }}
              placeholder={
                language === "ta"
                  ? "நேரம், முகவரி குறித்து கேளுங்கள்…"
                  : "Ask about hours, address, booking…"
              }
              aria-label="Ask clinic FAQ assistant"
              className="min-h-10 flex-1 rounded-xl border border-gray-300 px-3 text-sm focus:border-[#0F766E] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white hover:bg-[#0D645D] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="bg-gray-50 px-3 py-1.5 text-center text-[10px] text-gray-500">
            For dental emergencies or medical advice, call {VERIFIED_CLINIC_INFO.phoneDisplay}.
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close clinic FAQ chat" : "Open clinic FAQ chat"}
        className="inline-flex h-13 items-center gap-2.5 rounded-full bg-[#0F766E] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#0D645D] cursor-pointer"
      >
        <MessageSquare className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Clinic FAQ</span>
      </button>
    </div>
  );
}
