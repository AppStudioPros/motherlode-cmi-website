import type { Mine } from '@/app/demo/_data/mines';
import type { EvidenceKind } from '@/components/Evidence';
import type { Site } from './model';

export type EvidenceItem = {
  id: string;
  label: string;
  value: string;
  kind: EvidenceKind;
  detail?: string;
  source?: { label: string; href: string; year: number };
  score?: number;
};

export type EvidenceGroup = {
  id: string;
  label: string;
  items: EvidenceItem[];
};

// One selection drives the terrain label, compact inspector and full reading.
export function selectEvidence(
  groups: EvidenceGroup[], groupId: string, itemId: string,
  initial?: { group: string; item: string },
) {
  const group = groups.find(g => g.id === (groupId || initial?.group)) || groups[0];
  const wanted = itemId || (!groupId && initial?.item);
  const item = group?.items.find(i => i.id === wanted) || group?.items[0];
  return { group, item };
}

export function sourcesFor(m: Mine): Site['sources'] {
  const review = m.historical_review;
  if (review) return [
    { label: 'USGS Bulletin 1032-B, p. ' + review.sourcePage, href: review.sourceURL },
    { label: 'USGS plate 1', href: review.mapSourceURL },
  ];
  // Distinct sections of the same report can support different dated events.
  const sources = new Map<string, Set<string>>();
  for (const event of m.history_events ?? []) {
    const labels = sources.get(event.url) ?? new Set<string>();
    sources.set(event.url, labels.add(event.source));
  }
  return Array.from(sources, ([href, labels]) => ({ href, label: [...labels].join(' / ') }));
}

export function factsFor(m: Mine): Site['facts'] {
  if (m.historical_review) return [
    ['Historical material', 'Lamartine shaft dump', m.evidence.history],
    ['Milling documented', m.historical_review.period, 'Verified'],
    ['Map reference', 'District grid only', m.evidence.location],
  ];
  return [
    m.history_events?.length
      ? ['Record years', [...new Set(m.history_events.map(event => event.year))].join(' · '), 'Verified']
      : ['Operating period', 'Dates unknown', m.evidence.history],
    ['Primary commodity', m.commodity_primary, m.evidence.commodities],
    ['Map position', 'Approximate', m.evidence.location],
  ];
}

function predictedMineral(description: string, index: number): EvidenceItem {
  const match = /^(.+?) \((.+)\)$/.exec(description);
  const label = match?.[1] || description;
  return {
    id: 'bycatch-' + index,
    label,
    kind: 'Modeled',
    value: match?.[2] || 'Predicted bycatch',
    detail: 'The demo uses ' + label + ' as a possible bycatch mineral. No assay or confidence interval supports this estimate.',
  };
}

export function groupsFor(m: Mine): EvidenceGroup[] {
  const review = m.historical_review;
  const evidence = m.evidence;
  const access: EvidenceItem = {
    id: 'ownership', label: 'Claims & availability', kind: evidence.availability, value: 'Access unknown',
    detail: 'Confirm ownership, claim status, availability and written permission independently before planning a visit.',
  };
  if (review) return [
    { id: 'history', label: 'Documented history', items: [
      { id: 'processing', label: 'Dump material milled', kind: 'Verified', value: review.period, detail: review.finding },
      { id: 'material', label: 'Material in the source', kind: evidence.history, value: 'Shaft dump', detail: review.material },
      { id: 'region', label: 'Regional map reference', kind: evidence.location, value: 'District only', detail: review.mapNote },
    ] },
    { id: 'diligence', label: 'Open questions', items: [
      { id: 'status', label: 'Current inventory', kind: evidence.inventory, value: 'Unverified', detail: review.unresolved.join(' · ') },
      { id: 'location', label: 'Shaft & material', kind: 'Unverified', value: 'Location unresolved', detail: m.location_basis },
      access,
      { id: 'next', label: 'Next field decision', kind: 'Modeled', value: 'Locate material', detail: review.nextStep },
    ] },
  ];
  if (m.redig_potential_score === null) {
    const records = (m.history_events || []).map((event, index): EvidenceItem => ({
      id: 'record-' + index,
      label: 'Record · ' + event.year,
      value: event.source,
      kind: evidence.history,
      detail: event.text,
      source: { label: event.source, href: event.url, year: event.year },
    }));
    return [
      ...(records.length ? [{ id: 'history', label: 'Dated records', items: records }] : []),
      { id: 'diligence', label: 'Open questions', items: [
        { id: 'status', label: 'Current inventory', kind: evidence.inventory, value: 'Unverified', detail: m.inventory_note },
        { id: 'location', label: 'Material location', kind: evidence.location, value: 'Approximate pin', detail: m.location_basis },
        { id: 'closure', label: 'Final closure', kind: evidence.closure, value: 'Unverified', detail: m.close_reason },
        access,
      ] },
    ];
  }
  const predictions = (m.critical_minerals_bycatch || []).map(predictedMineral);
  return [
    { id: 'minerals', label: 'Minerals', items: [
      ...predictions,
      { id: 'grade-low', label: 'Lower grade estimate', kind: evidence.inventory, value: m.estimated_remaining_grade_low,
        detail: 'The upper estimate in this scenario is ' + m.estimated_remaining_grade_high + '.' },
      { id: 'grade-high', label: 'Upper grade estimate', kind: evidence.inventory, value: m.estimated_remaining_grade_high,
        detail: 'The lower estimate in this scenario is ' + m.estimated_remaining_grade_low + '.' },
      { id: 'commodity', label: 'Primary commodity', kind: evidence.commodities, value: m.commodity_primary,
        detail: 'Other commodities in the demo record include ' + m.commodities_secondary.join(', ') + '.' },
      ...(predictions.length ? [] : [{
        id: 'bycatch-unreported', label: 'Predicted bycatch', kind: 'Unverified' as const, value: 'Unreported',
        detail: 'This site record contains no mineral-bycatch prediction.',
      }]),
    ] },
    { id: 'geology', label: 'Geology', items: [
      { id: 'formation', label: 'Host geology', kind: evidence.geology, value: m.geological_formation,
        detail: 'Confirm this setting against a geological map and field observations.' },
      { id: 'signature', label: 'Satellite signature', kind: evidence.satellite, value: m.satellite_signature,
        detail: 'The demo supplies no underlying satellite scene or assay for this site.' },
      { id: 'location', label: 'Site position', kind: evidence.location, value: 'Approximate · ' + m.town,
        detail: m.location_basis },
    ] },
    { id: 'workings', label: 'Workings & recovery', items: [
      { id: 'tailings', label: 'Tailings estimate', kind: evidence.inventory, value: m.tailings_volume_estimate,
        detail: 'A screening assumption. Confirm the location and measure the remaining material before using this estimate.' },
      { id: 'production', label: 'Historical production', kind: evidence.production, value: m.production_volume,
        detail: 'Past production alone cannot establish the remaining quantity or grade.' },
      { id: 'historic-method', label: 'Historical recovery', kind: evidence.recovery, value: m.recovery_method_used,
        detail: 'The demo assumes this processing method. Check mill records before relying on it.' },
      { id: 'modern-method', label: 'Possible recovery method', kind: evidence.recovery, value: m.modern_recovery_method,
        detail: 'A candidate for testing. Recovery depends on representative samples and process trials.' },
      { id: 'operating-period', label: m.history_events?.length ? 'Documented activity' : 'Operating period',
        kind: evidence.history, value: m.operational_period, detail: m.history_events?.map(e => e.year + ' · ' + e.text).join(' ') },
    ] },
    { id: 'site', label: 'Site record', items: [
      { id: 'score', label: 'Redig potential', kind: 'Modeled', value: m.redig_potential_score === null ? 'Unscored' : m.redig_potential_score + ' / 100', score: m.redig_potential_score ?? undefined,
        detail: 'Screening score assigned to this representative mine record.' },
      { id: 'mercury', label: 'Mercury risk', kind: evidence.hazards, value: 'Assessment needed',
        detail: 'A site-specific risk assessment requires field observations and testing.' },
      { id: 'closure', label: 'Closure history', kind: evidence.closure, value: m.close_reason,
        detail: 'Check the cause and final operating date against primary records.' },
      access,
    ] },
  ];
}
