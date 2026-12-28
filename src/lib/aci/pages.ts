// Only send public identifiers. Never copy page text, form data, or supervisor notes.
export type Selection = {
  path: string;
  mine_id: string;
  item?: string;
  stage?: number;
  plan?: number;
  shared?: boolean;
  area?: string;
};
export type PageInfo = {
  label: string;
  intro: string;
  prompts: string[];
};
export const pages: Record<string, PageInfo> = {
  "/": {
    label: "MotherLode CMI",
    intro:
      "Pick a mine, trace a sample or follow a buyer’s inquiry. I’ll help you find the evidence behind each decision.",
    prompts: [
      "Where do I start?",
      "Show me the rotating map",
      "Which site has measured samples?",
      "How do I discuss a screening pilot?",
    ],
  },
  "/demo": {
    label: "Mine Atlas",
    intro:
      "Pick a site or ask me to compare two mines. We can trace what closed a mill and what a new test could tell us.",
    prompts: [
      "Which mines can I explore?",
      "What happened at Caribou?",
      "Which site has measured samples?",
    ],
  },
  "/validation": {
    label: "Historical validation",
    intro:
      "Walk through the Cross Mine records. I can explain the practice rows, SRK’s published findings and what a real test of CMI would require.",
    prompts: [
      "How does the historical replay work?",
      "What did SRK find in the assay database?",
      "What would a blind test measure?",
    ],
  },
  "/demo/depth": {
    label: "Ute–Ulay · Depth study",
    intro:
      "Explore the historical copper measurements by depth and see why the location matters.",
    prompts: [
      "What did the samples measure?",
      "Can these values represent the whole pile?",
      "Where is the source report?",
    ],
  },
  "/marketplace": {
    label: "Marketplace",
    intro:
      "I can walk you through this fictional listing, check the records and explain what a buyer still needs.",
    prompts: [
      "What should I check on this listing?",
      "Can I try an offer?",
      "What happened at 7:42 AM?",
    ],
  },
  "/enterprise": {
    label: "Enterprise",
    intro:
      "Follow lot CB-18 from the buyer’s request to the 30-day review. I can explain each decision in this simulation.",
    prompts: [
      "What do I do next?",
      "Should I choose Cedar or Aspen?",
      "What can the buyer see?",
    ],
  },
  "/operators": {
    label: "Operators",
    intro:
      "Let’s scope a first review around one material and one decision. Keep private site details out of chat.",
    prompts: [
      "How do I discuss a screening pilot?",
      "Can CMI test my tailings?",
      "Can I see a sample report?",
    ],
  },
  "/recovery": {
    label: "Tailings & recovery",
    intro:
      "A grade tells only part of the story. We can look at the sample, recovery assumptions and cost together.",
    prompts: [
      "How does the recovery model work?",
      "What are tailings?",
      "Which site has measured samples?",
    ],
  },
  "/sourcing": {
    label: "Sourcing",
    intro:
      "I can help you describe a feed specification and identify the records a processor would need.",
    prompts: [
      "What should a processor send?",
      "What can the buyer see?",
      "How do I contact the team?",
    ],
  },
  "/compliance": {
    label: "Compliance",
    intro:
      "I can help locate the public review process and explain what needs independent verification.",
    prompts: [
      "What does CMI verify?",
      "Who confirms site access?",
      "Can I see a sample report?",
    ],
  },
  "/privacy": {
    label: "Privacy",
    intro:
      "Ask what this chat uses and where to find the full privacy notice. Please leave out personal or confidential details.",
    prompts: [
      "What data does this chat use?",
      "Who built you?",
      "How do I contact the team?",
    ],
  },
  "/terms": {
    label: "Terms of use",
    intro:
      "I can point you to the service terms and explain the limits of the public demonstrations.",
    prompts: [
      "What are the terms of use?",
      "Can I place a real bid?",
      "How do I contact the team?",
    ],
  },
  "/disclosures": {
    label: "Disclosures",
    intro:
      "Ask which figures are published measurements and which are examples.",
    prompts: [
      "What are the limitations?",
      "Which site has measured samples?",
      "How do I contact the team?",
    ],
  },
  "/investor": {
    label: "Investor overview",
    intro:
      "Explore the proposed budget and subscription assumptions. Please keep private investment details out of chat.",
    prompts: [
      "What would $3M fund?",
      "What is the ACI patent number?",
      "How does the business model work?",
    ],
  },
  "/scottsdale": {
    label: "Program overview",
    intro:
      "I can explain the public sourcing workflow. Please keep private proposal details out of chat.",
    prompts: [
      "What should a processor send?",
      "What does MotherLode CMI do?",
      "How do I contact the team?",
    ],
  },
};
export const stageNames = [
  "7:42 AM",
  "Crew plan",
  "Dispatch",
  "Lab review",
  "Day 30",
];
export function pageInfo(s: Selection, name?: string) {
  const base = pages[s.path] ?? pages["/"];
  if (s.path === "/validation" && s.item === "fictional")
    return {
      label: "Lantern Peak · Fictional",
      intro:
        "Lantern Peak is a practice scenario. Its inputs and score are invented. I can help distinguish them from the public mine records.",
      prompts: [
        "What are Lantern Peak’s inputs?",
        "Is Lantern Peak a real mine?",
        "What is verified at Caribou?",
      ],
    };
  if ((s.path === "/demo" || s.path === "/") && s.mine_id === "caribou")
    return {
      label:
        s.path === "/demo"
          ? "Atlas · Caribou Mine"
          : "Mine tablet · Caribou Mine",
      intro:
        "Ask about the dated records, the reports we still need and why Caribou has no screening score.",
      prompts: [
        "Why did Caribou close?",
        "What did SRK say about tailings?",
        "Is Caribou S-K 1300 rated?",
        "How does the historical replay work?",
      ],
    };
  if (
    (s.path === "/demo" || s.path === "/") &&
    name &&
    s.mine_id !== "HOMEPAGE"
  ) {
    if (s.path === "/") return { ...base, label: "Mine tablet · " + name };
    return {
      label: "Atlas · " + name,
      intro:
        "I can walk you through the selected mine’s history, recovery options and gaps in the evidence.",
      prompts: [
        "What do we know about this mine?",
        "Why did it close?",
        "What should we verify first?",
      ],
    };
  }
  if (s.path === "/marketplace") {
    if (!s.item)
      return {
        ...base,
        intro:
          "Choose a listing to review the evidence and try a simulated offer.",
        prompts: ["How does the Marketplace work?", "How do I list a claim?"],
      };
    return {
      ...base,
      label: "Marketplace · " + (name || s.item),
      prompts:
        s.item === "CB-18"
          ? base.prompts
          : [base.prompts[0], base.prompts[1], "What are the requirements?"],
    };
  }
  if (s.path === "/enterprise" && s.area === "Buyer")
    return {
      label: "CB-18 · Buyer preview",
      intro:
        "I can show the current lot status and evidence released to the buyer.",
      prompts: [
        "What can the buyer see?",
        "Was the assay shared?",
        "Has a sale been agreed?",
      ],
    };
  if (s.path === "/enterprise" && s.stage != null) {
    const prompts =
      [
        base.prompts,
        [
          "Should I choose Cedar or Aspen?",
          "What do I do next?",
          "How do scheduling and messages work?",
        ],
        [
          "Why is fieldwork on hold?",
          "How do scheduling and messages work?",
          "What can the buyer see?",
        ],
        [
          "What do I do next?",
          "What can the buyer see?",
          "What happens on day 30?",
        ],
        [
          "How did my plan turn out?",
          "What can the buyer see?",
          "How do I try another plan?",
        ],
      ][s.stage] || base.prompts;
    return { ...base, label: "CB-18 · " + stageNames[s.stage], prompts };
  }
  return base;
}
