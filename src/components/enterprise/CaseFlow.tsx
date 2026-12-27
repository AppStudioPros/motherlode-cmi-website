"use client";
import { useState } from "react";
import Icon from "../FieldIcons";
import { LOT, gates, plans, currency, reasons } from "../market/case";
import { work, dates, type Tools, type Area } from "./workflow";
import s from "./CommandCenter.module.css";
import { AreaIcon } from "./AreaIcon";

export function PadMap() {
  const [pad, setPad] = useState(1);
  return (
    <figure className={s.aerial}>
      <div className={s.photo}>
        <img
          alt="Illustrative overhead view of two copper stockpiles connected by a haul road"
          width="1152"
          height="768"
          src="/pad-b.webp"
        />
        <span className={s.aerialTag}>
          <Icon name="layers" size={15} />
          Material movement
        </span>
        <svg
          className={s.route}
          aria-hidden="true"
          viewBox="0 0 750 500"
          preserveAspectRatio="none"
        >
          <path
            d="M157 310 Q170 120 316 200 T562 200"
            stroke="#181414a3"
            strokeWidth="5"
            fill="none"
          />
          <path
            d="M157 310 Q170 120 316 200 T562 200"
            fill="none"
            stroke="#fff6d8"
            strokeWidth="2.6"
            strokeDasharray="8 8"
          />
        </svg>
        {["A", "B"].map((n, i) => (
          <button
            key={n}
            aria-label={"Inspect Pad " + n}
            aria-pressed={i === pad}
            style={{ left: i ? "75%" : "21%", top: i ? "40%" : "62%" }}
            onClick={() => setPad(i)}
          >
            <span>Pad {n}</span>
            <i />
          </button>
        ))}
        <small>Illustrative site view</small>
      </div>
      <figcaption aria-live="polite">
        <div>
          <small>{pad ? "Apr 24 · Pad B" : "Mar 3 · Pad A"}</small>
          <strong>
            {pad
              ? "Lot moved to a new pad"
              : "Original assay · " + LOT.oldGrade}
          </strong>
        </div>
        <div>
          <small>Material</small>
          <strong>18,000 short tons</strong>
        </div>
      </figcaption>
    </figure>
  );
}
function Alert({ go, advance }: Tools) {
  const issues: [Area, string, string][] = [
    ["Lab", "Assay predates the move", "The March sample came from Pad A."],
    [
      "Calendar",
      "Ridge crew unavailable",
      "Assigned to another site through Wednesday.",
    ],
    [
      "Equipment",
      "Inspection overdue",
      "Unit U-12 is on hold for maintenance.",
    ],
  ];
  return (
    <>
      <div className={s.inquiry}>
        <div className={s.inquiryIcon}>
          <Icon name="market" size={23} />
        </div>
        <div>
          <h2>Summit Metals wants a current assay</h2>
          <p>18,000 short tons of copper tailings · Buyer deadline May 10</p>
        </div>
        <button onClick={() => go("Messages")}>
          Read inquiry <Icon name="diagonal" size={16} />
        </button>
      </div>
      <div className={s.pair}>
        <PadMap />
        <section className={s.panel}>
          <div className={s.kicker}>
            <Icon name="aci" size={19} /> ACI assessment <span>7:42 AM</span>
          </div>
          <h2>Three issues need review.</h2>
          <div className={s.issues}>
            {issues.map(([area, title, sub], i) => (
              <button key={area} onClick={() => go(area)}>
                <i data-warn={i === 2}>
                  <AreaIcon area={area} />
                </i>
                <div>
                  <b>{title}</b>
                  <p>{sub}</p>
                </div>
                <Icon name="next" size={16} />
              </button>
            ))}
          </div>
          <button className={s.primary} onClick={() => advance()}>
            Review crew options <Icon name="arrow" size={17} />
          </button>
        </section>
      </div>
      <div className={s.summary}>
        <button onClick={() => go("Portfolio")}>
          <AreaIcon area="Portfolio" />
          <div>
            <small>Prior week · 3 sites</small>
            <b>62,700 short tons</b>
          </div>
          <Icon name="diagonal" size={16} />
        </button>
        <button onClick={() => go("Safety")}>
          <AreaIcon area="Safety" />
          <div>
            <small>Work authorization</small>
            <b>3 checks pending</b>
          </div>
          <Icon name="diagonal" size={16} />
        </button>
        <button onClick={() => go("Buyer")}>
          <AreaIcon area="Buyer" />
          <div>
            <small>Marketplace · CB-18</small>
            <b>Review needed</b>
          </div>
          <Icon name="diagonal" size={16} />
        </button>
      </div>
    </>
  );
}
function Plan({ data, patch, go, advance }: Tools) {
  const { p, changed } = work(data);
  const canSubmit = data.reason !== "Other" || !!data.why.trim();
  return (
    <div className={s.pair}>
      <section className={s.panel}>
        <div className={s.kicker}>
          <Icon name="aci" /> ACI recommendation
        </div>
        <h2>Hold the lot and resample.</h2>
        <p className={s.sub}>
          ACI recommends Cedar for the lower cost. Pick a crew to compare the
          estimated assay date and field budget.
        </p>
        <div className={s.options}>
          {plans.map((plan, i) => (
            <button
              key={i}
              onClick={() => {
                if (data.plan !== i) patch({ plan: i, reason: "", why: "" });
              }}
              aria-pressed={data.plan === i}
            >
              <div>
                <b>{plan.crew} crew</b>
                <span>{i === 0 ? "ACI pick" : "Earlier result"}</span>
                <strong>{currency(plan.cost)}</strong>
              </div>
              <p>
                {plan.slot} · {plan.time} → report May {5 + plan.labDay}
              </p>
              <small>{plan.detail}</small>
            </button>
          ))}
        </div>
        <button className={s.textButton} onClick={() => go("Calendar")}>
          Check the shift calendar <Icon name="arrow" size={16} />
        </button>
      </section>
      <section className={s.panel}>
        <div className={s.kicker}>
          <Icon name="pick" /> Supervisor decision
        </div>
        <h2>{changed ? "Switch to Aspen" : "Keep Cedar"}</h2>
        <div className={s.numbers}>
          <div>
            <small>Estimate</small>
            <strong>{currency(p.cost)}</strong>
          </div>
          <div>
            <small>Buyer buffer</small>
            <strong>
              {5 - p.labDay} {changed ? "days" : "day"}
            </strong>
          </div>
          <div>
            <small>vs. ACI</small>
            <strong>{changed ? "+$400" : "$0"}</strong>
          </div>
        </div>
        <label className={s.label}>
          Reason for your choice
          <select
            value={data.reason}
            onChange={(e) => patch({ reason: e.target.value })}
          >
            <option value="">{p.reason}</option>
            {reasons.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className={s.label}>
          Supervisor note{" "}
          {data.reason === "Other" ? "(required)" : "(optional)"}
          <textarea
            value={data.why}
            maxLength={280}
            onChange={(e) => patch({ why: e.target.value })}
            placeholder="What did the system miss? Use fictional details."
          />
        </label>
        <p className={s.sub}>
          Approval requests a new assay and reserves the crew. Fieldwork stays
          on hold until the checks pass.
        </p>
        <button
          disabled={!canSubmit}
          className={s.primary}
          onClick={() => advance()}
        >
          Approve {p.crew} &amp; request sample <Icon name="arrow" size={17} />
        </button>
      </section>
    </div>
  );
}
export function Checks({ data, patch }: Tools) {
  const { active, lab, p } = work(data);
  const details = [
    "Operator · Pad B",
    "Field lead · " + p.crew,
    "Maintenance · " + p.slot + " at " + p.check,
  ];
  return (
    <div className={s.checks}>
      {gates.map((item, i) => (
        <label key={item} data-checked={data.checks[i]}>
          <input
            type="checkbox"
            checked={data.checks[i]}
            disabled={!active || lab}
            onChange={(e) =>
              patch({
                checks: data.checks.map((v, j) =>
                  j === i ? e.target.checked : v,
                ),
              })
            }
          />
          <span>
            <b>{item}</b>
            <small>
              {active
                ? details[i]
                : [
                    "Operator confirmation required",
                    "Waiting for crew selection",
                    "Overdue · Unit held",
                  ][i]}
            </small>
          </span>
        </label>
      ))}
    </div>
  );
}
function Dispatch(ctx: Tools) {
  const { data, go, advance } = ctx;
  const { p } = work(data);
  const count = data.checks.filter(Boolean).length;
  const entries: [Area, string, string][] = [
    ["Calendar", p.crew + " crew reserved", p.slot + " · " + p.time],
    ["Messages", "Crew notified", "Simulated text acknowledged"],
    [
      "Equipment",
      "Inspection scheduled",
      "U-12 · " + p.slot + " at " + p.check,
    ],
    ["Lab", "Lab request opened", "CB-18-B · Pad B"],
    ["Buyer", "Marketplace updated", "Sample pending · lot held"],
  ];
  return (
    <div className={s.pair}>
      <section className={s.panel}>
        <div className={s.kicker}>
          <Icon name="check" /> Approved · 7:58 AM
        </div>
        <h2>Five updates from one decision.</h2>
        <div className={s.issues}>
          {entries.map(([a, t, body]) => (
            <button key={a} onClick={() => go(a)}>
              <i>
                <AreaIcon area={a} />
              </i>
              <div>
                <b>{t}</b>
                <p>{body}</p>
              </div>
              <Icon name="diagonal" size={16} />
            </button>
          ))}
        </div>
      </section>
      <section className={s.panel}>
        <div className={s.kicker}>
          <AreaIcon area="Safety" /> Field clearance <span>{count} / 3</span>
        </div>
        <h2>{count === 3 ? "Ready for sampling." : "Fieldwork is on hold."}</h2>
        <p className={s.sub}>
          Simulate each team’s sign-off below. A schedule change alone can’t
          authorize work.
        </p>
        <Checks {...ctx} />
        <button
          className={s.primary}
          disabled={count !== 3}
          onClick={() => advance()}
        >
          Simulate collection &amp; view results <Icon name="arrow" size={17} />
        </button>
      </section>
    </div>
  );
}
export function Chemistry() {
  return (
    <div className={s.chemistry}>
      <div>
        <small>Original · Pad A</small>
        <strong>{LOT.oldGrade}</strong>
        <p>Archive only</p>
      </div>
      <Icon name="arrow" size={23} />
      <div>
        <small>New · Pad B</small>
        <strong>{LOT.newGrade}</strong>
        <p>CB-18-B</p>
      </div>
    </div>
  );
}
function LabDecision({ data, patch, advance, go }: Tools) {
  const { p, resultDate } = work(data);
  const hold = data.decision === "hold";
  return (
    <div className={s.pair}>
      <section className={s.panel}>
        <div className={s.kicker}>
          <Icon name="sample" /> Assay received <span>{resultDate}</span>
        </div>
        <h2>The new sample meets both limits.</h2>
        <Chemistry />
        <p className={s.sub}>
          The new sample measures 0.05 percentage points less copper. It can’t
          establish recovery, grade across the lot or profitability.
        </p>
        <dl className={s.rows}>
          <div>
            <dt>Copper floor · {LOT.minimum}</dt>
            <dd>{LOT.newGrade}</dd>
          </div>
          <div>
            <dt>Arsenic ceiling · {LOT.limit}</dt>
            <dd>{LOT.impurity}</dd>
          </div>
          <div>
            <dt>Field and lab cost</dt>
            <dd>{currency(p.actualCost)}</dd>
          </div>
        </dl>
        <button className={s.textButton} onClick={() => go("Lab")}>
          Trace sample custody <Icon name="arrow" size={16} />
        </button>
      </section>
      <section className={s.panel}>
        <div className={s.kicker}>
          <Icon name="aci" /> ACI suggests a pilot review
        </div>
        <h2>What should the buyer see?</h2>
        <p className={s.sub}>
          Choose one option. Your draft stays private until you advance to day 30.
          Crew details, costs and notes stay internal.
        </p>
        <div className={s.options}>
          <button
            onClick={() => patch({ decision: "pilot" })}
            aria-pressed={data.decision === "pilot"}
          >
            <b>Share the assay for pilot review</b>
            <p>
              Send the sample result to the simulated buyer. Keep commercial
              terms open.
            </p>
          </button>
          <button
            onClick={() => patch({ decision: "hold" })}
            aria-pressed={hold}
          >
            <b>Hold for independent confirmation</b>
            <p>Keep the new numbers private and request more evidence.</p>
          </button>
        </div>
        <label className={s.label}>
          Reviewer note (optional)
          <input
            maxLength={200}
            value={data.labReason}
            onChange={(e) => patch({ labReason: e.target.value })}
            placeholder="Why this decision?"
          />
        </label>
        <button
          className={s.primary}
          disabled={!data.decision}
          onClick={() => advance()}
        >
          Advance to day 30 <Icon name="arrow" size={17} />
        </button>
      </section>
    </div>
  );
}
function Results({ ctx, restart }: { ctx: Tools; restart: () => void }) {
  const { data, patch, go } = ctx;
  const { p, changed, hold, reason, followUp } = work(data);
  const variance = p.actualCost - p.cost,
    days = p.actualDays - p.labDay;
  const choices = [
    "Adopt for this case",
    "Revise the plan",
    "Defer for review",
  ];
  return (
    <>
      <div className={s.inquiry}>
        <div className={s.inquiryIcon}>
          <Icon name={hold ? "history" : "sample"} size={22} />
        </div>
        <div>
          <h2>
            {hold
              ? "The lot remains on hold."
              : "Summit Metals requested a pilot."}
          </h2>
          <p>
            {hold
              ? "The assay stayed private. An independent check is still pending."
              : "The buyer received the updated assay. Pilot scope and costs remain open."}{" "}
            No sale or revenue is recorded.
          </p>
        </div>
        <button onClick={() => go("Buyer")}>
          Buyer view <Icon name="diagonal" size={16} />
        </button>
      </div>
      <div className={s.pair}>
        <section className={s.panel}>
          <div className={s.kicker}>
            <Icon name="chart" /> Forecast vs. outcome
          </div>
          <h2>{changed ? "You chose Aspen." : "You kept Cedar."}</h2>
          <p className={s.sub}>{reason}</p>
          <div className={s.comparison}>
            <div>
              <b>Field + lab</b>
              <b>Crew</b>
              <b>Report</b>
              <b>Cost</b>
            </div>
            {[
              [plans[0].crew, plans[0].labDay, plans[0].cost],
              [p.crew, p.labDay, p.cost],
              [p.crew, p.actualDays, p.actualCost],
            ].map(([crew, day, cost], i) => (
              <div key={i}>
                <span>{["ACI forecast", "Your plan", "Actual (sim.)"][i]}</span>
                <span>{crew}</span>
                <span>Day {day}</span>
                <span>{currency(+cost)}</span>
                <i style={{ width: 100 * (+cost / 3200) + "%" }} />
              </div>
            ))}
          </div>
          <p className={s.highlight} data-late={days > 0 || variance > 0}>
            {currency(Math.abs(variance))} {variance > 0 ? "over" : "under"}{" "}
            your budget · {days ? "One day later than planned" : "On schedule"}
          </p>
          <p className={s.sub}>
            {p.delta}. The report arrived{" "}
            {changed ? "two days before the deadline" : "on the deadline"}. The
            alternative crew’s outcome is unknown.
          </p>
          <button className={s.textButton} onClick={() => go("Log")}>
            Read decision log <Icon name="arrow" size={16} />
          </button>
        </section>
        <section className={s.panel}>
          <div className={s.kicker}>
            <Icon name="aci" /> ACI · Next review
          </div>
          <h2>What should change next time?</h2>
          <p className={s.sub}>
            {followUp}
          </p>
          {data.reviewSaved ? (
            <div className={s.saved} role="status">
              <b>Review saved in this tab</b>
              <p>{data.learning}</p>
              <p>{data.revision}</p>
              <button
                className={s.textButton}
                onClick={() => patch({ reviewSaved: false })}
              >
                Edit review
              </button>
            </div>
          ) : (
            <>
              <label className={s.label}>
                Supervisor response
                <select
                  value={data.learning || choices[0]}
                  onChange={(e) => patch({ learning: e.target.value })}
                >
                  {choices.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className={s.label}>
                What did ACI miss?{" "}
                {data.learning === choices[1] ? "(required)" : "(optional)"}
                <textarea
                  value={data.revision}
                  maxLength={400}
                  onChange={(e) => patch({ revision: e.target.value })}
                  placeholder="Record your experience and the next check."
                />
              </label>
              <button
                className={s.primary}
                disabled={data.learning === choices[1] && !data.revision.trim()}
                onClick={() =>
                  patch({
                    learning: data.learning || choices[0],
                    reviewSaved: true,
                  })
                }
              >
                Record review <Icon name="check" size={17} />
              </button>
            </>
          )}
          <div className={s.actions}>
            <button className={s.textButton} onClick={restart}>
              <Icon name="reset" size={16} />
              Try another plan
            </button>
            <a className={s.textButton} href="/marketplace#market-demo">
              Marketplace <Icon name="diagonal" size={16} />
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
export default function CaseFlow({
  restart,
  ...ctx
}: Tools & { restart: () => void }) {
  switch (ctx.data.step) {
    case 0:
      return <Alert {...ctx} />;
    case 1:
      return <Plan {...ctx} />;
    case 2:
      return <Dispatch {...ctx} />;
    case 3:
      return <LabDecision {...ctx} />;
    default:
      return <Results ctx={ctx} restart={restart} />;
  }
}
