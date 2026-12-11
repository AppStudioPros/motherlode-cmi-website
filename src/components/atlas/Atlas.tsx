'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { type Site, type AtlasConfig } from './model';
import MapView from './MapView';
import css from './atlas.module.css';

type State={scope:string; id:string; focus:boolean; band:string; tilted:boolean};
const overview:State={scope:'',id:'',focus:false,band:'',tilted:false};
function read(sites:Site[],config:AtlasConfig,initial?:Site):State{
  if(initial)return {...overview,scope:config.kind==='well'?initial.group:'',id:initial.id,focus:true,tilted:true};
  const u=new URL(location.href), s=sites.find(s=>s.id===u.searchParams.get('pin')), focus=!!s&&u.searchParams.get('view')==='3d';
  const scope=config.kind==='well'?(s?.group||sites.find(s=>s.group===u.searchParams.get('basin'))?.group||''):'';
  return {scope,id:s?.id||'',focus,band:config.bands.find(b=>b.name===u.searchParams.get('band'))?.name||'',tilted:focus||u.searchParams.get('tilt')==='1'};
}
export function HomeCard({config,sites}:{config:AtlasConfig;sites:Site[]}){
  const site=sites.find(s=>s.id===config.featured)!;
  return <a href="/demo" className={css.card} style={{'--atlas-accent':config.accent} as CSSProperties} aria-label={config.caption+' — open the '+config.name+' demo'}>
    <MapView config={config} sites={sites} area={[site]} focus={site} scope="" band="" miniature contours/>
    <div className={css.caption}><small>{config.kind==='mine'?'Colorado Front Range':'Smackover Formation · demo well'}</small><strong>{config.caption}</strong></div>
  </a>;
}
type Props={config:AtlasConfig;sites:Site[];initial?:Site;onScan?:(id:string)=>void;onMapChange?:(scope:string,band:string,id:string)=>void};
export function Atlas({config,sites,initial,onScan,onMapChange}:Props){
  const [state,setState]=useState<State>(initial?{...overview,scope:config.kind==='well'?initial.group:'',id:initial.id,focus:true,tilted:true}:overview);
  const [labels,setLabels]=useState(false),[contours,setContours]=useState(true),[evidence,setEvidence]=useState(true);
  const [field,setField]=useState(0);
  const entry=useRef(false),restore=useRef<State|null>(null), root=useRef<HTMLElement>(null);
  const area=sites.filter(s=>!state.scope||s.group===state.scope);
  const selected=sites.find(s=>s.id===state.id);
  const focus=state.focus?selected:undefined;
  useEffect(()=>{
    function sync(){setState(read(sites,config,initial));setField(0)}
    sync();window.addEventListener('popstate',sync);
    return()=>window.removeEventListener('popstate',sync);
  },[sites,config,initial]);
  useEffect(()=>{onMapChange?.(state.scope,state.band,state.id)},[state.scope,state.band,state.id,onMapChange]);
  function change(patch:Partial<State>,push=false){
    const next={...state,...patch};
    if(patch.id!==undefined&&patch.id!==state.id)setField(0);
    setState(next);
    if(initial)return;
    const url=new URL(location.href);
    const params:Record<string,string>={basin:next.scope,pin:next.id,view:next.focus?'3d':'',band:next.band,tilt:!next.focus&&next.tilted?'1':''};
    for(const [k,v] of Object.entries(params)){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)}
    if(push){history.pushState({...history.state,atlasEntry:true},'',url);entry.current=true}
    else history.replaceState(history.state,'',url);
  }
  function select(id:string){
    const site=sites.find(s=>s.id===id); if(!site)return;
    change({id,scope:config.kind==='well'?site.group:'',focus:false,tilted:false});
  }
  function explore(){
    if(!selected)return;
    restore.current={...state};change({focus:true,tilted:true},true);
  }
  function back(){
    if(!initial&&entry.current&&history.state?.atlasEntry){history.back();entry.current=false;return}
    change(restore.current||{focus:false,tilted:false});
  }
  useEffect(()=>{
    if(initial)return;
    function inspect(event:Event){const id=(event as CustomEvent<string>).detail;const site=sites.find(s=>s.id===id); if(!site)return;
      const u=new URL(location.href); const prior=read(sites,config);
      const next={...overview,scope:config.kind==='well'?site.group:'',id,band:prior.band===site.band?prior.band:''};
      u.searchParams.set('pin',id);if(next.scope)u.searchParams.set('basin',next.scope);
      if(!next.band)u.searchParams.delete('band');for(const k of ['view','tilt'])u.searchParams.delete(k);
      history.replaceState(history.state,'',u);setState(next);setField(0);root.current?.scrollIntoView({block:'start'});}
    window.addEventListener('atlas-inspect-record',inspect);return()=>window.removeEventListener('atlas-inspect-record',inspect);
  },[sites,config,initial]);
  const filtered=area.filter(s=>!state.band||s.band===state.band), currentFact=selected?.evidence[field]||selected?.evidence[0];
  return <section ref={root} className={css.atlas} style={{'--atlas-accent':config.accent} as CSSProperties} aria-label={config.name+' atlas'}>
    <header className={css.head}><div><small>{config.name} · Atlas</small><h2>{focus?focus.name:state.scope||config.region}</h2></div>
      {focus&&!initial?<button onClick={back}>← Back to overview</button>:state.scope&&!initial?<button onClick={()=>change({...overview,band:state.band})}>← All basins</button>:null}</header>
    <div className={css.workspace}>
      <details className={css.rail} open><summary>Map layers</summary><div>
        <label><input type="checkbox" checked={labels} onChange={e=>setLabels(e.target.checked)}/> Record labels</label>
        <label><input type="checkbox" checked={contours} onChange={e=>setContours(e.target.checked)}/> Ground contours</label>
        {focus&&<label><input type="checkbox" checked={evidence} onChange={e=>setEvidence(e.target.checked)}/> {config.kind==='well'?'Wellbore schematic':'Evidence label'}</label>}
        {!initial&&<label className={css.chooser}>{config.kind==='mine'?'Mine site':'Pilot well'}<select aria-label="Select a record" value={state.id} onChange={e=>select(e.target.value)}>
          <option value="">Select a record</option>{filtered.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>}
        <small>{config.kind==='mine'?'Representative mine records':'Synthetic well records'}<br/>Surface elevation in metres</small>
      </div></details>
      <div className={css.main}>
      {!initial&&<div className={css.filters} aria-label="Map filters"><button aria-pressed={!state.band} onClick={()=>change({band:''})}>Show all · {area.length}</button>
        {config.bands.map(b=><button key={b.name} style={{'--tone':b.color} as CSSProperties} aria-pressed={state.band===b.name}
          onClick={()=>change({band:state.band===b.name?'':b.name,...(selected&&selected.band!==b.name?{id:'',focus:false}:{})})}><i/>{b.name} · {area.filter(s=>s.band===b.name).length}</button>)}</div>}
      <div className={css.frame}><div className={css.toolbar}><span aria-live="polite">{focus?'Local terrain':!filtered.length?'No matching records':filtered.length+' '+(config.kind==='mine'?'mine sites':'demo wells')}</span>
        <div>{['3D','2D'].map(mode=><button key={mode} aria-pressed={state.tilted===(mode==='3D')} onClick={()=>change({tilted:mode==='3D'})}>{mode}</button>)}</div></div>
      <MapView config={config} sites={sites} area={area} selected={selected} focus={focus} band={state.band}
        scope={state.scope.toLowerCase().replaceAll(' ','-')} labels={labels} contours={contours} evidence={evidence}
        tilted={state.tilted} onPick={id=>{if(!focus)select(id)}} onGroup={scope=>change({scope,id:'',focus:false,tilted:false},true)}/>
      <footer className={css.credit}>{!focus&&config.kind==='well'&&!state.scope?'U.S. Census via US Atlas · select a basin':
        <><a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Elevation · Mapzen / AWS ↗</a><span>Vertical relief exaggerated</span></>}</footer></div>
      {selected&&<article className={css.record}><div className={css.recordHead}><div><small>{selected.place} · {selected.band}</small><h3>{selected.name}</h3></div>
        <div className={css.score}><b>{selected.score}</b> / 100<small>{config.unit}</small></div></div>
        <div className={css.facts}>{selected.facts.map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
        {currentFact&&<div className={css.evidence}><label>{config.kind==='mine'?'Mineral evidence':'Viability evidence'} <select value={field} onChange={e=>setField(Number(e.target.value))}>
          {selected.evidence.map((v,i)=><option key={i} value={i}>{v.name}</option>)}</select></label><p>{currentFact.text}</p></div>}
        <div className={css.links}>{!focus&&<button onClick={explore}>Explore in 3D ↗</button>}
          {onScan&&!initial&&<button onClick={()=>onScan(selected.id)}>Open site scan →</button>}
          {selected.report&&!initial&&<a href={selected.report}>Full well report →</a>}</div>
      </article>}
      </div>
    </div>
  </section>;
}
