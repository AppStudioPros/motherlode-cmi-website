"use client";
import { useEffect, useRef, useState } from "react";
import { MINES, type Mine } from "./_data/mines";
import { reviewThemes } from "./_data/review";
import { readReport } from "./demo-logic";
import styles from "./dossier.module.css";

type Tab = "sources" | "compare" | "ask";
type Result = { title: string; body: string };
type ScanEvent = {
  type: string;
  message?: string;
  layer?: string;
  summary?: string;
  title?: string;
  body?: string;
  value?: number;
};
const compareFields: [string, (m: Mine) => string][] = [
  ["Screening score", (m) => m.redig_potential_score === null ? "Unscored" : m.redig_potential_score + " / 100 (illustrative)"],
  ["Primary commodity", (m) => m.commodity_primary],
  ["Secondary commodities", (m) => m.commodities_secondary.join(", ") || "Unreported"],
  [
    "Possible bycatch",
    (m) => m.critical_minerals_bycatch?.join("; ") || "Unreported",
  ],
  ["Tailings estimate", (m) => m.tailings_volume_estimate],
  [
    "Remaining grade estimate",
    (m) =>
      m.estimated_remaining_grade_low === m.estimated_remaining_grade_high ? m.estimated_remaining_grade_low :
      m.estimated_remaining_grade_low +
      " to " +
      m.estimated_remaining_grade_high,
  ],
  ["Operations", (m) => m.operational_period],
  ["Closure history", (m) => m.close_reason],
  ["Past recovery", (m) => m.recovery_method_used],
  ["Modern option to test", (m) => m.modern_recovery_method],
  ["Host geology", (m) => m.geological_formation],
  ["Mercury risk in record", (m) => m.mercury_risk],
  ["Claim description", (m) => m.claim_status],
  [
    "Funding references · eligibility unverified",
    (m) => m.federal_funding_eligible?.join(" · ") || "Unreported",
  ],
];
function reportPath(id: string) {
  return "/demo?pin=" + encodeURIComponent(id) + "&view=3d";
}

function HistoryNotes({ mine }: { mine: Mine }) {
  if (!mine.history_events?.length) return null;
  return (
    <section className={styles.chronology} aria-label={mine.name + " source timeline"}>
      <h3>{mine.name} · Documented activity</h3>
      {mine.history_events.map((event) => (
        <div key={event.year}>
          <strong>{event.year}</strong>
          <p>
            {event.text}{" "}
            <a href={event.url} target="_blank" rel="noopener noreferrer">
              {event.source} ↗
            </a>
          </p>
        </div>
      ))}
      <p>{mine.close_reason}</p>
    </section>
  );
}

export default function MineDossier({
  mine,
  expanded,
  onExpanded,
}: {
  mine: Mine;
  expanded: boolean;
  onExpanded: (v: boolean) => void;
}) {
  const [tab, setTab] = useState<Tab>("sources"),
    [compare, setCompare] = useState("");
  const [layers, setLayers] = useState<string[]>(reviewThemes.map((t) => t.id)),
    [busy, setBusy] = useState(false);
  const [checks, setChecks] = useState<Record<string, string>>({}),
    [results, setResults] = useState<Result[]>([]);
  const [error, setError] = useState(""),
    [shared, setShared] = useState(""),
    [shareLink, setShareLink] = useState("");
  const [question, setQuestion] = useState(""),
    [asking, setAsking] = useState(false),
    [chat, setChat] = useState<{ who: string; text: string }[]>([]);
  const [chatError, setChatError] = useState("");
  const scan = useRef<AbortController | null>(null),
    chatRequest = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      scan.current?.abort();
      chatRequest.current?.abort();
    },
    [],
  );
  const other = MINES.find((m) => m.id === compare);
  const selectTab = (next: Tab) => {
    setTab(next);
    onExpanded(true);
  };
  async function share() {
    const url = new URL(reportPath(mine.id), location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: mine.name + " · MotherLode CMI", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared("Link copied");
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      setShareLink(url);
    }
  }
  async function generate() {
    if (!layers.length || scan.current) return;
    const controller = new AbortController();
    scan.current = controller;
    setBusy(true);
    setError("");
    setChecks({});
    setResults([]);
    try {
      await readReport(mine.id, layers, controller.signal, (e: ScanEvent) => {
        if (controller.signal.aborted) return;
        if (e.type === "layer_done" && e.layer && e.summary)
          setChecks((old) => ({ ...old, [e.layer!]: e.summary! }));
        if (e.type === "result" && e.title && e.body)
          setResults((old) => [...old, { title: e.title!, body: e.body! }]);
      });
    } catch (e) {
      if (!controller.signal.aborted)
        setError(
          e instanceof Error
            ? e.message
            : "Report interrupted. Please try again.",
        );
    } finally {
      if (scan.current === controller) {
        scan.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }
  async function ask() {
    if (!question.trim() || chatRequest.current) return;
    const text = question.trim(),
      controller = new AbortController();
    chatRequest.current = controller;
    setAsking(true);
    setChatError("");
    setQuestion("");
    setChat((old) => [...old, { who: "You", text }]);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ mine_id: mine.id, message: text }),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (
        typeof data.reply !== "string" ||
        /^\[(?:AI|ACI).*unavailable/i.test(data.reply)
      )
        throw new Error();
      if (!controller.signal.aborted)
        setChat((old) => [...old, { who: "ACI", text: data.reply }]);
    } catch {
      if (!controller.signal.aborted) {
        setChatError(
          "The site assistant is unavailable. You can retry your question.",
        );
        setQuestion(text);
      }
    } finally {
      if (chatRequest.current === controller) {
        chatRequest.current = null;
        if (!controller.signal.aborted) setAsking(false);
      }
    }
  }
  return (
    <section
      aria-label={"Mine dossier for " + mine.name}
      className={styles.sheet}
    >
      <header className={styles.header}>
        <div>
          <small>Mine dossier</small>
          <h2>{mine.name}</h2>
        </div>
        <button type="button" onClick={share}>
          {shared || "Share site link"}
        </button>
      </header>
      {shareLink && (
        <input
          aria-label="Site link to copy"
          value={shareLink}
          readOnly
          onFocus={(e) => e.target.select()}
        />
      )}
      <div className={styles.tabs}>
        {(
          [
            ["sources", "Source review"],
            ["compare", "Compare mines"],
            ["ask", "Ask ACI"],
          ] as const
        ).map(([id, label]) => (
          <button
            type="button"
            key={id}
            onClick={() => selectTab(id)}
            aria-pressed={expanded && id === tab}
          >
            {label}
          </button>
        ))}
        {expanded && (
          <button
            type="button"
            className={styles.hide}
            onClick={() => onExpanded(false)}
          >
            Close dossier
          </button>
        )}
      </div>
      {expanded && (!mine.historical_review || tab === "compare") && (
        <p className={styles.screeningNote}>
          Tonnages, grades, bycatch and scores are illustrative screening inputs.
          Confirm the inventory, assays and recovery before assessing value.
        </p>
      )}
      {expanded && tab === "sources" && mine.historical_review && (
        <div className={styles.body}>
          <h3>{mine.historical_review.name}</h3>
          <p>{mine.historical_review.finding}</p>
          <p>
            <a href={mine.historical_review.sourceURL}>{mine.historical_review.sourceTitle}, p. {mine.historical_review.sourcePage}</a> ·{" "}
            <a href={mine.historical_review.publicationURL}>USGS publication record</a>
          </p>
          <h4>What still needs verification</h4>
          <ul>{mine.historical_review.unresolved.map(question => <li key={question}>{question}</li>)}</ul>
          <p>{mine.historical_review.nextStep}</p>
          <p>{mine.historical_review.mapNote} <a href={mine.historical_review.mapSourceURL}>View USGS plate 1</a></p>
          <a href="/sample-report.pdf">Download the dated sample report (PDF)</a>
        </div>
      )}
      {expanded && tab === "sources" && !mine.historical_review && (
        <div className={styles.body}>
          <HistoryNotes mine={mine} />
          {mine.inventory_note && <p className={styles.inventory}>{mine.inventory_note}</p>}
          <h3>Review the mine record</h3>
          <p>
            Choose the themes to include in a streamed briefing. The excerpts
            come from this demo mine record. The named sources indicate where a
            field team could verify them.
          </p>
          <div className={styles.themeGrid}>
            {reviewThemes.map((t) => (
              <label key={t.id}>
                <input
                  type="checkbox"
                  disabled={busy}
                  checked={layers.includes(t.id)}
                  onChange={(e) =>
                    setLayers((prior) =>
                      e.target.checked
                        ? [...prior, t.id]
                        : prior.filter((id) => id !== t.id),
                    )
                  }
                />
                <span>
                  <b>{t.label}</b>
                  <small>{t.source}</small>
                </span>
              </label>
            ))}
          </div>
          <button
            type="button"
            className={styles.primary}
            onClick={generate}
            disabled={!layers.length || busy}
          >
            {busy
              ? "Preparing briefing…"
              : results.length
                ? "Run briefing again"
                : "Generate site briefing"}
          </button>
          {busy && (
            <span role="status">
              {" "}
              {Object.keys(checks).length} of {layers.length} themes reviewed
            </span>
          )}
          {error && <p role="alert">{error}</p>}
          {Object.keys(checks).length > 0 && (
            <dl className={styles.checks}>
              {reviewThemes
                .filter((t) => checks[t.id])
                .map((t) => (
                  <div key={t.id}>
                    <dt>{t.label}</dt>
                    <dd>{checks[t.id]}</dd>
                  </div>
                ))}
            </dl>
          )}
          {results.map((r) => (
            <article key={r.title} className={styles.result}>
              <h4>{r.title}</h4>
              <p>{r.body}</p>
            </article>
          ))}
        </div>
      )}
      {expanded && tab === "compare" && (
        <div className={styles.body}>
          <label>
            Compare {mine.name} with
            <select
              value={compare}
              onChange={(e) => setCompare(e.target.value)}
            >
              <option value="">Select a second mine</option>
              {MINES.filter((m) => m.id !== mine.id).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {m.town}
                </option>
              ))}
            </select>
          </label>
          {other && (
            <>
              {(mine.inventory_note || other.inventory_note) && (
                <p className={styles.inventory}>
                  {mine.inventory_note || other.inventory_note}
                </p>
              )}
              <table>
                <thead>
                  <tr>
                    <th>Record field</th>
                    <th>{mine.name}</th>
                    <th>{other.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {compareFields.map(([name, read]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td>{read(mine)}</td>
                      <td>{read(other)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <HistoryNotes mine={mine} />
              <HistoryNotes mine={other} />
              <a href={reportPath(other.id)}>Explore {other.name} in 3D →</a>
            </>
          )}
        </div>
      )}
      {expanded && tab === "ask" && (
        <div className={styles.body}>
          <h3>Ask ACI about {mine.name}</h3>
          <div aria-live="polite">
            {chat.map((m, i) => (
              <div className={styles.message} key={i}>
                <small>{m.who}</small>
                <p>{m.text}</p>
              </div>
            ))}
            {asking && <p>Reading the mine record…</p>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask();
            }}
          >
            <label>
              Question about this site
              <input
                maxLength={2400}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What should a field team verify first?"
              />
            </label>
            <button
              className={styles.primary}
              disabled={asking || !question.trim()}
            >
              Ask ACI
            </button>
          </form>
          <p>AI chat uses Anthropic. Use public information only. <a href="/privacy">Privacy</a></p>
          {chatError && <p role="alert">{chatError}</p>}
        </div>
      )}
    </section>
  );
}
