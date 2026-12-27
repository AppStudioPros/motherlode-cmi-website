import Icon, { type SymbolName } from "../FieldIcons";
import type { Area } from "./workflow";
const symbols = {
  Case: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  Calendar:
    "M5 5h14q2 0 2 2v13H3V7q0-2 2-2zm2-3v6m10-6v6M3 10h18M7 14h1m4 0h1m4 0h.1M7 17h1m4 0h1",
  Safety: "M12 2l8.5 3.5V12q-.5 6-8.5 10-8-4-8.5-10V5.5ZM8.5 12l2.5 2.5 5-5",
  Equipment:
    "M3 7h10v10H8m-4 0H2zm10 3h5l4 4v3h-2m-4 0h-3M8 17.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  Messages: "M3 5q0-2 2-2h14q2 0 2 2v11q0 2-2 2H9l-6 4zM7 8h10M7 12h6",
};
export function AreaIcon({ area }: { area: Area }) {
  if (area in symbols)
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d={symbols[area as keyof typeof symbols]} />
      </svg>
    );
  const labels: Partial<Record<Area, SymbolName>> = {
    Log: "history",
    Buyer: "market",
    Portfolio: "map",
    Lab: "sample",
  };
  return <Icon name={labels[area] ?? "chart"} />;
}
