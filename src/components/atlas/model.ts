import type { EvidenceKind } from '@/components/Evidence';

export type Site = {
  id: string; name: string; lat: number; lng: number; score: number | null; band: string;
  place: string; group: string; formation: string; facts: [string, string, EvidenceKind][];
  report?: string; sample?: string;
  sources: { label: string; href: string }[];
};
export type AtlasConfig = {
  name: string; region: string; unit: string; accent: string; kind: 'mine' | 'well';
  bands: { name: string; color: string }[]; featured: string; preview: string; caption: string;
};
export type Frame = { lat: number; lng: number; span: number; turn: number; tilt: number };
export type Grid = { w: number; e: number; n: number; s: number; size: number; values: number[] };
type PackedGrid = Grid & { detail?: { size:number; encoding:string; data:string } };

function unpackGround(grid:PackedGrid):Grid {
  const packed=grid.detail;
  if(!packed || packed.encoding!=='row-delta-zigzag-v1')return grid;
  const n=packed.size;
  if(!Number.isInteger(n)||n<2||n>513)throw new Error('Invalid terrain dimensions');
  const bytes=atob(packed.data), values=new Array<number>(n*n);
  let byte=0;
  for(let y=0;y<n;y++){
    let elevation=0;
    for(let x=0;x<n;x++){
      let delta=0,shift=0,part:number;
      do {
        if(byte>=bytes.length||shift>=28)throw new Error('Invalid terrain data');
        part=bytes.charCodeAt(byte++);delta|=(part&127)<<shift;shift+=7;
      }while(part&128);
      elevation+=(delta>>>1)^-(delta&1);
      values[y*n+x]=elevation;
    }
  }
  if(byte!==bytes.length)throw new Error('Invalid terrain length');
  return {w:grid.w,e:grid.e,s:grid.s,n:grid.n,size:n,values};
}

/** WGS84 point bilinearly interpolated on the measured elevation grid, in metres. */
export function sampleGround(grid:Grid,lat:number,lng:number):number|null {
  if(!Number.isFinite(lat)||!Number.isFinite(lng)||lat<grid.s||lat>grid.n||lng<grid.w||lng>grid.e)return null;
  const n=grid.size,u=(lng-grid.w)/(grid.e-grid.w)*(n-1),v=(grid.n-lat)/(grid.n-grid.s)*(n-1);
  const x=Math.min(n-2,Math.floor(u)),y=Math.min(n-2,Math.floor(v)),fx=u-x,fy=v-y,i=y*n+x;
  return (grid.values[i]*(1-fx)+grid.values[i+1]*fx)*(1-fy)+(grid.values[i+n]*(1-fx)+grid.values[i+n+1]*fx)*fy;
}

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
      return (r.json() as Promise<PackedGrid>).then(unpackGround);
    }).catch(e=>{cache.delete(id);throw e});
    cache.set(id, job);
  }
  return job;
}
