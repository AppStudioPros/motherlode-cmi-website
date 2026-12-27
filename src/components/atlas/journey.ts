import { getMine } from "@/app/demo/_data/mines";
import { evidenceFor } from "./product";
import type { Journey } from "./JourneyPanel";

export function journeyFor(id: string): Journey | undefined {
  const mine = getMine(id);
  if (!mine) return;
  if (mine.historical_review) {
    const review = mine.historical_review;
    return {
      kind: "Historical",
      title: 'What remains after historical dump processing?',
      context: review.sourceTitle + ', p. ' + review.sourcePage + '. ' + review.mapNote,
      metrics: [
        { label: 'Processing documented', value: review.period, group: 'history', item: 'processing' },
        { label: 'Material described', value: 'Shaft dump', group: 'history', item: 'material' },
        { label: 'Current inventory', value: 'Unverified', group: 'diligence', item: 'status' },
      ],
      stages: ['Identify the historical material', 'Read the milling record', 'Review remaining questions'],
    };
  }
  const minerals = evidenceFor(id).find((g) => g.id === "minerals")!.items;
  const mineral = minerals.find(
    (item) =>
      item.id.startsWith("bycatch-") && item.id !== "bycatch-unreported",
  );
  const grade = minerals.find((item) => item.id === "grade-low")!;
  const reportedRange = mineral?.value.match(
    /([\d.]+)\s*[-–]\s*([\d.]+)\s*(g\/t|ppm|%)/i,
  );
  const localTons = mine.tailings_volume_estimate.match(
    /^[\d,.]+[MK]?\+?\s+tons\b/i,
  )?.[0];
  const tailingsLabel = /aggregated across district/i.test(
    mine.tailings_volume_estimate,
  )
    ? "District tailings estimate"
    : /with adjacent/i.test(mine.tailings_volume_estimate)
      ? "Combined tailings estimate"
      : "Estimated tailings";
  const primary = mine.commodity_primary;
  const bycatch = mineral?.label.toLowerCase();
  return {
    kind: "Modeled",
    title: bycatch
      ? primary + " workings with potential " + bycatch + " bycatch"
      : primary + " remaining-grade and tailings screen",
    context: "Illustrative grades, tonnages and scores. No current assay or site access is established.",
    metrics: [
      {
        label: tailingsLabel,
        value: localTons || mine.tailings_volume_estimate,
        group: "workings",
        item: "tailings",
        detail: mine.tailings_volume_estimate,
      },
      mineral
        ? {
            label: reportedRange
              ? "Predicted " + mineral.label.toLowerCase()
              : "Potential bycatch",
            value: reportedRange
              ? reportedRange[1] +
                "–" +
                reportedRange[2] +
                " " +
                reportedRange[3]
              : mineral.label,
            group: "minerals",
            item: mineral.id,
            detail: mineral.value,
          }
        : {
            label: "Lower grade estimate",
            value: grade.value,
            group: "minerals",
            item: grade.id,
            detail: grade.detail,
          },
      {
        label: "Reactivation screening score",
        value: mine.redig_potential_score + " / 100",
        group: "site",
        item: "score",
        detail: "Assigned score in this representative mine record.",
      },
    ],
    stages: [
      "Read historical workings",
      "Review tailings and grade estimates",
      "Locate the site evidence",
    ],
  };
}
