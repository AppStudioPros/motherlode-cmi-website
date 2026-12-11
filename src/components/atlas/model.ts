export type Site = {
  id: string; name: string; lat: number; lng: number; score: number; band: string;
  place: string; group: string; formation: string; facts: [string, string][];
  evidence: { name: string; text: string }[]; report?: string;
};
export type AtlasConfig = {
  name: string; region: string; unit: string; accent: string; kind: 'mine' | 'well';
  bands: { name: string; color: string }[]; featured: string; preview: string; caption: string;
};
export type Frame = { lat: number; lng: number; span: number; turn: number; tilt: number };
export type Grid = { w: number; e: number; n: number; s: number; size: number; values: number[] };
export type Land = number[][][];
export const rad = Math.PI / 180;
export function frameFor(points: Site[], aspect: number, close = false): Frame {
  const min = (k: 'lat'|'lng') => Math.min(...points.map(p => p[k]));
  const max = (k: 'lat'|'lng') => Math.max(...points.map(p => p[k]));
  const lat = (min('lat') + max('lat')) / 2;
  const span = close ? .115 : Math.max(.18, (max('lng')-min('lng'))*Math.cos(lat*rad)*1.45, (max('lat')-min('lat'))*aspect*1.6);
  return {lat, lng: (min('lng')+max('lng'))/2, span, turn: close ? -.32 : 0, tilt: close ? .96 : 0};
}
const cache = new Map<string, Promise<Grid>>();
export function loadGround(id: string) {
  let job = cache.get(id);
  if (!job) {
    job = fetch('/atlas/'+encodeURIComponent(id)+'.json').then(r=>{
      if(!r.ok) throw new Error('Terrain unavailable');
      return r.json() as Promise<Grid>;
    }).catch(e=>{cache.delete(id);throw e});
    cache.set(id, job);
  }
  return job;
}
