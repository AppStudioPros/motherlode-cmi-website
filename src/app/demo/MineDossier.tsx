"use client";
import { useEffect, useRef, useState } from "react";
import { MINES, type Mine } from "./_data/mines";
import { EvidenceBadge, type EvidenceKind } from "@/components/Evidence";
import { themeEvidence, reviewThemes } from "./_data/review";
import { readReport } from "./demo-logic";
import styles from "./dossier.module.css";

type Tab = "sources" | "compare";
type Result = { title: string; body: string; evidence: EvidenceKind };
type ScanEvent = {
  type: string;
  message?: string;
  layer?: string;
  summary?: string;
  title?: string;
  body?: string;
  value?: number;
  evidence?: EvidenceKind;
};
type Field = [string, (m: Mine) => string, (m: Mine) => EvidenceKind];
const compareFields: Field[] = [
  [
    "Screening score",
    (m) =>
      m.redig_potential_score === null
        ? "Unscored"
        : m.redig_potential_score + " / 100",
    (m) => m.evidence.inventory,
  ],
  [
    "Primary commodity",
    (m) => m.commodity_primary,
    (m) => m.evidence.commodities,
  ],
  [
    "Secondary commodities",
    (m) => m.commodities_secondary.join(", ") || "Unreported",
    (m) =>
      m.commodities_secondary.length ? m.evidence.commodities : "Unverified",
  ],
  [
    "Possible bycatch",
    (m) => m.critical_minerals_bycatch?.join(" · ") || "Unreported",
    (m) => (m.critical_minerals_bycatch?.length ? "Modeled" : "Unverified"),
  ],
  [
    "Tailings estimate",
    (m) => m.tailings_volume_estimate,
    (m) => m.evidence.inventory,
  ],
  [
    "Grade range",
    (m) =>
      m.estimated_remaining_grade_low === m.estimated_remaining_grade_high
        ? m.estimated_remaining_grade_low
        : m.estimated_remaining_grade_low +
          " to " +
          m.estimated_remaining_grade_high,
    (m) => m.evidence.inventory,
  ],
  ["Dated records", (m) => m.operational_period, (m) => m.evidence.history],
  ["Final closure", (m) => m.close_reason, (m) => m.evidence.closure],
  ["Past recovery", (m) => m.recovery_method_used, (m) => m.evidence.recovery],
  [
    "Option to test",
    (m) => m.modern_recovery_method,
    (m) => (m.redig_potential_score === null ? "Unverified" : "Modeled"),
  ],
  ["Host geology", (m) => m.geological_formation, (m) => m.evidence.geology],
  ["Mercury risk", (m) => m.mercury_risk, (m) => m.evidence.hazards],
  ["Claims & access", (m) => m.claim_status, (m) => m.evidence.claims],
  [
    "Funding eligibility",
    (m) => m.federal_funding_eligible?.join(" · ") || "Unreported",
    () => "Unverified",
  ],
];

function reportPath(id: string) {
  return "/demo?pin=" + encodeURIComponent(id) + "&view=3d";
}

function HistoryNotes({ mine }: { mine: Mine }) {
  const ref = mine.historical_review;
  if (ref)
    return (
      <p>
        <EvidenceBadge kind="Historical" /> {ref.finding}{" "}
        <a href={ref.sourceURL}>
          {ref.sourceTitle}, p. {ref.sourcePage} ↗
        </a>
      </p>
    );
  if (!mine.history_events?.length)
    return (
      <p>
        <EvidenceBadge kind="Unverified" /> {mine.name} · {mine.close_reason}
      </p>
    );
  return (
    <section
      className={styles.chronology}
      aria-label={mine.name + " source timeline"}
    >
      <h3>
        {mine.name} <EvidenceBadge kind="Historical" />
      </h3>
      {mine.history_events.map((event) => (
        <div key={event.year + event.url + event.text}>
          <strong>{event.year}</strong>
          <p>
            {event.text}{" "}
            <a href={event.url} target="_blank" rel="noopener noreferrer">
              {event.source} ↗
            </a>
          </p>
        </div>
      ))}
      <p>
        <EvidenceBadge kind="Unverified" /> {mine.close_reason}
      </p>
      {mine.id === "caribou" && (
        <p><a href="/validation">Trace the evidence and see what still needs testing →</a></p>
      )}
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
  const scan = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      scan.current?.abort();
    },
    [],
  );
  const other = MINES.find((m) => m.id === compare);
  const selectTab = (next: Tab) => {
    setTab(next);
    onExpanded(true);
  };
  async function share() {
    const report = new URL(reportPath(mine.id), location.origin);
    if (new URLSearchParams(location.search).get("view") === "2d")
      report.searchParams.set("view", "2d");
    const url = report.href;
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
          setResults((old) => [
            ...old,
            {
              title: e.title!,
              body: e.body!,
              evidence: e.evidence ?? "Unverified",
            },
          ]);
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
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => window.dispatchEvent(new Event("cmi:ask-aci"))}
        >
          Ask ACI
        </button>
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
      {expanded && (mine.redig_potential_score !== null ||
        (tab === "compare" && other && other.redig_potential_score !== null)) && (
        <p className={styles.screeningNote}>
          <EvidenceBadge kind="Modeled" /> On scored records, tonnages, grades, bycatch and scores
          are illustrative screening inputs. Confirm the inventory, assays and
          recovery before assessing value.
        </p>
      )}
      {expanded && tab === "sources" && mine.historical_review && (
        <div className={styles.body}>
          <h3>
            {mine.historical_review.name} <EvidenceBadge kind="Historical" />
          </h3>
          <p>{mine.historical_review.finding}</p>
          <p>
            <a href={mine.historical_review.sourceURL}>
              {mine.historical_review.sourceTitle}, p.{" "}
              {mine.historical_review.sourcePage}
            </a>{" "}
            ·{" "}
            <a href={mine.historical_review.publicationURL}>
              USGS publication record
            </a>
          </p>
          <h4>
            <EvidenceBadge kind="Unverified" /> Open questions
          </h4>
          <ul>
            {mine.historical_review.unresolved.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
          <p>{mine.historical_review.nextStep}</p>
          <p>
            {mine.historical_review.mapNote}{" "}
            <a href={mine.historical_review.mapSourceURL}>View USGS plate 1</a>
          </p>
          <a href="/sample-report.pdf">
            Download the dated sample report (PDF)
          </a>
        </div>
      )}
      {expanded && tab === "sources" && !mine.historical_review && (
        <div className={styles.body}>
          <HistoryNotes mine={mine} />
          {mine.inventory_note && (
            <p className={styles.inventory}>{mine.inventory_note}</p>
          )}
          <p>
            <EvidenceBadge kind="Unverified" /> {mine.location_basis}
          </p>
          <h3>Review the mine record</h3>
          <p>
            Choose which parts of this demo record to include. The sources below
            are places to check next. This briefing does not search them live.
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
                    <dt>
                      {t.label}{" "}
                      <EvidenceBadge kind={themeEvidence(mine, t.id)} />
                    </dt>
                    <dd>{checks[t.id]}</dd>
                  </div>
                ))}
            </dl>
          )}
          {results.map((r) => (
            <article key={r.title} className={styles.result}>
              <h4>
                {r.title} <EvidenceBadge kind={r.evidence} />
              </h4>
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
              {[mine, other].map((record) => record.inventory_note && (
                <p className={styles.inventory} key={record.id}>
                  <strong>{record.name}</strong> · {record.inventory_note}
                </p>
              ))}
              <div
                className={styles.compare}
                tabIndex={0}
                role="region"
                aria-label="Comparison of mine evidence"
              >
                <table>
                  <thead>
                    <tr>
                      <th>Record field</th>
                      <th scope="col">{mine.name}</th>
                      <th scope="col">{other.name}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compareFields.map(([name, read, kind]) => (
                      <tr key={name}>
                        <th scope="row">{name}</th>
                        {[mine, other].map((record) => (
                          <td key={record.id}>
                            <EvidenceBadge kind={kind(record)} />
                            {read(record) !== kind(record) && (
                              <div>{read(record)}</div>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <HistoryNotes mine={mine} />
              <HistoryNotes mine={other} />
              <a href={reportPath(other.id)}>Explore {other.name} in 3D →</a>
            </>
          )}
        </div>
      )}
    </section>
  );
}
