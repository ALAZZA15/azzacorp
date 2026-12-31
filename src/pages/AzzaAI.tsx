import { FormEvent, Fragment, KeyboardEvent, ReactNode, useEffect, useRef, useState } from "react";
import katex from "katex";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Atom,
  Bot,
  Boxes,
  Building2,
  KeyRound,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import "katex/dist/katex.min.css";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "Apa saja yang sedang dikembangkan Azza Corp?",
  "Jelaskan keamanan Smart Key (ESP32, LoRa & SHA-256)",
  "Ceritakan tentang EzOrb dan EzIndustrion",
];

const DIVISIONS = [
  {
    name: "EzIndustrion",
    status: "Beta",
    icon: Building2,
    accent: "text-lime border-lime/25 bg-lime/10",
    intro: "Pusat aplikasi industri berbasis Rust dari Azza Corp: menaungi Boarding House System App dan Aplikasi Kasir (POS).",
    prompt: "Jelaskan ekosistem EzIndustrion berbasis Rust beserta Boarding House System App dan Aplikasi Kasir.",
  },
  {
    name: "EzOrb",
    status: "Active",
    icon: Atom,
    accent: "text-cosmic border-cosmic/25 bg-cosmic/10",
    intro: "Distribusi Linux yang dibangun dari nol dengan custom kernel, package manager sendiri, dan UX yang rapi.",
    prompt: "Ceritakan tentang EzOrb Linux, custom kernel, dan rencana asisten offline-nya.",
  },
  {
    name: "Smart Key",
    status: "In Development",
    icon: KeyRound,
    accent: "text-mars-soft border-mars/25 bg-mars/10",
    intro: "Kontrol motor jarak jauh via Android, ESP32, LoRa & GPS dengan SHA-256, Public/Private Key, dan Handshake.",
    prompt: "Bagaimana cara kerja keamanan Smart Key dengan ESP32, LoRa, GPS, dan SHA-256?",
  },
  {
    name: "Azza AI",
    status: "Beta",
    icon: Bot,
    accent: "text-violet-300 border-violet-400/25 bg-violet-400/10",
    intro: "Asisten AI web dengan dukungan matematika LaTeX, serta calon asisten pribadi offline di dalam EzOrb Linux.",
    prompt: "Apa perbedaan Azza AI versi web saat ini dengan rencana asisten di EzOrb?",
  },
  {
    name: "Other Software",
    status: "Release Prep",
    icon: Boxes,
    accent: "text-cosmic border-cosmic/25 bg-cosmic/10",
    intro: "Kumpulan perangkat lunak independen dari Azza Corp, dimulai dengan aplikasi Windows EzPrayer.",
    prompt: "Produk apa saja yang masuk ke divisi Other Software seperti EzPrayer?",
  },
];

const MATH_PATTERN =
  /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?!\$)(?:\\.|[^$\\])+\$|\\\((?:\\.|[^\\])*?\\\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
const BLOCK_MATH_PATTERN = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\])/g;

function renderMath(delimitedExpression: string, key: string, displayMode: boolean): ReactNode {
  const expression = displayMode
    ? delimitedExpression.slice(2, -2)
    : delimitedExpression.startsWith("\\(")
      ? delimitedExpression.slice(2, -2)
      : delimitedExpression.slice(1, -1);
  const html = katex.renderToString(expression.trim(), {
    displayMode,
    throwOnError: false,
    strict: "ignore",
    trust: false,
  });

  return displayMode ? (
    <div key={key} className="overflow-x-auto py-2 text-center" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span key={key} dangerouslySetInnerHTML={{ __html: html }} />
  );
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(MATH_PATTERN);
  return parts.map((part, idx) => {
    if (
      (part.startsWith("$") && part.endsWith("$")) ||
      (part.startsWith("\\(") && part.endsWith("\\)")) ||
      (part.startsWith("\\[") && part.endsWith("\\]"))
    ) {
      const displayMode = part.startsWith("$$") || part.startsWith("\\[");
      return renderMath(part, String(idx), displayMode);
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-bone">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={idx} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-violet-200">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function FormattedMessage({ content }: { content: string }) {
  const sections = content.split(BLOCK_MATH_PATTERN);
  return (
    <div className="space-y-1.5">
      {sections.map((section, sectionIndex) => {
        if (
          (section.startsWith("$$") && section.endsWith("$$")) ||
          (section.startsWith("\\[") && section.endsWith("\\]"))
        ) {
          return renderMath(section, `math-${sectionIndex}`, true);
        }

        return section.split("\n").map((line, lineIndex) => {
          const trimmed = line.trim();
          const key = `${sectionIndex}-${lineIndex}`;
          if (!trimmed) {
            return <div key={key} className="h-1" />;
          }
          const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
          if (bulletMatch) {
            return (
              <div key={key} className="flex gap-2 pl-1">
                <span className="text-violet-400">•</span>
                <span>{renderInline(bulletMatch[1])}</span>
              </div>
            );
          }
          return <p key={key}>{renderInline(line)}</p>;
        });
      })}
    </div>
  );
}

const CONSENT_STORAGE_KEY = "azzacorp_ai_consent_v1";
const CONSENT_TTL_MS = 30 * 60 * 1000;

interface StoredConsent {
  accepted: boolean;
  expiresAt: number;
  deviceSignature: string;
}

function getDeviceSignature(): string {
  if (typeof window === "undefined") return "server";
  return `${navigator.userAgent}|${navigator.platform}|${window.screen.width}x${window.screen.height}`;
}

function readValidConsent(): StoredConsent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsent>;
    if (
      typeof parsed.accepted !== "boolean" ||
      typeof parsed.expiresAt !== "number" ||
      parsed.deviceSignature !== getDeviceSignature() ||
      Date.now() >= parsed.expiresAt
    ) {
      return null;
    }
    return parsed as StoredConsent;
  } catch {
    return null;
  }
}

function writeConsent(accepted: boolean): StoredConsent {
  const record: StoredConsent = {
    accepted,
    expiresAt: Date.now() + CONSENT_TTL_MS,
    deviceSignature: getDeviceSignature(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota / private mode errors
  }
  return record;
}

export default function AzzaAI() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState(() => crypto.randomUUID());
  const [saveChatConsent, setSaveChatConsent] = useState<boolean>(() => {
    const existing = readValidConsent();
    return existing ? existing.accepted : false;
  });
  const [showConsentModal, setShowConsentModal] = useState<boolean>(() => readValidConsent() === null);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const messagesContainer = messagesContainerRef.current;
    messagesContainer?.scrollTo({ top: messagesContainer.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function dispatchMessage(text: string, consentOverride?: boolean) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = {
      id: `${Date.now()}-user`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
          conversationId,
          saveChatLog: consentOverride ?? saveChatConsent,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const assistantMsg: Message = {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        content: data.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghubungi Azza AI.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const validConsent = readValidConsent();
    if (!validConsent) {
      setPendingMessage(trimmed);
      setShowConsentModal(true);
      return;
    }

    setSaveChatConsent(validConsent.accepted);
    await dispatchMessage(trimmed, validConsent.accepted);
  }

  function handleConsentChoice(accepted: boolean) {
    writeConsent(accepted);
    setSaveChatConsent(accepted);
    setShowConsentModal(false);

    if (pendingMessage) {
      const queued = pendingMessage;
      setPendingMessage(null);
      void dispatchMessage(queued, accepted);
    } else {
      inputRef.current?.focus();
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  }

  function handleReset() {
    setMessages([]);
    setConversationId(crypto.randomUUID());
    setError(null);
    setInput("");
    inputRef.current?.focus();
  }

  return (
    <section className="relative mx-auto flex w-full max-w-4xl flex-col px-4 py-8 sm:px-6 sm:py-12">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-24 size-96 -translate-x-1/2 rounded-full bg-violet-400/15 blur-[120px]" />

      {/* Top bar */}
      <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 place-items-center rounded-2xl bg-violet-400/10 ring-1 ring-violet-400/30">
            <Bot className="size-6 text-violet-400" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-2xl font-bold tracking-tight text-bone">Azza AI</h1>
              <span className="rounded-full bg-violet-400/10 px-2.5 py-0.5 text-xs font-medium text-violet-300 ring-1 ring-violet-400/30">
                Beta
              </span>
            </div>
            <p className="text-xs text-dust">Purpose-built AI assistant — calm, quiet, and helpful.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2 text-xs font-semibold text-dust transition-colors hover:border-white/25 hover:bg-white/5 hover:text-bone"
            >
              <RotateCcw className="size-3.5" /> Reset
            </button>
          )}
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2 text-xs font-semibold text-bone transition-colors hover:border-white/25 hover:bg-white/5"
          >
            <ArrowLeft className="size-3.5" /> Back
          </Link>
        </div>
      </div>

      {/* Chat container */}
      <div className="relative mt-6 flex h-[62dvh] min-h-[400px] max-h-[680px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-space-soft/50 backdrop-blur-xl">
        <div ref={messagesContainerRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-violet-400/10 ring-1 ring-violet-400/30">
                <Sparkles className="size-7 text-violet-400" />
              </span>
              <h2 className="mt-5 font-heading text-xl font-bold text-bone">Ada yang bisa dibantu?</h2>
              <p className="mt-2 max-w-md text-sm text-dust">
                Tanyakan apa saja — mulai dari info divisi Azza Corp hingga brainstorming ide.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-full border border-white/10 bg-space/60 px-4 py-2 text-xs font-medium text-dust transition-colors hover:border-violet-400/40 hover:bg-violet-400/10 hover:text-bone"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div key={msg.id} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                  {!isUser && (
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-violet-400/10 ring-1 ring-violet-400/30">
                      <Bot className="size-4 text-violet-400" />
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? "whitespace-pre-wrap bg-violet-500/20 text-bone ring-1 ring-violet-400/30"
                        : "border border-white/5 bg-space/70 text-bone"
                    }`}
                  >
                    {isUser ? msg.content : <FormattedMessage content={msg.content} />}
                  </div>
                  {isUser && (
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-cosmic/10 ring-1 ring-cosmic/30">
                      <User className="size-4 text-cosmic" />
                    </span>
                  )}
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex items-start gap-3">
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-violet-400/10 ring-1 ring-violet-400/30">
                <Bot className="size-4 text-violet-400" />
              </span>
              <div className="rounded-2xl border border-white/5 bg-space/70 px-4 py-3 text-sm text-dust">
                <span className="inline-flex items-center gap-1">
                  <span className="size-1.5 animate-pulse rounded-full bg-violet-400" />
                  <span className="size-1.5 animate-pulse rounded-full bg-violet-400 [animation-delay:150ms]" />
                  <span className="size-1.5 animate-pulse rounded-full bg-violet-400 [animation-delay:300ms]" />
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-mars/30 bg-mars/10 px-4 py-3 text-xs text-mars">
              {error}
            </div>
          )}

        </div>

        {/* Input bar */}
        <form onSubmit={handleSubmit} className="border-t border-white/10 bg-space/60 p-3 sm:p-4">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ketik pesan untuk Azza AI... (Enter untuk kirim)"
              disabled={loading}
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-white/10 bg-space-soft/80 px-4 py-2.5 text-sm text-bone placeholder:text-dust/60 focus:border-violet-400/50 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim pesan"
              className="grid size-11 shrink-0 place-items-center rounded-2xl bg-violet-500/20 text-violet-300 ring-1 ring-violet-400/40 transition-colors hover:bg-violet-500/30 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Pengenalan Setiap Kubu Azza Corp */}
      <div className="relative mt-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold text-bone">Pengenalan Kubu &amp; Pengembangan Azza Corp</h2>
            <p className="text-xs text-dust">
              Klik salah satu kubu di bawah untuk langsung menanyakan detailnya ke Azza AI.
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-space-soft/60 px-3 py-1 text-[11px] font-medium text-dust">
            5 Divisi Utama
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DIVISIONS.map((div) => {
            const Icon = div.icon;
            return (
              <button
                key={div.name}
                type="button"
                disabled={loading}
                onClick={() => void sendMessage(div.prompt)}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-space-soft/50 p-4 text-left backdrop-blur transition-all hover:border-violet-400/40 hover:bg-space-soft/80 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex size-8 items-center justify-center rounded-xl border ${div.accent}`}>
                      <Icon className="size-4" />
                    </span>
                    <span className="rounded-full border border-white/10 bg-space/60 px-2.5 py-0.5 text-[10px] font-medium text-dust">
                      {div.status}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold text-bone group-hover:text-violet-300">
                    {div.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-dust">{div.intro}</p>
                </div>
                <span className="mt-3 text-[11px] font-semibold text-violet-300/90 group-hover:text-violet-300">
                  Tanya Azza AI →
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Consent Pop-up (30 minutes per device session) */}
      {showConsentModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="azza-ai-consent-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-violet-400/30 bg-space-soft p-6 shadow-2xl sm:p-7">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-violet-400/15 text-violet-300 ring-1 ring-violet-400/30">
                <Bot className="size-5" />
              </span>
              <h2 id="azza-ai-consent-title" className="font-heading text-lg font-bold text-bone">
                Izin Pencatatan Percakapan
              </h2>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-dust">
              Setiap percakapan dengan Azza AI akan dicatat dan digunakan untuk melatih serta meningkatkan kualitas percakapan chatbot. Pilihan ini berlaku selama 30 menit untuk sesi perangkatmu saat ini.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleConsentChoice(false)}
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-space/60 px-4 text-sm font-semibold text-dust transition-colors hover:border-white/30 hover:text-bone"
              >
                Don&apos;t Accept
              </button>
              <button
                type="button"
                onClick={() => handleConsentChoice(true)}
                className="inline-flex h-11 items-center justify-center rounded-full bg-violet-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-violet-400"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
