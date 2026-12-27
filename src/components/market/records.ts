import { LOT } from "./case";
export const opportunities = [
  {
    id: LOT.id,
    name: LOT.name,
    kind: "Tailings",
    region: "Colorado",
    party: LOT.owner,
    commodity: "Copper",
    scale: LOT.amount,
    mode: "Material lot",
    partner: LOT.buyer,
    question:
      "The pile moved after its last assay. Request a representative sample before agreeing on terms.",
    files: [
      [
        "March assay",
        "Mar 3",
        "Archive · " +
          LOT.oldGrade +
          ". The lab tested the pile before the move.",
      ],
      [
        "Movement record",
        "Apr 24",
        "The operator moved the material to Pad B. The old sample ID cannot establish the grade of this lot.",
      ],
      [
        "Processor inquiry",
        "May 5",
        "At 7:42 AM, Summit Metals requested a current assay and a review within five days.",
      ],
    ],
    match: [
      ["Minimum lot", "10,000 short tons", "18,000 short tons"],
      ["Copper floor", LOT.minimum, "Retest needed"],
      ["Arsenic ceiling", LOT.limit, "Retest needed"],
    ],
    terms: "Conditional purchase",
    unit: "per short ton",
    ask: 48,
    counter: 44,
    condition:
      "Subject to representative testing, agreed specifications and a pilot review.",
  },
  {
    id: "SP-07",
    name: "Silver Peak",
    kind: "Claim",
    region: "Nevada",
    party: "Silver Peak Holdings",
    commodity: "Silver",
    scale: "12 lode claims",
    mode: "Claim sale",
    partner: "Westline Brokerage",
    question:
      "Two claim maps show different boundaries. Reconcile the survey before discussing a price.",
    files: [
      [
        "Claim schedule",
        "Feb 2",
        "The owner lists 12 claim identifiers. Independent confirmation is pending.",
      ],
      [
        "Survey exhibit",
        "Apr 14",
        "The north boundary differs from the seller’s earlier exhibit. A corrected survey is requested.",
      ],
    ],
    match: [
      ["Claim count", "10 or more", "12 listed"],
      ["District", "Nevada", "Nevada"],
      ["Boundary survey", "Current", "In review"],
    ],
    terms: "Conditional sale",
    unit: "total",
    ask: 460000,
    counter: 425000,
    condition: "Subject to title, survey and access review.",
  },
  {
    id: "NF-12",
    name: "North Fork",
    kind: "Lease",
    region: "Utah",
    party: "North Fork Resources",
    commodity: "Zinc",
    scale: "640 acres",
    mode: "Mineral rights",
    partner: "Four Rivers Exploration",
    question:
      "The mineral lease packet lacks a current surface access agreement. Ask for the missing document.",
    files: [
      [
        "Lease summary",
        "Mar 18",
        "The owner proposes a five-year exploration term for 640 acres.",
      ],
      [
        "Access exhibit",
        "Apr 8",
        "An expired access agreement is attached. Updated terms are outstanding.",
      ],
    ],
    match: [
      ["Area", "500+ acres", "640 acres"],
      ["Term", "Five years", "Five years"],
      ["Access", "Current", "Expired"],
    ],
    terms: "Lease proposal",
    unit: "per year",
    ask: 85000,
    counter: 76000,
    condition: "Subject to updated surface access terms and lease review.",
  },
  {
    id: "MM-04",
    name: "Mesa Mill",
    kind: "Processing",
    region: "Arizona",
    party: "Mesa Mill Services",
    commodity: "Copper",
    scale: "1,200 tons / month",
    mode: "Mill capacity",
    partner: "Ridgeway Metals",
    question:
      "Check the mill’s impurity limits against a current feed sample before reserving capacity.",
    files: [
      [
        "Capacity sheet",
        "Apr 11",
        "Illustrative tolling capacity of 1,200 short tons per month for a copper feed.",
      ],
      [
        "Intake terms",
        "Apr 19",
        "The plant requires a representative feed sample and an impurity review before accepting a lot.",
      ],
    ],
    match: [
      ["Feed", "Copper", "Copper"],
      ["Monthly volume", "1,000 tons", "1,200 tons"],
      ["Feed assay", "Required", "Pending"],
    ],
    terms: "Tolling proposal",
    unit: "per short ton",
    ask: 36,
    counter: 32,
    condition: "Subject to feed approval and a written capacity reservation.",
  },
];
