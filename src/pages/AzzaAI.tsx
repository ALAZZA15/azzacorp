import { FormEvent, Fragment, KeyboardEvent, ReactNode, useEffect, useRef, useState } from "react";
import katex from "katex";
import { Link } from "react-router-dom";
import { ArrowLeft, Bot, RotateCcw, Send, Sparkles, User } from "lucide-react";
import "katex/dist/katex.min.css";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "Apa itu Azza Corporation?",
  "Ceritakan tentang EzOrb dan Smart Key",
  "Bantu aku brainstorming ide aplikasi",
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

export default function AzzaAI() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState(() => crypto.randomUUID());
  const [saveChatConsent, setSaveChatConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const messagesContainer = messagesContainerRef.current;
    messagesContainer?.scrollTo({ top: messagesContainer.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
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
          saveChatLog: saveChatConsent,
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
      <div className="relative mt-6 flex h-[58dvh] min-h-[380px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-space-soft/50 backdrop-blur-xl">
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
          <label className="mb-3 flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-dust">
            <input
              type="checkbox"
              checked={saveChatConsent}
              onChange={(event) => setSaveChatConsent(event.target.checked)}
              className="mt-0.5 size-4 shrink-0 accent-violet-400"
              data-testid="chat-log-consent"
            />
            <span>
              Saya setuju pesan dan jawaban baru disimpan di MongoDB hingga 30 hari untuk evaluasi interaksi Azza AI.
              Persetujuan opsional; pesan tanpa centang tidak dicatat. Pesan tetap diproses oleh layanan AI Google agar bisa dijawab, dan log tidak otomatis melatih model.
            </span>
          </label>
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
    </section>
  );
}
