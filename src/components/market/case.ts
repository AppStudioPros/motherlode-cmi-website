// All identifiers and amounts on the two demo routes are illustrative.
export const LOT = {
  id: "CB-18",
  name: "Copper Basin",
  owner: "Highridge Mining",
  buyer: "Summit Metals",
  amount: "18,000 short tons",
  oldGrade: "0.62% Cu",
  newGrade: "0.57% Cu",
  minimum: "0.55% Cu",
  impurity: "0.04% As",
  limit: "0.08% As",
} as const;
export const steps = [
  "07:42 alert",
  "Crew plan",
  "Dispatch",
  "Lab review",
  "Day 30",
] as const;
export const plans = [
  {
    crew: "Cedar",
    slot: "Wed, May 6",
    time: "8:30 AM",
    check: "7:45 AM",
    day: 1,
    labDay: 4,
    cost: 2450,
    actualCost: 2510,
    actualDays: 5,
    delta: "$60 lab courier adjustment",
    detail: "Regular shift. Lower cost with a full day to arrange access.",
    reason: "Keep costs down and leave time for checks.",
  },
  {
    crew: "Aspen",
    slot: "Tue, May 5",
    time: "1:30 PM",
    check: "12:45 PM",
    day: 0,
    labDay: 3,
    cost: 2850,
    actualCost: 2730,
    actualDays: 3,
    delta: "$120 less in mobilization costs",
    detail:
      "Local relief crew. Earlier result with a same-day mobilization premium.",
    reason: "Keep a two-day buffer before the buyer’s deadline.",
  },
] as const;
export const gates = [
  "Site access confirmed",
  "Crew qualifications verified",
  "Unit U-12 inspection passed",
] as const;
export const reasons = [
  "Keep the buyer’s deadline",
  "Control sampling cost",
  "Protect the inspection window",
  "Other",
] as const;
export type CaseState = {
  step: number;
  plan: number;
  checks: boolean[];
  why: string;
  reason: string;
  decision: "pilot" | "hold" | "";
  revision: string;
  learning: string;
  labReason: string;
  sent: string[];
  reviewSaved: boolean;
};
export const startCase: CaseState = {
  step: 0,
  plan: 0,
  checks: gates.map(() => false),
  why: "",
  reason: "",
  decision: "",
  revision: "",
  learning: "",
  labReason: "",
  sent: [],
  reviewSaved: false,
};
// Shared display rule for both simulated buyer surfaces.
export function assayShared(st: CaseState) {
  return (
    st.step === 4 &&
    st.decision === "pilot" &&
    st.checks.length === gates.length &&
    st.checks.every((checked) => checked === true)
  );
}
export function lotStatus(st: CaseState) {
  return publicLotStatus(st.step, assayShared(st));
}
export function publicLotStatus(step: number, shared: boolean) {
  if (step < 2) return "Review needed";
  if (step === 2) return "Sample pending";
  if (step === 3) return "Lab review";
  return step === 4 && shared ? "Pilot requested" : "On hold";
}
export const caseKey = "mlcmi:market-cb18:v1";
export const marketKey = "mlcmi:watch:v1";
export const currency = (n: number) => "$" + n.toLocaleString("en-US");
export function readCase(): CaseState {
  try {
    const v = JSON.parse(sessionStorage.getItem(caseKey) || "null");
    if (
      v &&
      Number.isInteger(v.step) &&
      v.step >= 0 &&
      v.step < steps.length &&
      [0, 1].includes(v.plan) &&
      [v.why, v.reason, v.revision, v.learning, v.labReason].every(
        (t) => typeof t === "string",
      ) &&
      Array.isArray(v.checks) &&
      v.checks.length === gates.length &&
      v.checks.every((t: unknown) => typeof t === "boolean") &&
      Array.isArray(v.sent) &&
      v.sent.every((t: unknown) => typeof t === "string") &&
      ["", "pilot", "hold"].includes(v.decision) &&
      (v.step < 3 || v.checks.every(Boolean)) &&
      typeof v.reviewSaved === "boolean" &&
      (!v.reviewSaved || v.step === 4) &&
      // Lab review can hold an unfinished draft. Day 30 requires an explicit choice.
      (v.step >= 3 || v.decision === "") &&
      (v.step !== 4 || v.decision !== "")
    )
      return v;
  } catch {}
  return startCase;
}
export function persistCase(s: CaseState) {
  try {
    sessionStorage.setItem(caseKey, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}
