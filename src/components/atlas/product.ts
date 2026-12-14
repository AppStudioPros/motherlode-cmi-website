import { MINES, type Mine } from '@/app/demo/_data/mines';
import type { AtlasConfig, Site } from './model';
import type { EvidenceGroup, EvidenceItem } from './evidence';

export const config: AtlasConfig = {
  name: 'MotherLode CMI', kind: 'mine', unit: 'Redig potential',
  region: 'Golden–Nederland corridor', accent: '#deb66b', featured: 'lamartine',
  caption: 'Freeland–Lamartine district', preview: 'Historic shaft dump · district reference',
  bands: [
    { name: 'High', color: '#77d4a0' }, { name: 'Medium', color: '#e4b466' },
    { name: 'Lower', color: '#a7bac3' }, { name: 'Unscored', color: '#adab9e' },
  ],
};

function predictedMineral(description: string, index: number): EvidenceItem {
  const match = /^(.+?) \((.+)\)$/.exec(description);
  const label = match?.[1] || description;
  return {
    id: 'bycatch-' + index,
    label,
    value: match?.[2] || 'Predicted bycatch',
    detail: 'The site record lists ' + label + ' as potential bycatch. It supplies no assay or confidence interval for this prediction.',
  };
}

function groupsFor(m: Mine): EvidenceGroup[] {
  const review = m.historical_review;
  if (review) {
    return [
      { id: 'history', label: 'Documented history', items: [
        { id: 'processing', label: 'Dump material milled', value: review.period, detail: review.finding },
        { id: 'material', label: 'Material in the source', value: 'Shaft dump', detail: review.material },
        { id: 'region', label: 'Regional map reference', value: 'District only', detail: review.mapNote },
      ] },
      { id: 'diligence', label: 'Open questions', items: [
        { id: 'status', label: 'Current inventory', value: 'Unverified', detail: review.unresolved.join(' · ') },
        { id: 'next', label: 'Next field decision', value: 'Locate material', detail: review.nextStep },
      ] },
    ];
  }
  const predictions = (m.critical_minerals_bycatch || []).map(predictedMineral);
  return [
    { id: 'minerals', label: 'Minerals', items: [
      ...predictions,
      { id: 'grade-low', label: 'Lower grade estimate', value: m.estimated_remaining_grade_low,
        detail: 'The upper estimate in the same record is ' + m.estimated_remaining_grade_high + '.' },
      { id: 'grade-high', label: 'Upper grade estimate', value: m.estimated_remaining_grade_high,
        detail: 'The lower estimate in the same record is ' + m.estimated_remaining_grade_low + '.' },
      { id: 'commodity', label: 'Primary commodity', value: m.commodity_primary,
        detail: 'Secondary commodities in this site record include ' + m.commodities_secondary.join(', ') + '.' },
      ...(predictions.length ? [] : [{
        id: 'bycatch-unreported', label: 'Predicted bycatch', value: 'Unreported',
        detail: 'This site record contains no mineral-bycatch prediction.',
      }]),
    ] },
    { id: 'geology', label: 'Geology', items: [
      { id: 'formation', label: 'Host geology', value: m.geological_formation,
        detail: 'Geological setting assigned to ' + m.name + ' in the site record.' },
      { id: 'signature', label: 'Satellite signature', value: m.satellite_signature,
        detail: 'The mine record describes this surface signature. The demo supplies no underlying satellite scene or assay.' },
      { id: 'location', label: 'Site position', value: m.lat.toFixed(4) + '°, ' + m.lng.toFixed(4) + '°',
        detail: m.town + '. The marker uses the coordinates supplied in the representative site record.' },
    ] },
    { id: 'workings', label: 'Workings & recovery', items: [
      { id: 'tailings', label: 'Tailings estimate', value: m.tailings_volume_estimate, detail: 'Historical production recorded for this site: ' + m.production_volume + '.' },
      { id: 'production', label: 'Historical production', value: m.production_volume,
        detail: 'The recorded operating period is ' + m.operational_period + '.' },
      { id: 'historic-method', label: 'Historical recovery', value: m.recovery_method_used,
        detail: 'The site record lists ' + m.modern_recovery_method + ' for modern recovery.' },
      { id: 'modern-method', label: 'Possible recovery method', value: m.modern_recovery_method,
        detail: 'The historical operation used ' + m.recovery_method_used + '.' },
      { id: 'operating-period', label: 'Operating period', value: m.operational_period, detail: m.close_reason },
    ] },
    { id: 'site', label: 'Site record', items: [
      { id: 'score', label: 'Redig potential', value: m.redig_potential_score === null ? 'Unscored' : m.redig_potential_score + ' / 100', score: m.redig_potential_score ?? undefined,
        detail: 'Screening score assigned to this representative mine record.' },
      { id: 'mercury', label: 'Mercury risk in demo', value: m.mercury_risk,
        detail: 'The record identifies the historical recovery method as ' + m.recovery_method_used + '.' },
      { id: 'closure', label: 'Closure history', value: m.close_reason,
        detail: 'Recorded operating period: ' + m.operational_period + '.' },
      { id: 'ownership', label: 'Claim description', value: m.claim_status,
        detail: 'The demo records the owner type as ' + m.owner_type + '. It does not give a verification date for claim status.' },
    ] },
  ];
}

const mineGroups = new Map(MINES.map(m => [m.id, groupsFor(m)]));
export function evidenceFor(id: string): EvidenceGroup[] {
  return mineGroups.get(id) || [];
}

export const sites: Site[] = MINES.map(m => ({
  id: m.id, name: m.name, lat: m.lat, lng: m.lng, place: m.town, group: 'Front Range',
  formation: m.geological_formation, score: m.redig_potential_score,
  band: m.redig_potential_score === null ? 'Unscored' : m.redig_potential_score >= 80 ? 'High' : m.redig_potential_score >= 60 ? 'Medium' : 'Lower',
  source: m.historical_review ? {
    label: 'USGS Bulletin 1032-B, p. ' + m.historical_review.sourcePage,
    href: m.historical_review.sourceURL,
    sample: '/sample-report.pdf',
  } : undefined,
  facts: m.historical_review ? [
    ['Historical material', 'Lamartine shaft dump'],
    ['Milling documented', m.historical_review.period],
    ['Map position', 'Regional reference only'],
  ] : [['Primary commodity', m.commodity_primary], ['Operating period', m.operational_period], ['Geology', m.geological_formation]],
  evidence: evidenceFor(m.id)[0].items.map(i => ({ name: i.label, text: i.value })),
}));
