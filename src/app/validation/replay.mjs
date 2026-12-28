// Fixed exercise. IDs are unique per sample, with a single analyte in one unit.
// No operator records or original SRK sample-level measurements are used.
export const ledger = [
  { id: "D-01", value: 12 },
  { id: "D-02", value: 17 },
  { id: "C-03", value: 23 },
];

export const sources = [
  { id: "D-01", kind: "Drill log", value: 12 },
  { id: "D-02", kind: "Lab sheet", value: 17 },
  { id: "I-04", kind: "Infill", value: 19 },
  { id: "C-03", kind: "Lab sheet", value: 32 },
  { id: "C-05", kind: "Channel", value: 14 },
  { id: "D-02", kind: "Log copy", value: 17 },
];

export function reconcile(book, records) {
  const values = new Map();
  for (const { id, value } of [...book, ...records]) {
    if (!values.has(id)) values.set(id, new Set());
    values.get(id).add(value);
  }
  const seen = new Set();
  return records.map((row) => {
    const { id } = row;
    // Conflicting records always require review, even if a copy also agrees.
    const status =
      values.get(id).size > 1
        ? "conflict"
        : seen.has(id)
          ? "duplicate"
          : book.some((item) => item.id === id)
            ? "match"
            : "missing";
    seen.add(id);
    return { ...row, status };
  });
}
