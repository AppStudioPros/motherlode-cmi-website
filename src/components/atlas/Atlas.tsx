'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { type Grid, type Site, type AtlasConfig } from './model';
import MapView from './MapView';
import EvidencePanel from './EvidencePanel';
import { evidenceFor } from './product';
import TerrainSurvey, {buildSection,type GroundPoint,type Section} from './TerrainSurvey';
import ui from './inspector.module.css';
import css from './atlas.module.css';

type State={scope:string; id:string; focus:boolean; band:string; individual:boolean; tilted:boolean};
const overview:State={scope:'',id:'',focus:false,band:'',individual:false,tilted:false};
function read(sites:Site[],config:AtlasConfig,initial?:Site):State{
  if(initial)return {...overview,scope:config.kind==='well'?initial.group:'',id:initial.id,focus:true,tilted:true};
  const u=new URL(location.href), s=sites.find(s=>s.id===u.searchParams.get('pin')), focus=!!s&&u.searchParams.get('view')==='3d';
  const individual=config.kind==='well'&&u.searchParams.get('markers')==='wells';
  const scope=config.kind==='well'?(sites.find(r=>r.group===u.searchParams.get('basin'))?.group||(!individual&&s?.group)||''):'';
  return {scope,individual,id:s?.id||'',focus,band:config.bands.find(b=>b.name===u.searchParams.get('band'))?.name||'',tilted:focus||u.searchParams.get('tilt')==='1'};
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
  const [groupId,setGroupId]=useState(''),[itemId,setItemId]=useState(''),[panel,setPanel]=useState(true);
  const [probe,setProbe]=useState<GroundPoint|null>(null),[section,setSection]=useState<Section|null>(null);
  const [measuring,setMeasuring]=useState(false),[cursor,setCursor]=useState(0);
  const detail=useRef<HTMLElement>(null);
  function resetRecord(){setGroupId('');setItemId('');setPanel(true)}
  function resetSurvey(){setProbe(null);setSection(null);setMeasuring(false);setCursor(0)}
  function sample(point:GroundPoint,grid:Grid){
    if(measuring&&probe){
      const next=buildSection(probe,point,grid);
      if(next&&next.distance>0.5){setSection(next);setCursor(Math.floor(next.points.length/2));setMeasuring(false)}
    }else{setSection(null);setProbe(point)}
  }
  const entry=useRef(false),restore=useRef<State|null>(null), root=useRef<HTMLElement>(null);
  const area=sites.filter(s=>!state.scope||s.group===state.scope);
  const selected=sites.find(s=>s.id===state.id);
  const focus=state.focus?selected:undefined;
  useEffect(()=>{
    function sync(){setState(read(sites,config,initial));resetRecord()}
    sync();window.addEventListener('popstate',sync);
    return()=>window.removeEventListener('popstate',sync);
  },[sites,config,initial]);
  useEffect(()=>{onMapChange?.(state.scope,state.band,state.id)},[state.scope,state.band,state.id,onMapChange]);
  useEffect(()=>{resetSurvey()},[state.scope,focus?.id]);
  function change(patch:Partial<State>,push=false){
    const next={...state,...patch};
    if(patch.id!==undefined&&patch.id!==state.id)resetRecord();
    setState(next);
    if(initial)return;
    const url=new URL(location.href);
    const params:Record<string,string>={basin:next.scope,markers:next.individual?'wells':'',pin:next.id,view:next.focus?'3d':'',band:next.band,tilt:!next.focus&&next.tilted?'1':''};
    for(const [k,v] of Object.entries(params)){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)}
    if(push){history.pushState({...history.state,atlasEntry:true},'',url);entry.current=true}
    else history.replaceState(history.state,'',url);
  }
  function select(id:string){
    const site=sites.find(s=>s.id===id); if(!site)return;
    setPanel(true);
    if(initial)return;
    const inNational=state.individual&&!state.scope;
    const scope=config.kind==='well'&&!inNational?site.group:'';
    change({id,scope,focus:state.focus,tilted:state.tilted});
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
      if(!next.band)u.searchParams.delete('band');for(const k of ['view','tilt','markers'])u.searchParams.delete(k);
      history.replaceState(history.state,'',u);setState(next);resetRecord();root.current?.scrollIntoView({block:'start'});}
    window.addEventListener('atlas-inspect-record',inspect);return()=>window.removeEventListener('atlas-inspect-record',inspect);
  },[sites,config,initial]);
  const filtered=area.filter(s=>!state.band||s.band===state.band);
  const groups=selected?evidenceFor(selected.id):[],group=groups.find(g=>g.id===groupId)||groups[0];
  const item=group?.items.find(i=>i.id===itemId)||group?.items[0];
  const national=config.kind==='well'&&!state.scope&&!focus;
  function showFields(){detail.current?.scrollIntoView({block:'start'});detail.current?.focus({preventScroll:true})}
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
        {national&&<div aria-label="National map markers">{['Basins','Wells'].map(label=><button type="button" key={label} aria-pressed={state.individual===(label==='Wells')} onClick={()=>change({individual:label==='Wells',id:''})}>{label}</button>)}</div>}
        <div>{['3D','2D'].map(mode=><button key={mode} aria-pressed={state.tilted===(mode==='3D')} onClick={()=>change({tilted:mode==='3D'})}>{mode}</button>)}</div></div>
      <div className={ui.stage} data-focused={!!focus}>
      <MapView config={config} sites={sites} area={initial?[initial]:area} selected={selected} focus={focus} band={state.band}
        scope={state.scope.toLowerCase().replaceAll(' ','-')} individual={state.individual} labels={labels} contours={contours} evidence={evidence}
        measuring={measuring} section={section} cursor={cursor} probe={probe} onSample={sample}
        tilted={state.tilted} onPick={select} onGroup={scope=>change({scope,id:'',focus:false,tilted:false},true)}/>
      {panel&&selected&&group&&item&&<section className={ui.inspector} aria-label="Map evidence">
        <div className={ui.inspectTitle}><strong>{selected.name}</strong><span>{selected.band} · {selected.score}/100</span>
        <button type="button" aria-label="Close map evidence" onClick={()=>setPanel(false)}>×</button></div>
        <div className={ui.choices}>{groups.map(g=><button type="button" key={g.id} aria-pressed={group.id===g.id} onClick={()=>{setGroupId(g.id);setItemId('')}}>{g.label}</button>)}</div>
        <div className={ui.inspectValue} aria-live="polite"><b>{item.label}</b><strong>{item.value}</strong>
          <button type="button" onClick={showFields}>Inspect fields ↓</button></div>
      </section>}
      </div>
      {!national&&<div className={ui.commands}><span>{selected?'Tap the terrain for surface elevation.':'Tap a marker for its record or the terrain for elevation.'}</span>
        <button type="button" aria-pressed={measuring} onClick={()=>{resetSurvey();setMeasuring(!measuring)}}>Measure A–B</button></div>}
      <TerrainSurvey point={probe} measuring={measuring} section={section} cursor={cursor} onCursor={setCursor} onClear={resetSurvey}/>
      <footer className={css.credit}>{!focus&&config.kind==='well'&&!state.scope?(state.individual?'U.S. Census via US Atlas · select a well':'U.S. Census via US Atlas · select a basin'):
        <><a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Elevation · Mapzen / AWS ↗</a><span>Vertical relief exaggerated</span></>}</footer></div>
      {selected&&<article className={css.record} tabIndex={-1} ref={detail}><div className={css.recordHead}><div><small>{selected.place} · {selected.band}</small><h3>{selected.name}</h3></div>
        <div className={css.score}><b>{selected.score}</b> / 100<small>{config.unit}</small></div></div>
        <div className={css.facts}>{selected.facts.map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
        <div className={css.links}>{!focus&&<button onClick={explore}>Explore in 3D ↗</button>}
          {onScan&&!initial&&<button onClick={()=>onScan(selected.id)}>Open site scan →</button>}
          {selected.report&&!initial&&<a href={selected.report}>Full well report →</a>}</div>
        <EvidencePanel key={selected.id} site={selected} groups={groups} activeGroup={group?.id} activeItem={item?.id}
          onGroupChange={setGroupId} onItemChange={setItemId}/>
      </article>}
      </div>
    </div>
  </section>;
}
