import type { AtlasConfig, Site } from './model';

export type State = {scope:string; id:string; focus:boolean; band:string; individual:boolean; tilted:boolean};
export const overview:State = {scope:'', id:'', focus:false, band:'', individual:false, tilted:false};

/** A pin alone is a selection on the overview. Both 2D and 3D are detail views. */
export function readAtlasState(params:URLSearchParams, sites:Site[], config:AtlasConfig, initial?:Site):State {
  if (initial) return {...overview, scope:config.kind==='well'?initial.group:'', id:initial.id, focus:true, tilted:true};
  const site = sites.find(s => s.id === params.get('pin'));
  // An old link may have a score filter that no longer includes this record.
  const band = config.bands.find(b => b.name === params.get('band'))?.name || '';
  const view = params.get('view');
  const focus = !!site && (view === '3d' || view === '2d');
  const individual = config.kind === 'well' && params.get('markers') === 'wells';
  const scope = config.kind === 'well'
    ? sites.find(r => r.group === params.get('basin'))?.group || (!individual && site?.group) || ''
    : '';
  return {
    scope, individual, id: site?.id || '', focus,
    band: site && site.band !== band ? '' : band,
    tilted: focus ? view === '3d' : params.get('tilt') === '1',
  };
}

export function writeAtlasState(params:URLSearchParams, state:State) {
  const values = {
    basin: state.scope, markers: state.individual ? 'wells' : '', pin: state.id,
    view: state.focus ? (state.tilted ? '3d' : '2d') : '',
    band: state.band, tilt: !state.focus && state.tilted ? '1' : '',
  };
  for (const [k,v] of Object.entries(values)) {
    if (v) params.set(k,v);
    else params.delete(k);
  }
}
