export type EvidenceItem = {
  id: string;
  label: string;
  value: string;
  detail?: string;
  score?: number;
};

export type EvidenceGroup = {
  id: string;
  label: string;
  items: EvidenceItem[];
};
