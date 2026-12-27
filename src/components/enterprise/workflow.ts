import { type CaseState, plans, LOT } from "../market/case";
export type Area =
  | "Case"
  | "Portfolio"
  | "Calendar"
  | "Safety"
  | "Equipment"
  | "Messages"
  | "Lab"
  | "Buyer"
  | "Log";
export type Tools = {
  data: CaseState;
  patch: (p: Partial<CaseState>) => void;
  go: (area: Area) => void;
  advance: (p?: Partial<CaseState>) => void;
};
export const names: Record<Area, string> = {
  Case: "Command center",
  Portfolio: "Site portfolio",
  Calendar: "Crew calendar",
  Safety: "Safety & access",
  Equipment: "Equipment",
  Messages: "Messages",
  Lab: "Laboratory",
  Buyer: "Buyer view",
  Log: "Decision log",
};
export const dates = [
  "Tue, May 5",
  "Wed, May 6",
  "Thu, May 7",
  "Fri, May 8",
  "Sat, May 9",
  "Sun, May 10",
];
export function work(d: CaseState) {
  const p = plans[d.plan],
    active = d.step >= 2,
    lab = d.step >= 3,
    final = d.step === 4;
  const resultDate = dates[p.actualDays],
    changed = d.plan !== 0;
  const hold = d.decision === "hold";
  const lesson = changed
    ? "Show the deadline buffer alongside price when a relief crew is available."
    : "Allow a courier buffer when the forecast lands one day before the buyer’s deadline.";
  const next = hold
    ? "Require a second assay before sending this lot back for review."
    : "Ask for a recovery trial before the buyer and operator discuss a sale.";
  const reason =
    [d.reason === "Other" ? "" : d.reason, d.why.trim()]
      .filter(Boolean)
      .join(" · ") || p.reason;
  const day = final
    ? "Thu, Jun 4"
    : lab
      ? resultDate
      : active && d.checks[2]
        ? p.slot
        : dates[0];
  const time = final
    ? "9:00 AM"
    : lab
      ? "10:30 AM"
      : active
        ? d.checks[2]
          ? p.check
          : "7:58 AM"
        : d.step === 1
          ? "7:49 AM"
          : "7:42 AM";
  const buyerMessage = final
    ? hold
      ? "The lot remains on hold. The reviewer requested additional evidence."
      : "The processor requested a recovery pilot. Scope and commercial terms remain open."
    : lab
      ? "The Pad B assay is ready for review. Recovery remains untested."
      : active
        ? "A new sample was requested. The lot is on hold for current measurements."
        : "The available assay predates the move to Pad B. Updated evidence is needed.";
  return {
    p,
    active,
    lab,
    final,
    hold,
    followUp: lesson + " " + next,
    resultDate,
    changed,
    reason,
    day,
    time,
    buyerMessage,
  };
}
export function activity(d: CaseState) {
  const { active, p, lab, reason, hold, final, resultDate, changed, followUp } = work(d);
  const rows = [
    [
      "May 5 · 7:42 AM",
      "Buyer inquiry",
      "Summit Metals requests a current assay for lot CB-18 by May 10.",
    ],
    [
      "7:42 AM",
      "ACI flagged three conflicts",
      "The pile moved, Ridge is unavailable and U-12 is overdue for inspection.",
    ],
  ];
  if (d.step >= 1)
    rows.push([
      "7:49 AM",
      "Original ACI recommendation",
      "Cedar · May 6, 8:30 AM. Hold the lot, inspect the unit and request a new sample.",
    ]);
  if (active) {
    rows.push(
      [
        "7:58 AM",
        changed
          ? "Supervisor changed the crew"
          : "Supervisor kept the proposal",
        p.crew + " · " + p.slot + " at " + p.time + ". " + reason,
      ],
      [
        "7:58 AM",
        "Dispatch coordinated",
        "Shift calendar updated. Crew alert, U-12 inspection, laboratory request and buyer hold recorded.",
      ],
    );
    if (d.checks[0])
      rows.push([
        "Site review",
        "Access confirmed",
        "Operator approval recorded for Pad B.",
      ]);
    if (d.checks[1])
      rows.push([
        "Crew review",
        "Qualifications confirmed",
        p.crew + " assigned to the field ticket.",
      ]);
    if (d.checks[2])
      rows.push([
        p.slot + " · " + p.check,
        "Inspection passed",
        "Maintenance signed off on U-12.",
      ]);
  }
  if (lab)
    rows.push(
      [
        p.slot + " · " + p.time,
        "Sample collected",
        "Chain of custody opened for CB-18-B.",
      ],
      [
        resultDate,
        "Laboratory result",
        LOT.newGrade +
          " and " +
          LOT.impurity +
          ". Process recovery is untested.",
      ],
    );
  if (final)
    rows.push(
      [
        resultDate,
        hold ? "Reviewer held the lot" : "Reviewer shared the result",
        d.labReason.trim() ||
          (hold
            ? "Request independent confirmation."
            : "Both example chemistry thresholds were met."),
      ],
      [
        "Jun 4 · Day 30",
        hold ? "Further evidence requested" : "Pilot requested",
        "The 18,000-ton lot remains unsold.",
      ],
    );
  if (d.reviewSaved) {
    rows.push(["Day 30 · ACI", "Suggested follow-up", followUp]);
    rows.push([
      "Day 30 · Follow-up",
      d.learning,
      d.revision.trim() || "Review recorded for this simulation.",
    ]);
  }
  return rows;
}
