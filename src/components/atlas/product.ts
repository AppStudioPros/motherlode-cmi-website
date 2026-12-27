import { MINES } from '@/app/demo/_data/mines';
import type { AtlasConfig, Site } from './model';
import { groupsFor, factsFor, sourcesFor, type EvidenceGroup } from './evidence';

export const config: AtlasConfig = {
  name: 'MotherLode CMI', kind: 'mine', unit: 'Redig potential',
  region: 'Golden–Nederland corridor', accent: '#deb66b', featured: 'lamartine',
  caption: 'Freeland–Lamartine district', preview: 'Historic shaft dump · district reference',
  bands: [
    { name: 'High', color: '#77d4a0' }, { name: 'Medium', color: '#e4b466' },
    { name: 'Lower', color: '#a7bac3' }, { name: 'Unscored', color: '#adab9e' },
  ],
};

const mineGroups = new Map(MINES.map(m => [m.id, groupsFor(m)]));
export function evidenceFor(id: string): EvidenceGroup[] {
  return mineGroups.get(id) || [];
}

export const sites: Site[] = MINES.map(m => ({
  id: m.id, name: m.name, lat: m.lat, lng: m.lng, place: m.town, group: 'Front Range',
  formation: m.geological_formation, score: m.redig_potential_score,
  band: m.redig_potential_score === null ? 'Unscored' : m.redig_potential_score >= 80 ? 'High' : m.redig_potential_score >= 60 ? 'Medium' : 'Lower',
  facts: factsFor(m), sources: sourcesFor(m),
  sample: m.historical_review ? '/sample-report.pdf' : undefined,
}));
