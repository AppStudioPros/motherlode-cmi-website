"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import Icon from "./FieldIcons";
import ACINodes from "./ACINodes";
import { useSelection, useDock } from "./aciContext";
import { pageInfo } from "@/lib/aci/pages";
import s from "./ACIBot.module.css";

type Turn = {
  question: string;
  reply: string;
  link?: [string, string];
  retry?: boolean;
};
const pathOnly = (link: unknown): link is [string, string] =>
  Array.isArray(link) &&
  typeof link[0] === "string" &&
  typeof link[1] === "string" &&
  /^\/(?![\/\\])/.test(link[1]);

export function ACIBot() {
  const path = usePathname();
  const { selection, host, name } = useSelection(path);
  const scope = [
    selection.path,
    selection.mine_id,
    selection.item,
    selection.stage,
    selection.plan,
    selection.shared,
    selection.area === "Buyer",
  ].join("|");
  const info = pageInfo(selection, name);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const dock = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const active = useRef<AbortController | null>(null);
  useDock(dock, open, host, JSON.stringify(selection));
  function reset() {
    active.current?.abort();
    active.current = null;
    setTurns([]);
    setWaiting("");
    setDraft("");
  }
  function show() {
    returnTo.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setOpen(true);
  }
  function close() {
    setOpen(false);
    const target = returnTo.current;
    requestAnimationFrame(() => {
      (target?.isConnected && target !== document.body
        ? target
        : launcher.current
      )?.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    reset();
    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [scope]);
  useEffect(() => {
    setOpen(false);
    window.addEventListener("cmi:ask-aci", show);
    return () => window.removeEventListener("cmi:ask-aci", show);
  }, [path, host]);
  useEffect(() => {
    if (!open) return;
    const target = window.matchMedia("(pointer:fine)").matches
      ? input.current
      : panel.current;
    target?.focus({ preventScroll: true });
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
      if (
        e.key === "Tab" &&
        panel.current &&
        window.matchMedia("(max-width:620px)").matches
      ) {
        const nodes = panel.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]),a,input",
        );
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === panel.current)
        ) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }
    document.addEventListener("keydown", key, true);
    return () => document.removeEventListener("keydown", key, true);
  }, [open]);
  useEffect(() => {
    const box = log.current;
    if (!box || !open) return;
    const update = () => {
      box.scrollTop = turns.length || waiting ? box.scrollHeight : 0;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [open, turns, waiting]);
  async function ask(raw: string, guided = false) {
    const question = raw.trim();
    if (!question || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const timeout = setTimeout(() => controller.abort(), 23500);
    setWaiting(question);
    if (!guided) setDraft("");
    if (window.matchMedia("(pointer:coarse)").matches) input.current?.blur();
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          ...selection,
          message: question,
          guided,
          history:
            selection.area === "Buyer"
              ? []
              : turns
                  .filter((t) => !t.retry)
                  .slice(-3)
                  .map((t) => [
                    t.question.slice(0, 600),
                    t.reply.slice(0, 800),
                  ]),
        }),
      });
      if (!response.ok) throw new Error();
      const { reply, link } = await response.json();
      if (typeof reply !== "string" || !reply.trim()) throw new Error();
      if (active.current === controller)
        setTurns((old) => [
          ...old.slice(-11),
          { question, reply, link: pathOnly(link) ? link : undefined },
        ]);
    } catch {
      if (active.current === controller)
        setTurns((old) => [
          ...old.slice(-11),
          {
            question,
            reply:
              "I couldn’t connect to MotherLode CMI. Try again when you have a signal.",
            retry: true,
          },
        ]);
    } finally {
      clearTimeout(timeout);
      if (active.current === controller) {
        active.current = null;
        setWaiting("");
      }
    }
  }
  const view = (
    <aside
      ref={dock}
      className={s.bot}
      aria-label="ACI mine assistant"
      data-open={open}
    >
      <button
        className={s.trigger}
        type="button"
        ref={launcher}
        onClick={open ? close : show}
        aria-label={open ? "Close ACI Bot" : "Open ACI Bot"}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? "aci-panel" : undefined}
      >
        {open ? (
          <Icon name="close" size={21} />
        ) : (
          <>
            <ACINodes busy={!!waiting} />
            <span>Ask ACI</span>
          </>
        )}
      </button>
      {open && (
        <div
          ref={panel}
          tabIndex={-1}
          className={s.panel}
          id="aci-panel"
          role="dialog"
          aria-label="Ask ACI"
        >
          <div className={s.heading}>
            <div className={s.badge}>
              <ACINodes busy={!!waiting} />
            </div>
            <div className={s.title}>
              <h2>Ask ACI</h2>
              <p>Lucid Tech Labs · Custom ACI</p>
            </div>
            {(turns.length > 0 || waiting) && (
              <button
                type="button"
                title="New conversation"
                aria-label="New conversation"
                onClick={() => {
                  reset();
                  panel.current?.focus({ preventScroll: true });
                }}
              >
                <Icon name="reset" size={16} />
              </button>
            )}
            <button type="button" aria-label="Minimize chat" onClick={close}>
              <Icon name="minus" size={20} />
            </button>
          </div>
          <div className={s.context}>
            <Icon
              name={
                selection.path === "/marketplace"
                  ? "market"
                  : selection.path === "/enterprise"
                    ? "chart"
                    : "terrain"
              }
              size={15}
            />
            <span>{info.label}</span>
          </div>
          <div ref={log} className={s.body}>
            {!turns.length && !waiting && (
              <>
                <p className={s.intro}>{info.intro}</p>
                <div className={s.quick}>
                  {info.prompts.map((q) => (
                    <button
                      type="button"
                      key={q}
                      onClick={() => void ask(q, true)}
                    >
                      {q}
                      <Icon name="next" size={16} />
                    </button>
                  ))}
                </div>
              </>
            )}
            <div
              role="log"
              aria-live="polite"
              aria-label="Conversation"
              aria-busy={!!waiting}
            >
              {turns.map((t, i) => (
                <div key={i} className={s.turn}>
                  <p className={s.user}>{t.question}</p>
                  <div className={s.reply}>
                    <b>ACI</b>
                    <p>{t.reply}</p>
                    {t.link && (
                      <a
                        href={t.link[1]}
                        onClick={() => {
                          setOpen(false);
                          host?.close();
                        }}
                      >
                        {t.link[0]}
                        <Icon name="arrow" size={15} />
                      </a>
                    )}
                    {t.retry && (
                      <button
                        type="button"
                        onClick={() => void ask(t.question)}
                        disabled={!!waiting}
                      >
                        Try again
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {waiting && (
                <div className={s.turn}>
                  <p className={s.user}>{waiting}</p>
                  <p className={s.pending}>Checking the records…</p>
                </div>
              )}
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(draft);
            }}
          >
            <div className={s.entry}>
              <input
                ref={input}
                value={draft}
                maxLength={2400}
                enterKeyHint="send"
                autoComplete="off"
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Question about MotherLode CMI"
                placeholder="Ask a question…"
              />
              <button
                type="submit"
                disabled={!draft.trim() || !!waiting}
                aria-label="Send question"
              >
                <Icon name="arrow" size={21} />
              </button>
            </div>
            <p>
              Use public information only.{" "}
              <a
                href="/privacy#chat"
                onClick={() => {
                  setOpen(false);
                  host?.close();
                }}
              >
                Privacy
              </a>
            </p>
          </form>
        </div>
      )}
    </aside>
  );
  return host ? createPortal(view, host) : view;
}
