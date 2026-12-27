// Proposed operating budgets only. Each row assigns the next $1M in thousands.
export const uses = [
  "Product & security",
  "Field & lab validation",
  "Sales & onboarding",
  "Operations & reserve",
];

export const levels = [
  {
    label: "Paid pilots",
    title: "Launch paid site reviews",
    work: "Build a secure workspace for operator records. Reconstruct processing history, check the evidence with a field team and document the sampling decision.",
    gate: "Secure two paying operators before committing to lab work. Complete three paid reviews and track time, cost and changes to the sampling plan.",
    spend: [400, 300, 150, 150],
  },
  {
    label: "Repeat business",
    title: "Earn the next site",
    work: "Add repeatable sample tracking, laboratory imports and a review history. Compare estimates with returned results and flag where the original evidence fell short.",
    gate: "Get two operators to buy a second review. Compare delivery cost with the price each operator paid before expanding.",
    spend: [350, 300, 200, 150],
  },
  {
    label: "Multi-site",
    title: "Connect sites under one operator",
    work: "Give supervisors separate site permissions, shared scheduling and a record of approvals. Connect a laboratory system and test how crews handle exceptions.",
    gate: "Run one paid deployment across at least two sites. Verify permissions, audit the decision record and complete a 30-day review with the operator.",
    spend: [450, 200, 200, 150],
  },
  {
    label: "Buyer review",
    title: "Give buyers a record they can check",
    work: "Compare processor requirements with dated assays and traceable lots. Let operators approve each release, track what buyers request and document rejected matches.",
    gate: "Complete three authorized buyer reviews. Track missing records, turnaround time and whether a buyer requests a follow-up sample.",
    spend: [350, 200, 300, 150],
  },
  {
    label: "Expansion",
    title: "Expand where operators renew",
    work: "Extend onboarding, support and regional data coverage to another district. Test whether a second team can deliver the same review without founder intervention.",
    gate: "Document two annual renewals and positive delivery margins in a second district before expanding again.",
    spend: [300, 200, 350, 150],
  },
];

export function capitalPlan(index: number) {
  const allocation = uses.map((_, column) =>
    levels
      .slice(0, index + 1)
      .reduce((sum, p) => sum + p.spend[column] * 1000, 0),
  );
  return {
    allocation,
    total: allocation.reduce((sum, amount) => sum + amount, 0),
  };
}

// Example prices and customer counts are hypotheses, independent of the capital plan.
export const products = [
  { title: "Operator accounts", rate: 12000, initial: 10, max: 50 },
  { title: "Enterprise accounts", rate: 60000, initial: 3, max: 20 },
];

export function recurring(counts: number[]) {
  return products.reduce(
    (sum, product, i) => sum + counts[i] * product.rate,
    0,
  );
}
