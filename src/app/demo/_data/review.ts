import type { Mine } from "./mines";

export const reviewThemes = [
  { id: "mrds", label: "Mineral inventory", source: "USGS MRDS" },
  { id: "blm", label: "Land & claims", source: "BLM MLRS" },
  { id: "ussbulletin", label: "Historic production", source: "USGS bulletins" },
  { id: "sentinel", label: "Surface signatures", source: "Sentinel-2" },
  {
    id: "statesurvey",
    label: "Host geology",
    source: "Colorado Geological Survey",
  },
  { id: "marketplace", label: "Listing evidence", source: "Public listings" },
  {
    id: "newspapers",
    label: "Operating history",
    source: "Historical newspapers",
  },
  {
    id: "superfund",
    label: "Environmental indicators",
    source: "EPA registry",
  },
] as const;
export type ThemeId = (typeof reviewThemes)[number]["id"];

export function reviewField(mine: Mine, key: ThemeId): string {
  switch (key) {
    case "mrds":
      return (
        [mine.commodity_primary, ...mine.commodities_secondary].join(", ") +
        ". Remaining grade estimate: " +
        mine.estimated_remaining_grade_low +
        " to " +
        mine.estimated_remaining_grade_high +
        "."
      );
    case "blm":
      return (
        mine.claim_status + ". Ownership category: " + mine.owner_type + "."
      );
    case "ussbulletin":
      return (
        mine.production_volume +
        ". Historical recovery: " +
        mine.recovery_method_used +
        "."
      );
    case "sentinel":
      return (
        mine.satellite_signature +
        ". The imagery itself is unavailable in this record."
      );
    case "statesurvey":
      return mine.geological_formation;
    case "marketplace":
      return mine.for_sale
        ? "Listing recorded in the sample at " +
            (mine.listing_price || "an unspecified asking price") +
            ". Current availability needs confirmation."
        : "The sample records no listing for this site.";
    case "newspapers":
      return mine.operational_period + ". " + mine.close_reason;
    case "superfund":
      return (
        "Recorded mercury risk: " +
        mine.mercury_risk +
        ". Regulatory and cleanup status require a separate registry check."
      );
  }
}
