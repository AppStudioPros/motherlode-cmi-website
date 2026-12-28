'use client';
import { useEffect, useState } from 'react';
import { EvidenceBadge, type EvidenceKind } from '@/components/Evidence';
import type { AtlasConfig, Site } from './model';
import css from './journey.module.css';

export type JourneyMetric = {label:string; value:string; group:string; item:string; detail?:string};
export type Journey = {title:string; context:string; kind:EvidenceKind; metrics:JourneyMetric[]; stages:string[]};
export type JourneyStage = 'pick'|'ready'|'assessing'|'results'|'detail';

type Props = {
  config:AtlasConfig; stage:JourneyStage; site?:Site; journey?:Journey; step:number; basin:string;
  activeGroup:string; activeItem:string; onStart:()=>void; onMetric:(metric:JourneyMetric)=>void;
  onSkip:()=>void; sample?:Site; onSelect:(id:string)=>void;
};

function MetricValue({value,animate}:{value:string;animate:boolean}) {
  const [shown,setShown]=useState(value);
  useEffect(()=>{
    // Animate single numeric readings only. Keep grade ranges, qualifiers and pathway names intact.
    const match=value.match(/^([\d,]+)(\s+(?:tons|tonnes|ft|ppm|\/ 100)(?:\b|$).*)$/i);
    if(!animate||!match||window.matchMedia('(prefers-reduced-motion: reduce)').matches){setShown(value);return}
    const target=Number(match[1].replaceAll(',',''));
    if(!Number.isFinite(target))return;
    const began=performance.now();let handle=0;
    function frame(t:number){
      const progress=Math.min(1,(t-began)/480);
      setShown(progress===1?value:Math.round(target*(1-(1-progress)**3)).toLocaleString('en-US')+match![2]);
      if(progress<1)handle=requestAnimationFrame(frame);
    }
    handle=requestAnimationFrame(frame);return ()=>cancelAnimationFrame(handle);
  },[value,animate]);
  return <strong aria-hidden="true">{shown}</strong>;
}

export default function JourneyPanel({config,stage,site,journey,step,basin,sample,onStart,onMetric,onSkip,onSelect,activeGroup,activeItem}:Props){
  const mine=config.kind==='mine';
  const action=mine?'Scan this mine':'Assess this well';
  const complete=stage==='results'||stage==='detail';
  const steps=journey?.stages||[];
  if(!site||!journey)return <div className={css.empty}>
    <h3>{mine?'Pick a mine':basin?'Pick a well':'Pick a basin or well'}</h3>
    <p>{mine?'Select a mine to review its history and evidence gaps. Scored records also include illustrative screening scenarios.':'Select a pilot well to see its recommended pathway and the evidence behind it.'}</p>
    {sample&&<button type="button" className={css.example} onClick={()=>onSelect(sample.id)}>{mine?'Try '+sample.name:'Try '+sample.formation+' · '+sample.name} <span aria-hidden="true">↗</span></button>}
  </div>;
  return <div className={css.journey} data-complete={complete}>
    <header className={css.selected}>
      <small>{mine?site.place:site.group+' · '+site.place.split(' · ').at(-1)}</small>
      <h3>{mine?site.name:site.formation+' well'}</h3>
      <p>{mine?<><EvidenceBadge kind={site.facts[0][2]}/> {site.facts[0][0]} · {site.facts[0][1]}</>:site.name}</p>
    </header>
    {stage==='ready'&&<button type="button" onClick={onStart} className={css.primary}>{action} <span aria-hidden="true">→</span></button>}
    {stage==='assessing'&&<div className={css.processing} role="status" aria-label={mine?'Screening mine':'Assessing well'}>
      <div aria-hidden="true" className={css.track}><i style={{width:((step+1)/steps.length*100)+'%'}}/></div>
      <ol>{steps.map((s,i)=><li key={s} data-live={i===step} data-done={i<step}><i aria-hidden="true"/>{s}</li>)}</ol>
      <button type="button" onClick={onSkip}>Show results now</button>
    </div>}
    {complete&&<section aria-label={mine?'Screening results':'Assessment results'} className={css.results}>
      <small>{mine?<><EvidenceBadge kind={journey.kind}/> {site.score === null ? 'Source review' : 'Screening result'}</>:'Recommended pathway'}</small>
      <h4>{journey.title}</h4>
      <div className={css.metrics}>{journey.metrics.map(m=><button type="button" key={m.group+'/'+m.item}
        aria-label={m.label+' · '+m.value} data-evidence-group={m.group} data-evidence-item={m.item}
        aria-pressed={stage==='detail'&&m.group===activeGroup&&m.item===activeItem} onClick={()=>onMetric(m)}>
        <span className={css.metricLabel}>{m.label}</span><MetricValue value={m.value} animate={stage==='results'}/>
        <i aria-hidden="true">↗</i></button>)}</div>
      <p className={css.provenance}>{journey.context}</p>
      {site.id==='caribou'&&<a href="/validation" className={css.example}>Explore historical validation →</a>}
    </section>}
  </div>;
}
