import { type Frame, type Grid, type Land, rad } from './model';
export type Pixel = [number, number];
type Surface = { low: number; high: number; shades: string[] };
const prepared = new WeakMap<Grid, Map<boolean,Surface>>();
function surface(g: Grid, gold: boolean) {
  let palettes=prepared.get(g);
  if(!palettes){palettes=new Map();prepared.set(g,palettes)}
  const old=palettes.get(gold); if(old)return old;
  const low=Math.min(...g.values), high=Math.max(...g.values), n=g.size, shades:string[]=[];
  for(let i=0;i<g.values.length;i++){
    // Central differences soften cell edges while retaining the original elevation mesh.
    const v=g.values[i],x=i%n,y=Math.floor(i/n);
    const west=g.values[y*n+Math.max(0,x-1)],east=g.values[y*n+Math.min(n-1,x+1)];
    const north=g.values[Math.max(0,y-1)*n+x],south=g.values[Math.min(n-1,y+1)*n+x];
    const slope=((west-east)*.75+(north-south)*.55)*n/Math.max(14,high-low);
    const alt=(v-low)/Math.max(1,high-low);
    const t=.28+.38*alt+.25*Math.tanh(slope*.33);
    const lo=gold?[37,35,28]:[17,36,47], hi=gold?[210,181,114]:[121,193,179];
    shades.push('rgb('+lo.map((a,k)=>Math.round(a+(hi[k]-a)*t)).join(',')+')');
  }
  const value={low,high,shades};palettes.set(gold,value);return value;
}
export function drawMap(ctx: CanvasRenderingContext2D,w:number,h:number,f:Frame,g:Grid|null,land:Land,gold:boolean,contours:boolean,relief:number) {
  const scale=w/f.span, cos=Math.cos(f.lat*rad), sn=Math.sin(f.turn), cs=Math.cos(f.turn);
  const tilt=Math.cos(f.tilt), lift=Math.sin(f.tilt), z=g?surface(g,gold):null;
  const zScale=g&&z?scale*(g.n-g.s)*.16/Math.max(1,z.high-z.low)*relief:0;
  function project(lat:number,lng:number,elevation?:number):Pixel {
    const x=(lng-f.lng)*cos, y=f.lat-lat;
    return [w*.5+(cs*x-sn*y)*scale,h*.52+(sn*x+cs*y)*scale*tilt-((elevation??z?.low??0)-(z?.low??0))*zScale*lift];
  }
  function heightAt(lat:number,lng:number) {
    if(!g||lng<g.w||lng>g.e||lat<g.s||lat>g.n)return undefined;
    const c=(lng-g.w)/(g.e-g.w)*(g.size-1),r=(g.n-lat)/(g.n-g.s)*(g.size-1);
    const x=Math.min(g.size-2,Math.floor(c)),y=Math.min(g.size-2,Math.floor(r)),i=y*g.size+x, dx=c-x,dy=r-y;
    return (g.values[i]*(1-dx)+g.values[i+1]*dx)*(1-dy)+(g.values[i+g.size]*(1-dx)+g.values[i+g.size+1]*dx)*dy;
  }
  ctx.fillStyle=gold?'#111514':'#09141e';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle=gold?'#242b27':'#142b35';ctx.lineWidth=.6;
  for(let x=0;x<w;x+=42){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
  for(let y=0;y<h;y+=42){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  const path=(p:Pixel[])=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()};
  if(f.span>2) for(const ring of land){
    const pts=ring.map(p=>project(p[1],p[0]));path(pts);
    ctx.fillStyle='#192e35';ctx.fill();ctx.strokeStyle='#4b676b';ctx.lineWidth=.7;ctx.stroke();
  }
  if(g&&z){
    const n=g.size, pts:Pixel[]=[];
    for(let i=0;i<n*n;i++)pts.push(project(g.n-Math.floor(i/n)/(n-1)*(g.n-g.s),g.w+(i%n)/(n-1)*(g.e-g.w),g.values[i]));
    // Paint from the far corner toward the camera at every bearing.
    ctx.lineWidth=.65;ctx.lineJoin='round';
    for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){
      const row=cs>=0?y:n-2-y,col=sn>=0?x:n-2-x,i=row*n+col;
      const a=pts[i],b=pts[i+1],c=pts[i+n+1],d=pts[i+n];
      path([a,b,c,d]);ctx.fillStyle=z.shades[i];ctx.fill();ctx.strokeStyle=z.shades[i];ctx.stroke();
      if(contours){
        const step=Math.max(2,Math.round((z.high-z.low)/16));
        const es=[g.values[i],g.values[i+1],g.values[i+n+1],g.values[i+n]],corners=[a,b,c,d];
        const max=Math.max(...es);
        ctx.strokeStyle=gold?'rgba(246,219,159,.38)':'rgba(181,231,214,.36)';ctx.lineWidth=.55;
        for(let level=Math.ceil(Math.min(...es)/step)*step;level<=max;level+=step){
          const hits:Pixel[]=[];
          for(let j=0;j<4;j++){const k=(j+1)%4;if((es[j]<level)===(es[k]<level))continue;
            const t=(level-es[j])/(es[k]-es[j]);hits.push([corners[j][0]+(corners[k][0]-corners[j][0])*t,corners[j][1]+(corners[k][1]-corners[j][1])*t]);}
          if(hits.length>=2){ctx.beginPath();ctx.moveTo(...hits[0]);ctx.lineTo(...hits[1]);ctx.stroke()}
        }
      }
    }
  }
  return (lat:number,lng:number)=>project(lat,lng,heightAt(lat,lng));
}
