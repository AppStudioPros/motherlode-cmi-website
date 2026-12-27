'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { loadGround, type Grid, type Site, type AtlasConfig } from './model';
import MapView from './MapView';
import JourneyPanel, {type JourneyMetric,type JourneyStage} from './JourneyPanel';
import {journeyFor} from './journey';
import flow from './journey.module.css';
import EvidencePanel from './EvidencePanel';
import FieldDepth from './FieldDepth';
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
export function HomeCard({config,sites,href = '/demo',spinning}:{config:AtlasConfig;sites:Site[];href?:string;spinning?:boolean}){
  const site=sites.find(s=>s.id===config.featured)!;
  return <a href={href} className={css.card} style={{'--atlas-accent':config.accent} as CSSProperties} aria-label={config.caption+' — open the '+config.name+' demo'}>
    <MapView config={config} sites={sites} area={[site]} focus={site} scope="" band="" miniature spinning={spinning} contours/>
    <div className={css.caption}><small>{config.kind==='mine'?'Colorado Front Range':'Smackover Formation · demo well'}</small><strong>{config.caption}</strong></div>
  </a>;
}
type Props={config:AtlasConfig;sites:Site[];initial?:Site;onScan?:(id:string)=>void;onResultChange?:(id:string|null)=>void;onMapChange?:(scope:string,band:string,id:string)=>void};
export function Atlas({config,sites,initial,onScan,onResultChange,onMapChange}:Props){
  const [state,setState]=useState<State>(initial?{...overview,scope:config.kind==='well'?initial.group:'',id:initial.id,focus:true,tilted:true}:overview);
  const [labels,setLabels]=useState(false),[contours,setContours]=useState(true),[evidence,setEvidence]=useState(true);
  const [groupId,setGroupId]=useState(''),[itemId,setItemId]=useState(''),[panel,setPanel]=useState(true);
  const [probe,setProbe]=useState<GroundPoint|null>(null),[section,setSection]=useState<Section|null>(null);
  const [measuring,setMeasuring]=useState(false),[cursor,setCursor]=useState(0);
  const detail=useRef<HTMLElement>(null),mapZone=useRef<HTMLDivElement>(null);
  const timers=useRef<number[]>([]);
  const [phase,setPhase]=useState<'assessing'|'results'|null>(null),[step,setStep]=useState(0);
  function cancelTimers(){for(const id of timers.current)window.clearTimeout(id);timers.current=[]}
  function stopRun(){cancelTimers();setPhase(null);setStep(0)}
  useEffect(()=>cancelTimers,[]);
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
  const journey=selected?journeyFor(selected.id):undefined;
  const stage:JourneyStage=focus?'detail':!selected?'pick':phase||'ready';
  useEffect(()=>{onResultChange?.(state.focus?state.id:null)},[onResultChange,state.focus,state.id]);
  useEffect(()=>{if(selected&&!initial)loadGround(selected.id).catch(()=>{})},[selected,initial]);
  useEffect(()=>{
    function sync(){stopRun();setState(read(sites,config,initial));resetRecord()}
    sync();window.addEventListener('popstate',sync);
    return()=>window.removeEventListener('popstate',sync);
  },[sites,config,initial]);
  useEffect(()=>{onMapChange?.(state.scope,state.band,state.id)},[state.scope,state.band,state.id,onMapChange]);
  useEffect(()=>{resetSurvey()},[state.scope,focus?.id]);
  function change(patch:Partial<State>,push=false){
    if(patch.id!==undefined||patch.band!==undefined||patch.scope!==undefined)stopRun();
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
    if(state.focus&&site.id===state.id)return;
    const inNational=state.individual&&!state.scope;
    const scope=config.kind==='well'&&!inNational?site.group:'';
    change({id,scope,focus:false,tilted:false});
  }
  function enterDetail(metric?:JourneyMetric){
    if(!selected)return;
    stopRun();
    if(metric){setGroupId(metric.group);setItemId(metric.item)}
    setPanel(true);
    if(!focus){
      restore.current={...state};change({focus:true,tilted:true},true);
    }
  }
  function showResults(){
    cancelTimers();setPhase('results');
    const preferred=journey?.metrics[0];
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timers.current.push(window.setTimeout(()=>enterDetail(preferred),reduced?320:1850));
  }
  function startAssessment(){
    if(!selected||!journey)return;
    stopRun();
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(window.innerWidth<=820){
      mapZone.current?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
    }
    if(reduced){showResults();return}
    setPhase('assessing');
    for(let i=1;i<journey.stages.length;i++){
      timers.current.push(window.setTimeout(()=>setStep(i),i*430));
    }
    timers.current.push(window.setTimeout(showResults,Math.max(1,journey.stages.length)*430));
  }
  function back(){
    stopRun();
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
      history.replaceState(history.state,'',u);stopRun();setState(next);resetRecord();root.current?.scrollIntoView({block:'start'});}
    window.addEventListener('atlas-inspect-record',inspect);return()=>window.removeEventListener('atlas-inspect-record',inspect);
  },[sites,config,initial]);
  const filtered=area.filter(s=>!state.band||s.band===state.band);
  const groups=selected?evidenceFor(selected.id):[],group=groups.find(g=>g.id===(groupId||(focus?journey?.metrics[0]?.group:undefined)))||groups[0];
  const item=group?.items.find(i=>i.id===(itemId||(!groupId&&focus?journey?.metrics[0]?.item:undefined)))||group?.items[0];
  const exampleSite=area.find(s=>s.id===config.featured&&(!state.band||state.band===s.band))||filtered[0];
  const national=config.kind==='well'&&!state.scope&&!focus;
  function showFields(){detail.current?.scrollIntoView({block:'start'});detail.current?.focus({preventScroll:true})}
  return <section ref={root} data-journey-stage={stage} className={css.atlas} style={{'--atlas-accent':config.accent} as CSSProperties} aria-label={config.name+' atlas'}>
    <header className={css.head}><div><small>{config.name} · Atlas</small><h2>{focus?focus.name:state.scope||config.region}</h2></div>
      {focus&&!initial?<button onClick={back}>← Back to overview</button>:state.scope&&!initial?<button onClick={()=>change({...overview,band:state.band})}>← All basins</button>:null}</header>
    <div className={flow.layout}>
      <div className={flow.map} data-detail={!!focus}>
      {!initial&&<div className={css.filters} aria-label="Map filters"><button aria-pressed={!state.band} onClick={()=>change({band:''})}>Show all · {area.length}</button>
        {config.bands.map(b=><button key={b.name} style={{'--tone':b.color} as CSSProperties} aria-pressed={state.band===b.name}
          onClick={()=>change({band:state.band===b.name?'':b.name,...(selected&&selected.band!==b.name?{id:'',focus:false}:{})})}><i/>{b.name} · {area.filter(s=>s.band===b.name).length}</button>)}</div>}
      <div ref={mapZone} data-map-zone className={css.frame}><div className={css.toolbar}><span aria-live="polite">{focus?'Local terrain':!filtered.length?'No matching records':filtered.length+' '+(config.kind==='mine'?'mine sites':'demo wells')}</span>
        {national&&<div aria-label="National map markers">{['Basins','Wells'].map(label=><button type="button" key={label} aria-pressed={state.individual===(label==='Wells')} onClick={()=>change({individual:label==='Wells',id:''})}>{label}</button>)}</div>}
        {focus && (
          <div role="group" aria-label="Result map controls">
            {['3D','2D'].map(mode=><button key={mode} aria-pressed={state.tilted===(mode==='3D')} onClick={()=>change({tilted:mode==='3D'})}>{mode}</button>)}
            <FieldDepth selected={focus} />
          </div>
        )}
      </div>
      <div className={ui.stage} data-focused={!!focus}>
      <MapView config={config} sites={sites} area={initial?[initial]:area} selected={selected} focus={focus} band={state.band}
        scope={state.scope.toLowerCase().replaceAll(' ','-')} individual={state.individual} labels={labels} contours={contours} evidence={evidence}
        measuring={measuring} section={section} cursor={cursor} probe={probe} onSample={focus?sample:undefined} screening={stage==='assessing'}
        tilted={state.tilted} onPick={select} onGroup={scope=>change({scope,id:'',focus:false,tilted:false},true)}/>
      {focus&&panel&&selected&&group&&item&&<section className={ui.inspector} aria-label="Map evidence">
        <div className={ui.inspectTitle}><strong>{selected.name}</strong><span>{selected.score === null ? 'Unscored' : selected.band + ' · ' + selected.score + '/100'}</span>
        <button type="button" aria-label="Close map evidence" onClick={()=>setPanel(false)}>×</button></div>
        <div className={ui.choices}>{groups.map(g=><button type="button" key={g.id} aria-pressed={group.id===g.id} onClick={()=>{setGroupId(g.id);setItemId('')}}>{g.label}</button>)}</div>
        <div className={ui.inspectValue} aria-live="polite"><b>{item.label}</b><strong>{item.value}</strong>
          <button type="button" onClick={showFields}>Inspect fields ↓</button></div>
      </section>}
      </div>
      {focus&&<div className={ui.commands}><span>{selected?'Tap the terrain for surface elevation.':'Tap a marker for its record or the terrain for elevation.'}</span>
        <button type="button" aria-pressed={measuring} onClick={()=>{resetSurvey();setMeasuring(!measuring)}}>Measure A–B</button></div>}
      <TerrainSurvey point={probe} measuring={measuring} section={section} cursor={cursor} onCursor={setCursor} onClear={resetSurvey}/>
      <footer className={css.credit}>{!focus&&config.kind==='well'&&!state.scope?(state.individual?'U.S. Census via US Atlas · select a well':'U.S. Census via US Atlas · select a basin'):
        <><a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Elevation · Mapzen / AWS ↗</a><span>Vertical relief exaggerated</span></>}</footer></div>
      </div>
      <aside className={flow.dock}>
        <JourneyPanel config={config} site={selected} journey={journey} stage={stage} step={step} basin={state.scope}
          activeGroup={group?.id||''} activeItem={item?.id||''} onStart={startAssessment} onSkip={showResults}
          onSelect={select} onMetric={enterDetail} sample={exampleSite}/>
        {!initial&&<div className={flow.picker}><label>{config.kind==='mine'?'Mine site':'Pilot well'}<select aria-label="Select a record" value={state.id} onChange={e=>select(e.target.value)}>
          <option value="">Select a record</option>{filtered.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label></div>}
      <details className={css.rail}><summary>Map layers</summary><div>
        <label><input type="checkbox" checked={labels} onChange={e=>setLabels(e.target.checked)}/> Record labels</label>
        <label><input type="checkbox" checked={contours} onChange={e=>setContours(e.target.checked)}/> Ground contours</label>
        {focus&&<label><input type="checkbox" checked={evidence} onChange={e=>setEvidence(e.target.checked)}/> {config.kind==='well'?'Wellbore schematic':'Evidence label'}</label>}
        <small>{config.kind==='mine'?'Representative mine records':'Synthetic well records'}<br/>Surface elevation in metres</small>
      </div></details>
      </aside>
      {focus&&selected&&<article className={css.record+' '+flow.record} tabIndex={-1} ref={detail}><div className={css.recordHead}><div><small>{selected.place} · {selected.band}</small><h3>{selected.name}</h3></div>
        {selected.score !== null && <div className={css.score}><b>{selected.score}</b> / 100<small>{config.unit}</small></div>}</div>
        <div className={css.facts}>{selected.facts.map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
        <div className={css.links}>
          {onScan&&!initial&&<button onClick={()=>onScan(selected.id)}>Open mine dossier →</button>}
          {selected.source&&<><a href={selected.source.href}>{selected.source.label} ↗</a><a href={selected.source.sample}>Download sample report (PDF)</a></>}
          {selected.report&&!initial&&<a href={selected.report}>Full well report →</a>}</div>
        <EvidencePanel key={selected.id} site={selected} groups={groups} activeGroup={group?.id} activeItem={item?.id}
          onGroupChange={setGroupId} onItemChange={setItemId}/>
      </article>}
    </div>
  </section>;
}
