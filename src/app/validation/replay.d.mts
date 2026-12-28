type Entry = { id: string; value: number };
type RecordRow = Entry & { kind: string };
export const ledger: Entry[];
export const sources: RecordRow[];
export function reconcile(
  book: Entry[],
  records: RecordRow[],
): (RecordRow & {
  status: "conflict" | "duplicate" | "match" | "missing";
})[];
