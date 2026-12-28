"use client";

import { useState, useRef } from "react";
import Icon from "@/components/FieldIcons";
import { EvidenceBadge } from "@/components/Evidence";
import evidence from "../demo/_data/caribou.json";
import example from "./lantern.json";
import { ledger, sources, reconcile } from "./replay.mjs";
import s from "./validation.module.css";

const format = (n: number) => n.toLocaleString("en-US");
const { before, after } = evidence.assays;
const added = after - before;
const outcomes = {
  match: "Match",
  missing: "Missing",
  duplicate: "Copy",
  conflict: "Conflict",
};
const decisions = [
  {
    title: "Check originals first",
    reason: "A conflicting value could change the decision.",
    next: "Verify the flagged records against original certificates and logs before changing the ledger.",
  },
  {
    title: "Prioritize missing rows",
    reason: "The infill and channel records are missing.",
    next: "Trace the two absent IDs first. Keep the conflicting value on hold and exclude the copy.",
  },
];

function HistoricalFinding() {
  return (
    <div className={s.finding}>
      <div className={s.kicker}>
        <EvidenceBadge kind="Historical" /> Cross Mine · 2011
      </div>
      <h3>What SRK found</h3>
      <p>
        SRK compared the electronic file with drill logs, maps and certificates.
        It found gaps in the 1993–94 infill assays and missing underground
        channel samples.
      </p>
      <div className={s.bar}>
        <span>Original file</span>
        <strong>{format(before)}</strong>
      </div>
      <div className={s.track}>
        <i style={{ width: (100 * before) / after + "%" }} />
      </div>
      <div className={s.bar}>
        <span>After SRK’s review</span>
        <strong>{format(after)}</strong>
      </div>
      <div className={s.track}>
        <i style={{ width: (100 * before) / after + "%" }} />
      </div>
      <p>
        <b>
          +{format(added)} assay values ({((100 * added) / before).toFixed(1)}%)
        </b>{" "}
        in the database. The increase measures record count. It says nothing
        about an increase in metal or ore.
      </p>
      <p>
        SRK verified 92% of the assay data. Of that verified portion, 57% traced
        to certificates and 43% to drill logs. These are SRK’s findings. CMI
        performance remains untested on the original records.
      </p>
      <a href={evidence.sources.srk} target="_blank" rel="noreferrer">
        SRK · NI 43-101 report, §12.1 ↗
      </a>
    </div>
  );
}

export function Replay() {
  const [checked, check] = useState(false);
  const [choice, choose] = useState(-1);
  const [notes, setNotes] = useState(decisions.map((d) => d.reason));
  const reason = notes[choice] || "";
  const panel = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  function show(target: typeof panel) {
    requestAnimationFrame(() => {
      target.current?.focus({ preventScroll: true });
      target.current?.scrollIntoView({ block: "start" });
    });
  }
  const [revealed, reveal] = useState(false);
  const rows = checked ? reconcile(ledger, sources) : [];
  const count = (status: string) =>
    rows.filter((row) => row.status === status).length;
  function reset() {
    check(false);
    choose(-1);
    setNotes(decisions.map((d) => d.reason));
    show(panel);
    reveal(false);
  }
  return (
    <section className={s.section} id="compare">
      <div className={s.side}>
        <div className={s.kicker}>01 &nbsp; / &nbsp; Historical replay</div>
        <h2>Which rows belong in the ledger?</h2>
        <p>
          Compare six source entries with a three-row spreadsheet. Decide what
          to check first, then see what SRK found in the real Cross Mine
          database.
        </p>
        <p className={s.muted}>
          The practice records are fictional. This exercise runs in your browser
          and sends no data or requests to an operator.
        </p>
        <a href="#pilot">How we’d test CMI →</a>
      </div>
      <div ref={panel} tabIndex={-1} className={s.panel}>
        <div className={s.top} data-aci-avoid>
          <div className={s.kicker}>
            <Icon name="layers" size={18} /> Practice ledger
          </div>
          <EvidenceBadge kind="Modeled" />
        </div>
        <div className={s.body}>
          <p className={s.caption} data-aci-avoid>
            Simulated silver · g/t
          </p>
          <table
            data-aci-avoid
            className={s.table}
            aria-label="Fictional practice records"
          >
            <thead>
              <tr>
                <th>ID</th>
                <th>Record</th>
                <th>Source</th>
                <th>Ledger</th>
                <th>Check</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((item, index) => {
                const state = rows[index]?.status;
                return (
                  <tr key={item.id + item.kind}>
                    <th scope="row">{item.id}</th>
                    <td>{item.kind}</td>
                    <td>{item.value}</td>
                    <td>
                      {ledger.find((l) => l.id === item.id)?.value ?? "—"}
                    </td>
                    <td data-state={state}>{state ? outcomes[state] : "·"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!checked ? (
            <button
              type="button"
              className={s.primary}
              onClick={() => {
                check(true);
                show(summary);
              }}
            >
              Compare records <Icon name="arrow" size={17} />
            </button>
          ) : (
            <>
              <div
                role="status"
                ref={summary}
                tabIndex={-1}
                className={s.summary}
              >
                {count("missing")} missing · {count("conflict")} conflict ·{" "}
                {count("duplicate")} copy · {count("match")} matches
              </div>
              <p>
                <b>ACI suggestion · simulated</b> Check C-03 against the
                original lab sheet. Trace I-04 and C-05 before adding them.
                Count D-02 once.
              </p>
              {!revealed ? (
                <>
                  <fieldset className={s.options}>
                    <legend>What would you do first?</legend>
                    {decisions.map(({ title }, i) => (
                      <label key={title}>
                        <input
                          type="radio"
                          name="review"
                          checked={choice === i}
                          onChange={() => {
                            choose(i);
                          }}
                        />
                        {title}
                      </label>
                    ))}
                  </fieldset>
                  {choice >= 0 && (
                    <label className={s.reason}>
                      Your reason · edit the example
                      <textarea
                        maxLength={240}
                        value={reason}
                        onChange={(e) =>
                          setNotes(
                            notes.map((n, i) =>
                              i === choice ? e.target.value : n,
                            ),
                          )
                        }
                      />
                    </label>
                  )}
                  <button
                    type="button"
                    disabled={!reason.trim()}
                    className={s.primary}
                    onClick={() => {
                      reveal(true);
                      show(outcome);
                    }}
                  >
                    Reveal SRK’s findings <Icon name="down" size={16} />
                  </button>
                </>
              ) : (
                <div role="status" ref={outcome} tabIndex={-1}>
                  <p>
                    <b>Your call</b> · {decisions[choice].title}
                  </p>
                  <p className={s.why}>{reason.trim()}</p>
                  <p>
                    <b>Next step</b> · {decisions[choice].next}
                  </p>
                  <HistoricalFinding />
                </div>
              )}
              <button type="button" className={s.reset} onClick={reset}>
                <Icon name="reset" size={15} /> Start over
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function FictionalMine() {
  const [min, max] = example.silver;
  const [grade, setGrade] = useState((min + max) / 2);
  return (
    <section className={s.section} id="fictional">
      <div>
        <div className={s.kicker}>04 &nbsp; / &nbsp; Fictional mine</div>
        <h2>{example.name}</h2>
        <p>
          This invented site has no physical location. Every input here is an
          assumption and belongs only to Lantern Peak.
        </p>
        <p>
          Assume stamp milling and selective flotation in the past. Flotation
          and selective leaching are hypothetical options. No tests establish
          recovery.
        </p>
        <a href="#records">Back to the public record ↑</a>
      </div>
      <div className={s.panel}>
        <div className={s.top} data-aci-avoid>
          <div className={s.kicker}>
            <Icon name="sample" size={18} /> Fictional inputs
          </div>
          <EvidenceBadge kind="Modeled" />
        </div>
        <div className={s.body}>
          <dl data-aci-avoid className={s.inputs}>
            <div>
              <dt>Assumed tailings</dt>
              <dd>{format(example.tons)} short tons</dd>
            </div>
            <div>
              <dt>Lead + zinc</dt>
              <dd>{example.leadZinc.join("–")}% combined</dd>
            </div>
            <div>
              <dt>Germanium</dt>
              <dd>{example.germanium.join("–")} g/t</dd>
            </div>
            <div>
              <dt>Other targets</dt>
              <dd>Indium, bismuth</dd>
            </div>
            <div>
              <dt>Scripted score</dt>
              <dd>{example.score}/100 · fixed example</dd>
            </div>
          </dl>
          <label data-aci-avoid className={s.slider}>
            <span>
              Silver grade <b>{grade} troy oz / short ton</b>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value))}
              aria-label="Fictional silver grade"
              aria-valuetext={grade + " troy ounces per short ton"}
            />
            <span>
              {min} oz/ton <span>{max} oz/ton</span>
            </span>
          </label>
          <div className={s.result} data-aci-avoid>
            <span>Modeled silver content</span>
            <output>{format(grade * example.tons)} troy oz</output>
            <p>
              Assumed mass × grade. Recoverable metal and economic value remain
              unknown. The scripted score is independent of this calculation.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
