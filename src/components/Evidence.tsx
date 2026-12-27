import s from "./Evidence.module.css";

const definitions = {
  Verified: "A specific value checked against its cited source.",
  Historical: "A dated record of past activity or conditions.",
  Modeled: "An illustrative assumption, calculation or simulation.",
  Unverified: "A claim or question that still needs evidence.",
} as const;

export type EvidenceKind = keyof typeof definitions;

export function EvidenceBadge({ kind }: { kind: EvidenceKind }) {
  return (
    <span className={s.badge} data-evidence={kind} title={definitions[kind]}>
      {kind}
    </span>
  );
}

export function EvidenceKey() {
  return (
    <dl className={s.key} aria-label="How to read the evidence">
      {(Object.keys(definitions) as EvidenceKind[]).map((kind) => (
        <div key={kind}>
          <dt>
            <EvidenceBadge kind={kind} />
          </dt>
          <dd>{definitions[kind]}</dd>
        </div>
      ))}
    </dl>
  );
}
