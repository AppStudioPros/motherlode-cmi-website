import { useState } from "react";
import Icon from "../FieldIcons";
import { LOT, assayShared, lotStatus } from "../market/case";
import { type Tools, type Area, work, activity, dates } from "./workflow";
import { AreaIcon } from "./AreaIcon";
import { Checks, Chemistry } from "./CaseFlow";
import s from "./CommandCenter.module.css";

function Calendar({ data, go }: Tools) {
  const { active, p, lab } = work(data);
  const [day, select] = useState<number>(active ? p.day : 0);
  const rows = [
    {
      name: "Ridge",
      size: 5,
      assignment: "North Fork · Site coverage",
      day: 0,
      start: 7,
      end: 16,
    },
    {
      name: "Aspen",
      size: 3,
      assignment: "Relief shift · Pad B",
      day: 0,
      start: 13.5,
      end: 16.5,
    },
    {
      name: "Cedar",
      size: 4,
      assignment: "Day shift · Pad B",
      day: 1,
      start: 8.5,
      end: 11.5,
    },
    {
      name: "Maintenance",
      size: 2,
      assignment: "Inspect unit U-12",
      day: p.day,
      start: p.day ? 7.75 : 12.75,
      end: p.day ? 8.5 : 13.5,
    },
  ];
  return (
    <section className={s.panel}>
      <div className={s.kicker}>
        <AreaIcon area="Calendar" /> Coverage · May 5–10{" "}
        <span>Mountain time</span>
      </div>
      <h2>
        {active
          ? p.crew + " crew · " + p.slot + " at " + p.time
          : "Compare open shifts"}
      </h2>
      <div role="group" aria-label="Select calendar day" className={s.days}>
        {dates.map((dt, i) => (
          <button key={dt} aria-pressed={i === day} onClick={() => select(i)}>
            <small>{dt.slice(0, 3)}</small>
            <b>{5 + i}</b>
            {((active && p.day === i) || (!active && i < 2)) && <i />}
          </button>
        ))}
      </div>
      <div className={s.calendar}>
        <div>
          <b>Team</b>
          <div>
            {["7 AM", "9 AM", "11 AM", "1 PM", "3 PM", "5 PM"].map((t) => (
              <small key={t}>{t}</small>
            ))}
          </div>
        </div>
        {rows.map((r, i) => {
          const assigned =
            active && day === r.day && (p.crew === r.name || i === 3);
          const open = (i === 1 || i === 2) && r.day === day;
          const ridge = i === 0 && day < 2;
          const label = ridge
            ? r.assignment
            : assigned
              ? i === 3
                ? r.assignment
                : "CB-18 · " + p.time
              : open
                ? r.name === "Aspen"
                  ? "Open · 1:30 PM"
                  : "Open · 8:30 AM"
                : "";
          return (
            <div key={r.name}>
              <div>
                <b>{r.name}</b>
                <small>{r.size} people</small>
              </div>
              <div className={s.blocks}>
                {label ? (
                  <span
                    data-state={ridge ? "busy" : assigned ? "booked" : "open"}
                    style={{
                      left: (r.start - 7) * 10 + "%",
                      width: (r.end - r.start) * 10 + "%",
                    }}
                    title={label}
                  >
                    {label}
                  </span>
                ) : (
                  <small>No CB-18 assignment</small>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <p className={s.sub}>
        {active
          ? "U-12 inspection · " +
            p.slot +
            " at " +
            p.check +
            ". " +
            (lab
              ? "Sampling completed. Report received " +
                dates[p.actualDays] +
                "."
              : data.checks.every(Boolean)
                ? "All demo checks confirmed."
                : "Sampling remains on hold pending all three checks.")
          : "The Ridge crew is off site through Wednesday. Select May 5 or 6 to compare available sampling teams."}
      </p>
      <div className={s.actions}>
        <button className={s.secondary} onClick={() => go("Case")}>
          {active ? "Review case" : "Back to crew decision"}{" "}
          <Icon name="arrow" size={16} />
        </button>
        <button className={s.textButton} onClick={() => go("Messages")}>
          Messages <Icon name="diagonal" size={15} />
        </button>
      </div>
    </section>
  );
}

function Messages({ data, patch }: Tools) {
  const { active, p } = work(data);
  const [input, write] = useState("");
  const [channel, select] = useState("Crew text");
  const msgs = [
    [
      "7:42 AM · Buyer email",
      LOT.buyer,
      "We’re reviewing 18,000 short tons from Copper Basin. Can you provide a current copper and arsenic assay for Pad B by May 10?",
    ],
    ...(active
      ? [
          [
            "7:58 AM · Crew text · Acknowledged",
            p.crew + " field team",
            "Pad B slot reserved for " +
              p.slot +
              " at " +
              p.time +
              ". Wait for all field checks before collecting CB-18-B.",
          ],
          [
            "7:58 AM · Work order · Assigned",
            "Maintenance",
            "Inspection requested for U-12 on " +
              p.slot +
              " at " +
              p.check +
              ". Unit unavailable pending sign-off.",
          ],
          [
            "7:58 AM · Lab email · Acknowledged",
            "Sample desk",
            "Reserve an intake slot for CB-18-B. Report copper and arsenic against the buyer specification.",
          ],
        ]
      : []),
  ];
  return (
    <div className={s.pair}>
      <section className={s.panel}>
        <div className={s.kicker}>
          <AreaIcon area="Messages" /> Case messages{" "}
          <span>{msgs.length + data.sent.length} total</span>
        </div>
        <h2>Shift communications</h2>
        <div className={s.inbox}>
          {msgs.map(([time, name, body]) => (
            <div key={time}>
              <small>{time}</small>
              <b>{name}</b>
              <p>{body}</p>
            </div>
          ))}
          {data.sent.map((text, i) => (
            <div key={i}>
              <small>Internal · Simulation only</small>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className={s.panel}>
        <div className={s.kicker}>Internal channel</div>
        <h2>Draft a shift update</h2>
        <p className={s.sub}>
          Use fictional details. Demo messages stay in this tab, separate from
          the buyer view.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!input.trim()) return;
            patch({ sent: [...data.sent, channel + " · " + input.trim()] });
            write("");
          }}
        >
          <label className={s.label}>
            Channel
            <select value={channel} onChange={(e) => select(e.target.value)}>
              <option>Crew text</option>
              <option>Supervisor email</option>
              <option>Maintenance thread</option>
            </select>
          </label>
          <label className={s.label}>
            Message
            <textarea
              maxLength={360}
              placeholder="Add a note about this shift…"
              value={input}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <button className={s.primary} disabled={!input.trim()}>
            Simulate message <Icon name="arrow" size={16} />
          </button>
        </form>
        {!!data.sent.length && (
          <p role="status" className={s.sub}>
            Recorded locally · {data.sent.at(-1)}
          </p>
        )}
      </section>
    </div>
  );
}
export default function WorkAreas({
  area,
  ...ctx
}: Tools & { area: Exclude<Area, "Case" | "Portfolio"> }) {
  const { data, go } = ctx;
  const { p, active, lab, resultDate, buyerMessage } = work(data);
  const pass = active && data.checks.every(Boolean);
  const passed = data.checks[2];
  switch (area) {
    case "Calendar":
      return <Calendar {...ctx} />;
    case "Messages":
      return <Messages {...ctx} />;
    case "Safety":
      return (
        <div className={s.pair}>
          <section className={s.panel}>
            <div className={s.kicker}>
              <AreaIcon area="Safety" /> Site requirements
            </div>
            <h2>{pass ? "All demo checks recorded" : "Sampling on hold"}</h2>
            <p className={s.sub}>
              {active
                ? lab
                  ? "The simulated sampling record is closed."
                  : "Simulate operator, crew and maintenance sign-offs here or on the dispatch screen."
                : "Approve a sampling plan to open the three sign-off steps."}
            </p>
            <Checks {...ctx} />
            <button className={s.primary} onClick={() => go("Case")}>
              Return to case <Icon name="arrow" />
            </button>
          </section>
          <section className={s.panel}>
            <div className={s.kicker}>
              <Icon name="document" /> Compliance record
            </div>
            <h2>Pad B · Access file</h2>
            <dl className={s.rows}>
              <div>
                <dt>Site approval</dt>
                <dd>{data.checks[0] ? "Recorded · AC-18" : "Open"}</dd>
              </div>
              <div>
                <dt>Qualification register</dt>
                <dd>{data.checks[1] ? p.crew + " · Verified" : "Pending"}</dd>
              </div>
              <div>
                <dt>Equipment sign-off</dt>
                <dd>{passed ? "Recorded · WO-612" : "Required"}</dd>
              </div>
              <div>
                <dt>Sample custody</dt>
                <dd>{lab ? "CB-18-B" : "Not collected"}</dd>
              </div>
            </dl>
            <p className={s.sub}>
              Illustrative company workflow. These checks do not certify legal
              compliance or authorize real work.
            </p>
            <button className={s.textButton} onClick={() => go("Log")}>
              Decision log <Icon name="arrow" size={16} />
            </button>
          </section>
        </div>
      );
    case "Equipment":
      return (
        <div className={s.pair}>
          <section className={s.panel}>
            <div className={s.kicker}>
              <AreaIcon area="Equipment" /> Service ticket · WO-612
            </div>
            <h2>Field unit U-12</h2>
            <p className={s.sub}>
              A missed inspection put this sampling vehicle on hold before the
              inquiry arrived.
            </p>
            <dl className={s.rows}>
              <div>
                <dt>Operating hours</dt>
                <dd>2,148 h</dd>
              </div>
              <div>
                <dt>Original due date</dt>
                <dd>May 4</dd>
              </div>
              <div>
                <dt>Assigned team</dt>
                <dd>{active ? "Maintenance" : "Unassigned"}</dd>
              </div>
              <div>
                <dt>Inspection slot</dt>
                <dd>{active ? p.slot + " · " + p.check : "Unscheduled"}</dd>
              </div>
              <div>
                <dt>Inspection</dt>
                <dd>{passed ? "Passed" : active ? "Scheduled" : "Overdue"}</dd>
              </div>
            </dl>
          </section>
          <section className={s.panel}>
            <div className={s.kicker}>Work status</div>
            <h2>{passed ? "Inspection recorded" : "Unit on hold"}</h2>
            <p className={s.sub}>
              {passed
                ? "The maintenance team recorded a pass in the demo. Access and crew reviews remain separate."
                : active
                  ? "Maintenance was notified when the supervisor approved the crew plan. Record a simulated sign-off in Safety & access."
                  : "Approving either crew plan schedules an inspection before the collection window."}
            </p>
            <button
              className={s.primary}
              onClick={() => go(active ? "Safety" : "Case")}
            >
              {active ? "Open safety checks" : "Back to case"}{" "}
              <Icon name="arrow" size={16} />
            </button>
          </section>
        </div>
      );
    case "Buyer":
      return (
        <div className={s.pair}>
          <section className={s.panel}>
            <div className={s.kicker}>
              <AreaIcon area="Buyer" /> Buyer preview · {LOT.buyer}
            </div>
            <h2>{lotStatus(data)}</h2>
            <p className={s.sub}>{buyerMessage}</p>
            <dl className={s.rows}>
              <div>
                <dt>Lot</dt>
                <dd>CB-18 · Copper Basin</dd>
              </div>
              <div>
                <dt>Quantity</dt>
                <dd>{LOT.amount}</dd>
              </div>
              <div>
                <dt>Updated assay</dt>
                <dd>
                  {assayShared(data)
                    ? LOT.newGrade + " · " + LOT.impurity
                    : "Not shared"}
                </dd>
              </div>
              <div>
                <dt>Sale</dt>
                <dd>No agreement</dd>
              </div>
            </dl>
            <a href="/marketplace#market-demo" className={s.primary}>
              View the Marketplace listing <Icon name="arrow" size={16} />
            </a>
          </section>
          <section className={s.panel}>
            <div className={s.kicker}>Visibility rules · demo</div>
            <h2>What stays internal?</h2>
            <p className={s.sub}>
              The buyer sees a lot status and approved evidence. Crew rosters,
              maintenance tickets, cost details and supervisor notes stay in the
              operator workspace.
            </p>
            <p className={s.sub}>
              This view illustrates the separation. It uses fictional data and
              no real access controls.
            </p>
          </section>
        </div>
      );
    case "Lab":
      return (
        <div className={s.pair}>
          <section className={s.panel}>
            <div className={s.kicker}>
              <AreaIcon area="Lab" /> Pad B · CB-18-B
            </div>
            <h2>
              {lab
                ? "New assay recorded"
                : active
                  ? "Sample requested"
                  : "No current sample"}
            </h2>
            {lab ? (
              <Chemistry />
            ) : (
              <p className={s.sub}>
                The March 3 sample came from Pad A. The April 24 move breaks the
                link between the old assay and today’s material.
              </p>
            )}
            <dl className={s.rows}>
              <div>
                <dt>Prior reading</dt>
                <dd>{LOT.oldGrade}</dd>
              </div>
              <div>
                <dt>Copper floor</dt>
                <dd>{LOT.minimum}</dd>
              </div>
              <div>
                <dt>Arsenic ceiling</dt>
                <dd>{LOT.limit}</dd>
              </div>
              <div>
                <dt>Arsenic result</dt>
                <dd>{lab ? LOT.impurity : "Pending"}</dd>
              </div>
            </dl>
          </section>
          <section className={s.panel}>
            <div className={s.kicker}>Chain of custody</div>
            <h2>{lab ? "From sample to lab" : "Collection pending"}</h2>
            <dl className={s.rows}>
              <div>
                <dt>Lab order</dt>
                <dd>{active ? "May 5 · 7:58 AM" : "Awaiting approval"}</dd>
              </div>
              <div>
                <dt>Sample sealed</dt>
                <dd>{lab ? p.slot + " · " + p.time : "Pending"}</dd>
              </div>
              <div>
                <dt>Custodian</dt>
                <dd>{lab ? p.crew + " → Lab desk" : "Unassigned"}</dd>
              </div>
              <div>
                <dt>Receipt</dt>
                <dd>{lab ? p.slot + " · 5:00 PM" : "Pending"}</dd>
              </div>
              <div>
                <dt>Report</dt>
                <dd>{lab ? resultDate + " · 10:30 AM" : "Pending"}</dd>
              </div>
            </dl>
            <button className={s.textButton} onClick={() => go("Case")}>
              Open case <Icon name="arrow" size={15} />
            </button>
          </section>
        </div>
      );
    case "Log":
      return (
        <section className={s.panel}>
          <div className={s.kicker}>
            <AreaIcon area="Log" /> Case CB-18 · This tab
          </div>
          <h2>From inquiry to outcome</h2>
          <div className={s.ledger}>
            {activity(data).map(([time, title, body], i) => (
              <div key={i}>
                <small>{time}</small>
                <div>
                  <b>{title}</b>
                  <p>{body}</p>
                </div>
              </div>
            ))}
          </div>
          <button className={s.secondary} onClick={() => go("Case")}>
            Return to case <Icon name="arrow" size={16} />
          </button>
        </section>
      );
  }
}
