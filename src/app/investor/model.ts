// Each row describes an alternative total budget for the same proposed round.
// Keep the allocation in dollars so the chart and totals use the same amounts.
export const uses = [
  "Product & security",
  "Field & lab validation",
  "Marketing & sales",
  "Operations & reserve",
];

export const levels = [
  {
    millions: 3,
    label: "Launch",
    title: "Finish the product and launch",
    work: "Connect site records, laboratory results, Marketplace listings and supervisor approvals in a working release. Test access controls with operators. Launch targeted outreach to mine owners and processors.",
    gate: "Have two paying operators complete a review from intake to a documented decision. Track which campaigns brought them in and what each customer cost to acquire.",
    spend: [1500000, 450000, 750000, 300000],
  },
  {
    millions: 4,
    label: "Enterprise",
    title: "Bring operating teams on board",
    work: "Add multi-site scheduling, lab integrations and buyer permissions to the launch plan. Run demonstrations for mining groups and use field results to build case studies with operator approval.",
    gate: "Win a paid deployment across two sites. Check access permissions and compare actual costs with the supervisor’s plan at the 30-day review.",
    spend: [1900000, 600000, 1100000, 400000],
  },
  {
    millions: 5,
    label: "Expansion",
    title: "Reach a second mining district",
    work: "Extend the enterprise release with regional records, local support and repeatable onboarding. Expand marketing through operator workshops, processor partnerships and industry events.",
    gate: "Secure a paying customer in a second district and document two renewals. Compare acquisition costs and delivery margins across districts before expanding again.",
    spend: [2200000, 750000, 1550000, 500000],
  },
];

export function capitalPlan(index: number) {
  const allocation = levels[index].spend;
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
