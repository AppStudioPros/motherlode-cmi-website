// Ute–Ulay, Table A1. Convert reported inches to feet for the first 8 ft.
// One set of boundaries drives the home panel, the drawn intervals and taps.
export const samples = [
  { id: "UU-2A", from: 0, to: 2, copper: 92.1 },
  { id: "UU-2B", from: 2, to: 6, copper: 712 },
  { id: "UU-2C", from: 6, to: 8, copper: 283 },
];

export const extent = samples[samples.length - 1].to;

export function sampleIndex(id) {
  return samples.findIndex(record => record.id === id);
}

// A tap exactly on a shared edge selects the deeper record. Include the bottom edge.
export function sampleAt(fraction) {
  if (fraction === 1) return samples.length - 1;
  const feet = fraction * extent;
  return samples.findIndex(record => feet >= record.from && feet < record.to);
}
