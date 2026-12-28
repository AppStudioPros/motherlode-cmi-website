import type { Mine } from "./mines";

export const reviewThemes = [
  { id: "mrds", label: "Mineral inventory", source: "USGS MRDS" },
  { id: "blm", label: "Land & claims", source: "BLM MLRS" },
  { id: "ussbulletin", label: "Historical records", source: "USGS bulletins" },
  { id: "sentinel", label: "Surface signatures", source: "Sentinel-2" },
  {
    id: "statesurvey",
    label: "Host geology",
    source: "Colorado Geological Survey",
  },
  { id: "marketplace", label: "Listing evidence", source: "Public listings" },
  {
    id: "newspapers",
    label: "Closure history",
    source: "Historical newspapers",
  },
  {
    id: "superfund",
    label: "Environmental indicators",
    source: "EPA registry",
  },
] as const;
export type ThemeId = (typeof reviewThemes)[number]["id"];

// These are review destinations, not services queried by the demo.
export function themeEvidence(mine: Mine, key: ThemeId) {
  switch (key) {
    case "mrds":
      return mine.evidence.inventory;
    case "blm":
      return mine.evidence.claims;
    case "ussbulletin":
      return mine.evidence.history;
    case "newspapers":
      return mine.evidence.closure;
    case "statesurvey":
      return mine.evidence.geology;
    case "sentinel":
      return mine.evidence.satellite;
    case "marketplace":
      return mine.evidence.availability;
    case "superfund":
      return mine.evidence.hazards;
  }
}

export function reviewField(mine: Mine, key: ThemeId): string {
  if (mine.historical_review) {
    const record = mine.historical_review;
    const answers: Record<ThemeId, string> = {
      mrds: "Present mineral grade and inventory are unverified.",
      blm: "Ownership, current claim status and access authority remain unresolved.",
      ussbulletin:
        record.finding +
        " " +
        record.sourceTitle +
        ", p. " +
        record.sourcePage +
        ".",
      sentinel: "No satellite scene is included in this historical review.",
      statesurvey: record.mapNote,
      marketplace: "Sale or lease availability has not been verified.",
      newspapers:
        "The available record documents dump processing. A full operating chronology is unresolved.",
      superfund: "Site-specific environmental status has not been verified.",
    };
    return answers[key];
  }
  switch (key) {
    case "mrds":
      if (mine.id === "caribou") return mine.inventory_note!;
      return (
        "Screening assumptions for " +
        [mine.commodity_primary, ...mine.commodities_secondary].join(", ") +
        ". Modeled grade range from " +
        mine.estimated_remaining_grade_low +
        " to " +
        mine.estimated_remaining_grade_high +
        ". Current inventory and grade still require field evidence."
      );
    case "blm":
      return "Ownership, current claims and permission to enter remain unverified.";
    case "ussbulletin":
      return (
        mine.history_events
          ?.map((e) => e.year + " · " + e.text + " (" + e.source + ")")
          .join(" ") ||
        "No dated production record has been verified for these workings."
      );
    case "sentinel":
      return "No satellite scene has been verified for this example. There is no confirmed surface signature.";
    case "statesurvey":
      if (mine.id === "caribou") return mine.geological_formation;
      return (
        "Illustrative geological setting for review — " +
        mine.geological_formation +
        "."
      );
    case "marketplace":
      return "Sale or lease availability and any asking price remain unverified.";
    case "newspapers":
      return mine.history_events?.length
        ? "The dates refer to selected records only. " + mine.close_reason
        : "Operating history is unverified. " + mine.close_reason;
    case "superfund":
      return "Mercury exposure, cleanup and current regulatory status require a site-specific review.";
  }
}
