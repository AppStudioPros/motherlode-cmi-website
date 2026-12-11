'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { drawMap } from './draw';
import { frameFor, loadGround, rad, type AtlasConfig, type Frame, type Grid, type Land, type Site } from './model';
import css from './atlas.module.css';

type Props={ config:AtlasConfig; sites:Site[]; area:Site[]; focus?:Site; selected?:Site;
  band:string; scope:string; miniature?:boolean; labels?:boolean; contours?:boolean; evidence?:boolean;
  tilted?:boolean; onPick?:(id:string)=>void; onGroup?:(name:string)=>void; };
type CameraChange={start:Frame;end:Frame;since:number;anchor:Site};
function lerp(a:number,b:number,t:number){return a+(b-a)*t}
export default function MapView(props:Props) {
  const box=useRef<HTMLDivElement>(null), canvas=useRef<HTMLCanvasElement>(null), marks=useRef<HTMLDivElement>(null);
  const api=useRef<{refresh:()=>void;zoom:(by:number)=>void;fit:()=>void;startView:()=>void}|null>(null);
  const latest=useRef(props); latest.current=props;
  const [orbit,setOrbit]=useState(false),orbitRef=useRef(false),[error,setError]=useState(false);
  const previous=useRef<{scope:string;frame:Frame}|null>(null);
  const {config,area,focus,miniature,scope,selected}=props;
  const isNational=config.kind==='well' && !focus && !scope;
  const groups=isNational?[...new Set(area.map(s=>s.group))]:[];
  const items=focus?[focus]:isNational?groups.map(group=>{
    const members=area.filter(s=>s.group===group), mid=frameFor(members,1);
    return {...members[0],lat:mid.lat,lng:mid.lng,id:group,name:group,score:members.filter(s=>!props.band||s.band===props.band).length};
  }):area;
  useEffect(()=>{
    const el=box.current!, cv=canvas.current!, layer=marks.current!;
    const ctx=cv.getContext('2d'); if(!ctx)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let w=1,h=1,visible=false,raf=0,dead=false,g:Grid|null=null,land:Land=[],current:Frame|undefined,flight:CameraChange|undefined;
    let key='',landPending=false,lastDraw=0,clock=0,stamp=0;
    const frames=new Map<string,Frame>();
    const home=()=>{const p=latest.current;const f=frameFor(p.focus?[p.focus]:p.area,w/h,!!p.focus);
      f.tilt=p.miniature? .93 : p.tilted ? .89 : 0;
      if(p.miniature)f.span=.132;
      return f};
    function invalidate(){if(!dead&&!raf&&(visible||!latest.current.miniature)&&!document.hidden)raf=requestAnimationFrame(paint)}
    function measure(){const b=el.getBoundingClientRect();w=Math.max(b.width,1);h=Math.max(b.height,1);
      const d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);
      ctx!.setTransform(d,0,0,d,0,0);current=home();flight=undefined;invalidate()}
    function startView(){
      const p=latest.current, k=p.focus?.id||p.scope||(p.config.kind==='mine'?'overview':'national');
      if(!w||!p.area.length)return;
      const changed=k!==key;
      if(changed&&key&&current)frames.set(key,{...current});
      const end={...(frames.get(k)||home())};end.tilt=p.miniature? .93 : p.tilted ? .89 : 0;
      if(changed){
        g=null;setError(false);
        if(k!=='national')loadGround(k).then(grid=>{if(!dead&&key===k){g=grid;invalidate()}}).catch(()=>{if(!dead&&key===k)setError(true)});
        else if(!land.length&&!landPending){landPending=true;fetch('/atlas/states.json').then(r=>r.ok?r.json():Promise.reject()).then(l=>{if(!dead){land=l;invalidate()}}).catch(()=>{if(!dead)setError(true)}).finally(()=>{landPending=false})}
      }
      const anchor=p.focus||p.selected||previous.current&&p.sites.find(s=>s.id===previous.current?.scope)||p.area[0];
      if(current&&key&&!motion.matches&&!p.miniature&&anchor){
        flight={start:{...current},end,since:performance.now(),anchor};
      }else{current=end;flight=undefined}
      if(p.focus)previous.current={scope:p.focus.id,frame:end};key=k;invalidate();
    }
    function paint(now:number){
      raf=0;if((!visible&&latest.current.miniature)||document.hidden||dead)return;
      const p=latest.current;if(!current)current=home();
      if(flight){
        const {start:a,end:b,anchor}=flight;
        const u=Math.min(1,(now-flight.since)/1000), t=u*u*(3-2*u);
        const span=Math.exp(lerp(Math.log(a.span),Math.log(b.span),t));
        current={span,lat:anchor.lat-span*lerp((anchor.lat-a.lat)/a.span,(anchor.lat-b.lat)/b.span,t),
          lng:anchor.lng-span*lerp((anchor.lng-a.lng)/a.span,(anchor.lng-b.lng)/b.span,t),turn:lerp(a.turn,b.turn,t),tilt:lerp(a.tilt,b.tilt,t)};
        if(u===1){current=b;flight=undefined}
      }
      if(p.miniature&&!motion.matches){if(stamp)clock+=(Math.min(now-stamp,100));stamp=now;current.turn=clock/26500*Math.PI*2-.45}
      const phase=(1-Math.cos(clock/26500*2*Math.PI))/2;
      if(p.miniature&&!motion.matches&&now-lastDraw<45){invalidate();return}lastDraw=now;
      const project=drawMap(ctx!,w,h,current,g,land,p.config.kind==='mine',!!p.contours,1);
      for(const pin of layer.querySelectorAll<HTMLElement>('[data-lat]')){
        const [x,y]=project(Number(pin.dataset.lat),Number(pin.dataset.lng));
        pin.style.left=x+'px';pin.style.top=y+'px';
        pin.style.visibility=x<0||x>w||y<0||y>h?'hidden':'visible';
      }
      if(p.focus&&(p.miniature||p.evidence)&&current.tilt>.1){
        const [x,y]=project(p.focus.lat,p.focus.lng),a=p.miniature?(motion.matches ? .8 : Math.max(0,Math.min(1,(phase-.14)/.58))):1;
        if(p.config.kind==='well'&&a>.01){
          ctx!.save();ctx!.globalAlpha=a;
          const d=Math.min(h*.26,65)*a;ctx!.fillStyle='rgba(8,27,42,.88)';
          ctx!.beginPath();ctx!.moveTo(x-31,y+4);ctx!.lineTo(x+45,y-1);ctx!.lineTo(x+45,y+d);ctx!.lineTo(x-31,y+d+6);ctx!.closePath();ctx!.fill();
          ctx!.strokeStyle='#72c7c7';ctx!.lineWidth=1.5;ctx!.beginPath();ctx!.moveTo(x-30,y+d*.70+5);ctx!.lineTo(x+44,y+d*.70-1);ctx!.stroke();
          ctx!.strokeStyle='#efcd84';ctx!.setLineDash([3,3]);ctx!.beginPath();ctx!.moveTo(x,y);ctx!.lineTo(x,y+d);ctx!.stroke();ctx!.restore();
        }
        el.style.setProperty('--reveal', String(a));
      }
      if(visible&&(flight||(p.miniature&&!motion.matches)))invalidate();
    }
    function manual(){if(!current)current=home();flight=undefined;return current}
    function zoom(by:number){const f=manual();f.span=Math.max(.018,Math.min(120,f.span*by));invalidate()}
    const drag=new Map<number,{x:number;y:number}>();
    function down(e:PointerEvent){if(latest.current.miniature||(e.target as HTMLElement).closest('button'))return;
      el.setPointerCapture(e.pointerId); drag.set(e.pointerId,{x:e.clientX,y:e.clientY})}
    function move(e:PointerEvent){const last=drag.get(e.pointerId);if(!last)return;
      const f=manual(),dx=e.clientX-last.x,dy=e.clientY-last.y;
      if(drag.size===2){const other=[...drag.entries()].find(([id])=>id!==e.pointerId)![1];const old=Math.hypot(last.x-other.x,last.y-other.y),dist=Math.hypot(e.clientX-other.x,e.clientY-other.y);if(old&&dist)zoom(old/dist)}
      else if(orbitRef.current&&latest.current.tilted){f.turn+=dx*.009;f.tilt=Math.max(.25,Math.min(1.25,f.tilt+dy*.004))}
      else {const k=f.span/w, c=Math.cos(f.turn),s=Math.sin(f.turn), yy=dy/Math.cos(f.tilt);
        f.lng-=(dx*c+yy*s)*k/Math.cos(f.lat*rad); f.lat=Math.max(-75,Math.min(75,f.lat+(-dx*s+yy*c)*k))}
      drag.set(e.pointerId,{x:e.clientX,y:e.clientY});invalidate()}
    function up(e:PointerEvent){drag.delete(e.pointerId)}
    function visibility(){stamp=0;invalidate()}
    api.current={refresh:invalidate,startView,zoom,fit:()=>{current=home();flight=undefined;invalidate()}};
    const resize=new ResizeObserver(measure);resize.observe(el);measure();startView();
    const seen=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;stamp=0;invalidate()});seen.observe(el);
    motion.addEventListener('change',visibility);document.addEventListener('visibilitychange',visibility);
    el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    return ()=>{dead=true;cancelAnimationFrame(raf);resize.disconnect();seen.disconnect();motion.removeEventListener('change',visibility);document.removeEventListener('visibilitychange',visibility);api.current=null;
      el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up)}
  },[]);
  useEffect(()=>{api.current?.startView()},[focus?.id,scope,props.tilted]);
  useEffect(()=>{api.current?.refresh()},[props.band,props.labels,props.contours,props.evidence,selected?.id,area]);
  return <div ref={box} className={miniature?css.miniScene:css.scene} aria-label={miniature?undefined:config.name+' interactive map'}>
    <canvas ref={canvas} aria-hidden="true"/>
    <div ref={marks} className={css.markers}>{items.map(s=>{
      const matches=!props.band||(isNational?area.some(r=>r.group===s.group&&r.band===props.band):s.band===props.band);
      if(!matches&&!focus)return null;
      const color=isNational?config.accent:config.bands.find(b=>b.name===s.band)?.color||config.accent;
      const label=isNational?s.group+(s.group.endsWith('Basin')?'':' basin'):s.name;
      const style={'--pin':color} as CSSProperties;
      return miniature?<span key={s.id} data-lat={s.lat} data-lng={s.lng} className={css.miniPin} style={style}><i/>{s.name}</span>:
        <button type="button" key={s.id} data-lat={s.lat} data-lng={s.lng} style={style}
          className={css.pin} data-group={isNational||undefined} data-selected={selected?.id===s.id||!!focus} data-dim={!matches}
          aria-label={label+(isNational?' overview':', '+s.band+', score '+s.score)} onClick={()=>isNational?props.onGroup?.(s.group):props.onPick?.(s.id)}>
          <i>{isNational?s.score:''}</i>{(props.labels||isNational||selected?.id===s.id||focus)&&<span>{label}</span>}</button>
    })}</div>
    {!miniature&&<div className={css.tools}>
      <button type="button" aria-label="Rotate or tilt by dragging" aria-pressed={orbit&&!!props.tilted} disabled={!props.tilted} title="Rotate or tilt by dragging" onClick={()=>{orbitRef.current=!orbit;setOrbit(!orbit)}}>✥</button>
      <button type="button" aria-label="Zoom in" onClick={()=>api.current?.zoom(.72)}>+</button><button type="button" aria-label="Zoom out" onClick={()=>api.current?.zoom(1/.72)}>−</button>
      <button type="button" aria-label="Fit map and reset north" title="Fit map · north up" onClick={()=>api.current?.fit()}>⌖</button></div>}
    {(miniature||focus&&props.evidence)&&<div className={css.annotation} aria-hidden="true">{miniature?config.preview:config.kind==='well'?'Wellbore schematic · illustrative':focus?.evidence[0]?.name}</div>}
    {error&&!miniature&&<span className={css.warning}>Terrain layer unavailable</span>}
  </div>;
}
