import { LOT, publicLotStatus } from "./case";
import type { opportunities } from "./records";

type Listing = (typeof opportunities)[number];
const reviewStatus: Record<string, string> = {
  "SP-07": "Survey review",
  "NF-12": "Access pending",
  "MM-04": "Sample needed",
};

// Keep the tablet, ACI and the generation reference on the same public evidence.
// No plan, draft, crew, spend or private lab values enter this projection.
export function publicListing(item: Listing, step = 0, shared = false) {
  const lot = item.id === LOT.id;
  const released = lot && step === 4 && shared;
  const status = lot ? publicLotStatus(step, released) : reviewStatus[item.id];
  let comment = item.question;
  if (lot && step >= 2) {
    if (step === 2)
      comment =
        "A new sample was requested. Wait for the operator to review the results.";
    else if (step === 3)
      comment =
        "The operator is reviewing the new assay. The result has not been shared.";
    else if (released)
      comment =
        "The buyer requested a pilot. Check the shared assay. Recovery is untested.";
    else
      comment =
        "The operator held the assay for independent confirmation. The offer remains on hold.";
  }
  const match = item.match.map(([label, target, recorded]) => {
    let value = recorded;
    if (
      lot &&
      step >= 2 &&
      (label === "Copper floor" || label === "Arsenic ceiling")
    )
      value = released
        ? label === "Copper floor"
          ? LOT.newGrade
          : LOT.impurity
        : status;
    return [label, target, value];
  });
  return {
    id: item.id,
    name: item.name,
    kind: item.kind,
    region: item.region,
    commodity: item.commodity,
    party: item.party,
    partner: item.partner,
    scale: item.scale,
    terms: item.terms,
    ask: item.ask,
    unit: item.unit,
    condition: item.condition,
    files: item.files,
    status,
    comment,
    match,
  };
}
