import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, MessageCircle, RotateCcw, X } from "lucide-react";
import type { Project, SiteContent } from "@/data/schema";
import portrait from "@/assets/aman.jpeg";

type Exchange = { question: string; answer: ReactNode };

export function ChatWidget({ content, projects }: { content: SiteContent; projects: Project[] }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, open]);

  const current = content.experience.find((job) => job.current);
  const topics = [
    {
      label: "Milestones",
      match: /milestone|achievement|mercor|award|gold|rank|recognition/i,
      answer: (
        <>
          Mercor ranked Aman in the top 6% of its paid software engineering experts in 2026. He
          spent 100+ hours training AI. <a href="/resume#milestones">Reveal his Gold card</a>
        </>
      ),
    },
    {
      label: "Resume",
      match: /resume|résumé|\bcv\b|download|pdf/i,
      answer: (
        <>
          You can preview or download Aman’s CV on his <a href="/resume">résumé page</a>.
        </>
      ),
    },
    {
      label: "Projects",
      match: /project|built|portfolio|case stud|work sample/i,
      answer: (
        <>
          {projects.slice(0, 2).map((p) => (
            <p key={p.id} className="mb-2">
              <strong>{p.title}</strong> · {p.tech.slice(0, 3).join(", ")}
            </p>
          ))}
          <a href="/projects">Explore all projects</a>
        </>
      ),
    },
    {
      label: "Contact",
      match:
        /hire|hiring|contact|reach|available|availability|open to|email|mail|call|book|linkedin|freelanc|contract|opportunit|connect/i,
      answer: (
        <>
          Aman is open to full-stack roles and contract work. To discuss a role,{" "}
          <a href={content.email.startsWith("mailto:") ? content.email : "mailto:" + content.email}>
            email Aman
          </a>
          , message him on <a href={content.linkedinUrl}>LinkedIn</a> or{" "}
          <a href={content.calendlyUrl}>book a call</a>.
        </>
      ),
    },
    {
      label: "GitHub",
      match: /github|contribution|repo\b|open source/i,
      answer: (
        <>
          See the <a href="#github">latest public push</a> or browse{" "}
          <a href={content.githubUrl}>Aman’s GitHub</a>.
        </>
      ),
    },
    {
      label: "Skills",
      match: /tech|skill|stack|language|react|typescript|python|framework|tools/i,
      answer: (
        <>
          {content.skills
            .flatMap((s) => s.items)
            .slice(0, 10)
            .join(", ")}
          . <a href="#skills">All skills</a>
        </>
      ),
    },
    {
      label: "Location",
      match: /based|location|live|country|india|remote/i,
      answer: "Aman is based in India and works remotely with global teams.",
    },
    {
      label: "Experience",
      match: /experience|role|job|work|company|wipro|quickserve|career|year|current|background/i,
      answer: (
        <>
          Aman has around four years of full-stack experience.{" "}
          {current && (
            <>
              Aman is a {current.role} at {current.company}.{" "}
            </>
          )}
          {content.experience.filter((x) => !x.current).length > 0 && (
            <>
              Previous work includes{" "}
              {content.experience
                .filter((x) => !x.current)
                .map((x) => x.company)
                .join(" and ")}
              .{" "}
            </>
          )}
          <a href="#experience">Work history</a>
        </>
      ),
    },
    {
      label: "About Aman",
      match: /about|who|intro|hello|^hi\b|^hey\b/i,
      answer: (
        <>
          Aman’s introduction <blockquote>{content.heroBio}</blockquote>
        </>
      ),
    },
  ];
  function ask(value: string) {
    const question = value.trim();
    if (!question) return;
    const topic =
      topics.find((t) => t.label === question) ?? topics.find((t) => t.match.test(question));
    const answer = topic?.answer ?? (
      <>
        I can help with the topics below. For anything else,{" "}
        <a href="#contact">contact Aman directly</a>.
      </>
    );
    setMessages((prev) => [...prev.slice(-19), { question, answer }]);
    setDraft("");
  }
  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Ask about Aman"}
        className="fixed bottom-5 right-5 z-60 flex items-center gap-2 rounded-full bg-fg-strong p-4 text-bg shadow-lg transition hover:-translate-y-0.5 sm:px-5 sm:py-3.5"
      >
        {open ? (
          <X size={20} />
        ) : (
          <>
            <MessageCircle size={20} />
            <span className="hidden text-sm font-medium sm:block">Ask about Aman</span>
          </>
        )}
      </button>
      {open && (
        <aside
          aria-label="Ask about Aman"
          className="fixed bottom-21 right-3 z-60 flex h-[min(540px,calc(100dvh-6rem))] w-[min(376px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card text-fg shadow-2xl sm:right-5"
        >
          <header className="flex items-center gap-3 border-b border-border px-4 py-3">
            <img src={portrait} className="size-10 rounded-full object-cover" alt="" />
            <div className="grow">
              <h2 className="text-sm font-semibold text-fg-strong">Ask about Aman</h2>
              <p className="text-xs text-muted">Quick answers from his portfolio</p>
            </div>
            <button
              aria-label="Reset conversation"
              onClick={() => {
                setMessages([]);
                setDraft("");
              }}
              className="rounded-lg p-2 hover:bg-pill"
            >
              <RotateCcw size={16} />
            </button>
            <button
              aria-label="Close panel"
              onClick={close}
              className="rounded-lg p-2 hover:bg-pill"
            >
              <X size={18} />
            </button>
          </header>
          <div
            ref={log}
            role="log"
            aria-live="polite"
            onClick={(e) => {
              if ((e.target as Element).closest("a")) setOpen(false);
            }}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 text-sm leading-relaxed wrap-anywhere [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-3"
          >
            <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-pill px-3 py-2.5">
              Hi! What would you like to know about Aman? Pick a topic or type a question.
            </p>
            {messages.map(({ question, answer }, i) => (
              <div key={i} className="space-y-2">
                <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-fg-strong px-3 py-2 text-bg">
                  {question}
                </p>
                <div className="w-fit max-w-[94%] rounded-2xl rounded-bl-sm bg-pill px-3 py-2.5">
                  {answer}
                </div>
              </div>
            ))}
          </div>
          <div className="flex max-h-[28%] flex-wrap gap-1.5 overflow-y-auto px-3 pb-2">
            {topics.map((t) => (
              <button
                className="rounded-full border border-border px-3 py-1.5 text-xs transition hover:border-border-strong hover:bg-pill"
                key={t.label}
                onClick={() => ask(t.label)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <form
            className="m-3 mt-1 flex items-center gap-1 rounded-xl border border-border bg-bg p-1.5 focus-within:border-border-strong"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <input
              aria-label="Question about Aman"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={240}
              placeholder="Ask about work, skills, projects…"
              className="min-w-0 flex-1 bg-transparent px-2 text-base outline-none sm:text-sm"
            />
            <button
              aria-label="Send question"
              disabled={!draft.trim()}
              className="rounded-lg bg-fg-strong p-2 text-bg disabled:opacity-40"
            >
              <ArrowUp size={17} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
