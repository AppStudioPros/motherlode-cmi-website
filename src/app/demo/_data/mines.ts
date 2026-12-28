import type { EvidenceKind } from "@/components/Evidence";
import lamartineReview from "./lamartine-review.json";
import seedData from "./mines-seed.json";

export interface Mine {
  id: string;
  name: string;
  lat: number;
  lng: number;
  town: string;
  commodity_primary: string;
  commodities_secondary: string[];
  operational_period: string;
  production_volume: string;
  close_reason: string;
  claim_status: string;
  for_sale: boolean | null;
  listing_price: string | null;
  owner_type: string;
  mercury_risk: string;
  recovery_method_used: string;
  modern_recovery_method: string;
  /** Federal / state critical-minerals funding programs referenced by the demo; eligibility has not been established. */
  federal_funding_eligible?: string[];
  /** Illustrative screening inputs only. The scan does not produce assays. */
  critical_minerals_bycatch?: string[];
  satellite_signature: string;
  geological_formation: string;
  estimated_remaining_grade_low: string;
  estimated_remaining_grade_high: string;
  tailings_volume_estimate: string;
  redig_potential_score: number | null;
  inventory_note?: string;
  history_events?: {
    year: number;
    text: string;
    source: string;
    url: string;
  }[];
  location_basis: string;
  evidence: Record<
    | "production"
    | "location"
    | "history"
    | "inventory"
    | "commodities"
    | "recovery"
    | "geology"
    | "claims"
    | "closure"
    | "hazards"
    | "satellite"
    | "availability",
    EvidenceKind
  >;
  historical_review?: typeof lamartineReview;
}

export const MINES: Mine[] = seedData.map((mine): Mine => {
  const historical_review =
    mine.id === lamartineReview.id ? lamartineReview : undefined;
  const caribou = mine.id === "caribou";
  const documented = Boolean(historical_review || caribou);
  return {
    ...mine,
    historical_review,
    evidence: {
      production: caribou ? "Historical" : "Unverified",
      location: historical_review ? "Historical" : "Unverified",
      history:
        historical_review || mine.history_events?.length
          ? "Historical"
          : "Unverified",
      inventory: documented ? "Unverified" : "Modeled",
      commodities: documented ? "Historical" : "Modeled",
      recovery: caribou
        ? "Unverified"
        : historical_review
          ? "Historical"
          : "Modeled",
      geology: documented ? "Historical" : "Modeled",
      claims: "Unverified",
      closure: "Unverified",
      hazards: "Unverified",
      satellite: "Unverified",
      availability: "Unverified",
    },
  };
});
export const MINES_BY_ID: Record<string, Mine> = Object.fromEntries(
  MINES.map((m) => [m.id, m]),
);

export function getMine(id: string): Mine | null {
  return Object.hasOwn(MINES_BY_ID, id) ? MINES_BY_ID[id] : null;
}
