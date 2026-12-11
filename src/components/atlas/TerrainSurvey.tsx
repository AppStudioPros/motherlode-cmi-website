'use client';
import { sampleGround, type Grid } from './model';
import css from './inspector.module.css';

export type GroundPoint = {lat:number; lng:number; elevation:number};
export type Section = {points:GroundPoint[]; distance:number};
const number = new Intl.NumberFormat('en-US', {maximumFractionDigits:0});
export const altitude = (p:GroundPoint) => number.format(p.elevation)+' m';
export const position = (p:GroundPoint) => Math.abs(p.lat).toFixed(4)+'° '+(p.lat<0?'S':'N')+' · '+Math.abs(p.lng).toFixed(4)+'° '+(p.lng<0?'W':'E');

function distanceMetres(a:GroundPoint,b:GroundPoint) {
  const rad=Math.PI/180;
  const h=Math.sin((b.lat-a.lat)*rad/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lng-a.lng)*rad/2)**2;
  return 12742000*Math.asin(Math.min(1,Math.sqrt(h)));
}
export function buildSection(a:GroundPoint,b:GroundPoint,grid:Grid):Section|null {
  const points:GroundPoint[]=[];
  for(let i=0;i<=80;i++){
    const t=i/80,lat=a.lat+(b.lat-a.lat)*t,lng=a.lng+(b.lng-a.lng)*t;
    const elevation=sampleGround(grid,lat,lng);
    if(elevation===null)return null;
    points.push({lat,lng,elevation});
  }
  return {points,distance:distanceMetres(a,b)};
}
function length(m:number) {return m<1000?number.format(m)+' m':(m/1000).toFixed(2)+' km'}
type Props={point:GroundPoint|null; measuring:boolean; section:Section|null; cursor:number; onCursor:(i:number)=>void; onClear:()=>void};
export default function TerrainSurvey({point,measuring,section,cursor,onCursor,onClear}:Props){
  if(!point&&!measuring)return null;
  if(!section)return <div className={css.readout} aria-live="polite">
    <div><small>{measuring?'Terrain section A–B':'Surface elevation'}</small>
    {point?<><strong>{altitude(point)}</strong> <span>{position(point)}</span>{measuring&&<p>Point A set. Choose point B on the terrain.</p>}</>:
      <p>Choose the first point on the terrain.</p>}</div>
    <button type="button" onClick={onClear}>{measuring?'Cancel':'Clear'}</button>
  </div>;
  const H=64,W=600, values=section.points.map(p=>p.elevation);
  const low=Math.min(...values),high=Math.max(...values),range=Math.max(high-low,1),stop=values.length-1;
  const y=(v:number)=>H-6-((v-low)/range)*(H-12),x=(i:number)=>2+i/stop*(W-4);
  const line=values.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ');
  return <section className={css.profile} aria-label="Terrain profile">
    <div className={css.profileTitle}><div><small>Terrain section A–B</small><strong>{length(section.distance)}</strong></div>
      <span>{number.format(low)}–{number.format(high)} m elevation</span><button type="button" onClick={onClear}>Clear section</button></div>
    <svg viewBox={'0 0 '+W+' '+H} preserveAspectRatio="none" aria-hidden="true" onPointerDown={e=>{const r=e.currentTarget.getBoundingClientRect();onCursor(Math.min(stop,Math.max(0,Math.round((e.clientX-r.left)/r.width*stop))))}}>
      <polygon points={'2,'+H+' '+line+' '+(W-2)+','+H} fill="currentColor" opacity=".14"/>
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.8" vectorEffect="non-scaling-stroke"/>
      <line x1={x(cursor)} x2={x(cursor)} y1={0} y2={H} stroke="currentColor" strokeDasharray="3 3"/>
    </svg>
    <input type="range" min="0" max={stop} value={cursor} aria-label="Position along terrain profile" onChange={e=>onCursor(+e.target.value)}/>
    <div className={css.profileFoot}><span>A · 0 m</span><output>{length(section.distance*cursor/stop)} from A · {altitude(section.points[cursor])}</output><span>B · {length(section.distance)}</span></div>
  </section>;
}
