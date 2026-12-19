"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  Droplet,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { apiUrl } from "@/lib/api";

type ChatRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  fallback?: boolean;
};

type ChatApiResponse = {
  success?: boolean;
  message?: string;
  reply?: string;
  fallback?: boolean;
  refused?: boolean;
  data?: {
    reply?: string;
    fallback?: boolean;
    refused?: boolean;
  };
};

const MAX_MESSAGE_LENGTH = 400;
const MAX_HISTORY_MESSAGES = 6;

const QUICK_QUESTIONS = [
  { label: "Eligibility", question: "Who is eligible to donate blood?" },
  {
    label: "Preparation",
    question: "How should I prepare before donating blood?",
  },
  {
    label: "Process",
    question: "What happens during the blood donation process?",
  },
  { label: "Aftercare", question: "What should I do after donating blood?" },
] as const;

const WELCOME_MESSAGE_ID = "bloodbridge-welcome";

const WELCOME_MESSAGE: ChatMessage = {
  id: WELCOME_MESSAGE_ID,
  role: "assistant",
  content:
    "Hi! I'm the BloodBridge Assistant. I can help with blood donation topics — eligibility, how to prepare, what happens during the process, aftercare, blood group compatibility basics, and how to use BloodBridge. How can I help?",
};

const CLIENT_FALLBACK_MESSAGE =
  "Sorry, I couldn't reach the BloodBridge assistant right now. In general, most healthy adults aged 18–65 who weigh at least 50 kg can donate. Get good rest, eat an iron-rich meal, and drink water before donating, and follow aftercare instructions afterward. Please consult a healthcare professional for personal medical advice.";

function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function renderInline(text: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((part) => part.length > 0)
    .map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return (
          <strong key={index} className="font-semibold text-stone-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={index}>{part}</span>;
    });
}

function renderMessageContent(content: string): ReactNode {
  const nodes: ReactNode[] = [];
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  let listType: "ul" | "ol" | null = null;
  let listItems: string[] = [];
  let listKey = 0;

  const flushList = () => {
    if (!listType || listItems.length === 0) {
      listType = null;
      listItems = [];
      return;
    }

    const items = listItems.map((item, index) => (
      <li key={index} className="leading-relaxed">
        {renderInline(item)}
      </li>
    ));
    const key = `list-${listKey++}`;

    if (listType === "ol") {
      nodes.push(
        <ol key={key} className="ml-4 list-decimal space-y-1">
          {items}
        </ol>
      );
    } else {
      nodes.push(
        <ul key={key} className="ml-4 list-disc space-y-1">
          {items}
        </ul>
      );
    }

    listType = null;
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushList();
      flushList();
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch?.[1]) {
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listItems.push(bulletMatch[1]);
      continue;
    }

    const numberedMatch = line.match(/^\d+[.)]\s+(.*)$/);
    if (numberedMatch?.[1]) {
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listItems.push(numberedMatch[1]);
      continue;
    }

    flushList();
    const headingText = line.replace(/^#{1,6}\s+/, "");
    nodes.push(
      <p key={`p-${nodes.length}`} className="leading-relaxed">
        {renderInline(headingText)}
      </p>
    );
  }

  flushList();

  return nodes;
}

export default function BloodDonationChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const inFlightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    scrollToBottom();
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen, scrollToBottom]);

  useEffect(() => {
    if (!isOpen) return;
    scrollToBottom();
  }, [messages, isLoading, isOpen, scrollToBottom]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
      if (!text || inFlightRef.current) return;

      const history = messages
        .filter((message) => message.id !== WELCOME_MESSAGE_ID)
        .slice(-MAX_HISTORY_MESSAGES)
        .map((message) => ({
          role: message.role === "user" ? "user" : "model",
          content: message.content.slice(0, MAX_MESSAGE_LENGTH),
        }));

      const userMessage: ChatMessage = {
        id: createMessageId(),
        role: "user",
        content: text,
      };

      setMessages((previous) => [...previous, userMessage]);
      setInput("");
      setIsLoading(true);
      inFlightRef.current = true;

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch(apiUrl("/ai/chat"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            message: text,
            history,
          }),
          signal: controller.signal,
        });

        const body = (await response
          .json()
          .catch(() => null)) as ChatApiResponse | null;

        if (controller.signal.aborted) return;

        const reply = body?.data?.reply ?? body?.reply;
        if (
          !response.ok ||
          typeof reply !== "string" ||
          reply.trim().length === 0
        ) {
          throw new Error(body?.message || "Assistant response unavailable");
        }

        setMessages((previous) => [
          ...previous,
          {
            id: createMessageId(),
            role: "assistant",
            content: reply.trim(),
            fallback: body?.data?.fallback ?? body?.fallback ?? false,
          },
        ]);
      } catch {
        if (controller.signal.aborted) return;
        setMessages((previous) => [
          ...previous,
          {
            id: createMessageId(),
            role: "assistant",
            content: CLIENT_FALLBACK_MESSAGE,
            fallback: true,
          },
        ]);
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          inFlightRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [messages]
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void sendMessage(input);
    },
    [input, sendMessage]
  );

  const handleInputKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        void sendMessage(input);
      }
    },
    [input, sendMessage]
  );

  const handleQuickQuestion = useCallback(
    (question: string) => {
      if (inFlightRef.current) return;
      void sendMessage(question);
    },
    [sendMessage]
  );

  const handleReset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    inFlightRef.current = false;
    setIsLoading(false);
    setInput("");
    setMessages([WELCOME_MESSAGE]);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {isOpen && (
        <section
          id="bloodbridge-chatbot-panel"
          role="dialog"
          aria-label="BloodBridge AI blood donation assistant"
          className="flex h-[min(600px,calc(100dvh-7rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl shadow-stone-900/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
                <Droplet className="size-4.5 fill-current" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-stone-900">
                  BloodBridge Assistant
                </p>
                <p className="flex items-center gap-1.5 text-xs text-stone-500">
                  <Sparkles
                    className="size-3 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    AI-powered blood donation guide
                  </span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                aria-label="Start a new conversation"
                title="New chat"
                className="inline-flex size-8 items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="inline-flex size-8 items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Healthcare-professional disclaimer */}
          <div
            role="note"
            className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-[11px] leading-relaxed text-amber-900"
          >
            <ShieldAlert
              className="mt-0.5 size-3.5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <p>
              General blood donation information only — not medical advice.
              Consult a healthcare professional for personal medical advice.
            </p>
          </div>

          {/* Messages */}
          <div
            ref={scrollContainerRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Conversation"
            className="flex-1 space-y-3 overflow-y-auto bg-[#F7F7F2] px-4 py-4"
          >
            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-red-600 px-3.5 py-2.5 text-sm whitespace-pre-wrap text-white shadow-sm">
                    {message.content}
                  </div>
                </div>
              ) : (
                <div key={message.id} className="flex items-start gap-2">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-100">
                    <Droplet
                      className="size-3.5 fill-current"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="max-w-[85%] space-y-2 rounded-2xl rounded-bl-md border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 shadow-sm">
                    <div className="space-y-1.5">
                      {renderMessageContent(message.content)}
                    </div>
                    {message.fallback && (
                      <p className="text-[11px] text-stone-500">
                        General guidance (AI service unavailable)
                      </p>
                    )}
                  </div>
                </div>
              )
            )}

            {isLoading && (
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-100">
                  <Droplet
                    className="size-3.5 fill-current"
                    aria-hidden="true"
                  />
                </span>
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-500 shadow-sm">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="size-1.5 animate-bounce rounded-full bg-red-500 [animation-delay:-0.3s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-red-500 [animation-delay:-0.15s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-red-500" />
                  </span>
                  <span className="text-xs">Thinking…</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick question chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-stone-200 bg-white px-3 py-2.5">
            {QUICK_QUESTIONS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleQuickQuestion(item.question)}
                disabled={isLoading}
                className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-stone-200 bg-white px-3 py-3"
          >
            <div className="flex items-end gap-2">
              <label htmlFor="bloodbridge-chatbot-input" className="sr-only">
                Ask a blood donation question
              </label>
              <textarea
                id="bloodbridge-chatbot-input"
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) =>
                  setInput(event.target.value.slice(0, MAX_MESSAGE_LENGTH))
                }
                onKeyDown={handleInputKeyDown}
                maxLength={MAX_MESSAGE_LENGTH}
                disabled={isLoading}
                placeholder="Ask about blood donation or BloodBridge…"
                aria-describedby="bloodbridge-chatbot-char-count"
                className="max-h-28 min-h-[42px] flex-1 resize-none rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-red-500 focus:ring-3 focus:ring-red-600/15 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500"
              />
              <button
                type="submit"
                disabled={isLoading || input.trim().length === 0}
                aria-label="Send message"
                className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 px-0.5">
              <p className="text-[10px] leading-snug text-stone-500">
                Blood donation &amp; BloodBridge questions only. Not medical
                advice — consult a healthcare professional.
              </p>
              <span
                id="bloodbridge-chatbot-char-count"
                className={`shrink-0 text-[10px] tabular-nums ${
                  input.length >= MAX_MESSAGE_LENGTH
                    ? "font-semibold text-red-600"
                    : "text-stone-400"
                }`}
              >
                {input.length}/{MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </form>
        </section>
      )}

      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={
          isOpen
            ? "Close BloodBridge Assistant"
            : "Open BloodBridge Assistant"
        }
        aria-expanded={isOpen}
        aria-controls="bloodbridge-chatbot-panel"
        className={
          isOpen
            ? "inline-flex size-13 items-center justify-center rounded-full bg-stone-900 text-white shadow-lg shadow-stone-900/25 transition hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            : "inline-flex h-13 items-center gap-2 rounded-full bg-red-600 px-4 text-sm font-semibold text-white shadow-lg shadow-red-900/25 transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        }
      >
        {isOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <>
            <MessageCircle className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">Ask BloodBridge AI</span>
            <span className="sm:hidden">Ask AI</span>
          </>
        )}
      </button>
    </div>
  );
}
