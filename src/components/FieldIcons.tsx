const symbols = {
  arrow: "M4 12h16m-6-6 6 6-6 6",
  next: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  diagonal: "M6 18 18 6M6 6h12v12",
  down: "m6 9 6 6 6-6",
  map: "m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15",
  terrain: "m2 19 7-15 5 10 3-6 5 11H2Zm4-8 3 2 3-2",
  history: "M3 11a9 9 0 1 1 2.4 7.3M3 4v7h6m3-4v5l3 2",
  sample: "M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10m-5 2.5h.2",
  document: "M5 3h10l4 4v14H5zM14 3v5h5m-11 4h8m-8 4h5",
  layers: "M2 7l10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5",
  aci: "M12 5c.8 5 2 7 8 8-6 1-7.2 3-8 8-.8-5-2-7-8-8 6-1 7.2-3 8-8ZM19 2v6m-3-3h6M4 3v4M2 5h4",
  focus: "M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",
  close: "M5 5l14 14m0-14L5 19",
  menu: "M2 6h20M2 12h20M2 18h20",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  pin: "M19 10q0 5-7 12-7-7-7-12a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  chart: "M4 3v17h17M8 16v-3m5 3V9m5 7V5",
  pick: "M4 21 16 7m-1-3q4 2 6 9l-8-6-6-4q5-1 8 1ZM3 20l2 2",
  plant: "M3 21V10l6 4v-4l6 4 1-11h4l1 18H3Zm4-4h1m3 0h1m3 0h1",
  market: "M3 10h18L19 4H5L3 10Zm1 0v10h16V10M9 20v-6h6v6M9 4l-1 6m7-6 1 6",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z",
  play: "M6 4 20 12 6 20Z",
  pause: "M8 5v14m8-14v14",
  check: "m4 12 5 5L20 6",
  compass: "m12 3 7 17-7-4-7 4 7-17Z",
  reset: "M4 5v6h6M4 11a8 8 0 1 1 2 7",
  rotate: "M4 9c6-4 18-2 18 3s-12 7-18 3m3-3-4-3 3-5",
};
export type SymbolName = keyof typeof symbols;
export default function Icon({
  name,
  size = 18,
}: {
  name: SymbolName;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={name === "pause" ? 3 : 1.65}
    >
      <path d={symbols[name]} />
    </svg>
  );
}
