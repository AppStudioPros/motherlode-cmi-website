"use client";
import { useState, useRef, useEffect } from "react";
import Icon from "./FieldIcons";
import ACINodes from "./ACINodes";
import s from "./ACIBot.module.css";

type Message = { role: "user" | "bot"; text: string; link?: [string, string] };

const topics: { question: string; answer: string; link: [string, string] }[] = [
  {
    question: "Where do I start?",
    answer:
      "Try the tablet. Pick a Colorado mine, open History, then compare the old process with a modern option under Recovery.",
    link: ["Explore the tablet", "/#demo"],
  },
  {
    question: "Show me the rotating map",
    answer:
      "Here’s the Freeland–Lamartine district. The pin is a regional reference. The location of any remaining dump material still needs verification.",
    link: ["View the 3D terrain", "/#terrain"],
  },
  {
    question: "Which site has measured samples?",
    answer:
      "Ute–Ulay has published copper measurements from different depths. The samples predate work that mixed and capped the material in 2013.",
    link: ["Compare the samples", "/#measurements"],
  },
  {
    question: "How do I discuss a screening pilot?",
    answer:
      "Start with one site. Share a nonconfidential summary of the material, known processing history and the decision you’re trying to make.",
    link: ["Discuss a pilot", "/operators#intake"],
  },
];
export function ACIBot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Message[]>([
    {
      role: "bot",
      text: "I’m ACI. Ask me about a mine, explore the evidence or choose a starting point.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const prompt = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const close = () => {
    setOpen(false);
    launcher.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!open) return;
    if (window.matchMedia("(pointer:fine)").matches)
      prompt.current?.focus({ preventScroll: true });
    const esc = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [msgs, open, loading]);
  async function send() {
    const message = input.trim();
    if (!message || loading) return;
    setInput("");
    setLoading(true);
    setMsgs((m) => [...m, { role: "user", text: message }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mine_id: "HOMEPAGE", message }),
      });
      if (!res.ok) throw new Error("Chat unavailable");
      const data = (await res.json()) as { reply?: string };
      if (!data.reply || data.reply.startsWith("[AI temporarily unavailable"))
        throw new Error("Chat unavailable");
      setMsgs((m) => [...m, { role: "bot", text: data.reply! }]);
    } catch {
      setMsgs((m) => [
        ...m,
        {
          role: "bot",
          text: "I couldn’t reach the AI service. Try again in a moment or browse the mine records.",
          link: ["Open the atlas", "/demo"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }
  return (
    <aside className={s.bot} aria-label="ACI mine assistant">
      <button
        className={s.trigger}
        ref={launcher}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? "Close ACI Bot" : "Open ACI Bot"}
        aria-expanded={open}
        aria-controls={open ? "aci-panel" : undefined}
      >
        {open ? (
          <Icon name="close" size={23} />
        ) : (
          <>
            <ACINodes busy={loading} />
            <span>Ask ACI</span>
          </>
        )}
      </button>
      {open && (
        <div
          id="aci-panel"
          role="dialog"
          aria-label="Ask ACI"
          className={s.panel}
        >
          <div className={s.heading}>
            <div className={s.badge}>
              <ACINodes busy={loading} />
            </div>
            <div>
              <h2>Ask ACI</h2>
              <p>MotherLode CMI assistant</p>
            </div>
            <button type="button" aria-label="Minimize chat" onClick={close}>
              <Icon name="minus" />
            </button>
          </div>
          <div ref={log} className={s.body}>
            <div role="log" aria-live="polite" aria-label="Conversation">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? s.user : s.reply}>
                  {m.text}
                  {m.link && (
                    <a href={m.link[1]} onClick={() => setOpen(false)}>
                      {m.link[0]} <Icon name="arrow" size={15} />
                    </a>
                  )}
                </div>
              ))}
              {loading && <p className={s.pending}>Thinking…</p>}
            </div>
            {msgs.length === 1 && (
              <div className={s.quick}>
                {topics.map((t) => (
                  <button
                    type="button"
                    key={t.question}
                    onClick={() =>
                      setMsgs((m) => [
                        ...m,
                        { role: "user", text: t.question },
                        { role: "bot", text: t.answer, link: t.link },
                      ])
                    }
                  >
                    {t.question}
                    <Icon name="next" size={15} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <p>
              Typed questions go to Anthropic. Use public information only.{" "}
              <a href="/privacy">Privacy</a>
            </p>
            <div>
              <input
                ref={prompt}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Question about MotherLode CMI"
                placeholder="Ask about a mine…"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send question"
              >
                <Icon name="arrow" size={20} />
              </button>
            </div>
          </form>
        </div>
      )}
    </aside>
  );
}
