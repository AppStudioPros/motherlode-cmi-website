import { type Frame, type Grid, type Land, rad, sampleGround } from './model';
export { sampleGround } from './model';
export type Pixel = [number, number];
export type GroundPoint = {lat:number;lng:number;elevation:number};
export type Projector = ((lat:number,lng:number)=>Pixel) & {pick:(x:number,y:number)=>GroundPoint|null};
type Surface={low:number; high:number; light:Float32Array; interval:number; exaggeration:number};
type Raster={canvas:HTMLCanvasElement;context:CanvasRenderingContext2D;image:ImageData;pixels:Uint32Array};
type Placement={xlat:number;xlng:number;ylat:number;ylng:number;lift:number;cx:number;cy:number};
const surfaces=new WeakMap<Grid,Surface>();
const rasters=new WeakMap<CanvasRenderingContext2D,Raster>();
const palettes=new Map<boolean | "field",Uint32Array>();
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
function niceInterval(value:number){
  const base=10**Math.floor(Math.log10(Math.max(.00001,value))),unit=value/base;
  return (unit<1.5?1:unit<3.5?2:unit<7.5?5:10)*base;
}
function prepare(g:Grid):Surface{
  const cached=surfaces.get(g);if(cached)return cached;
  let low=Infinity,high=-Infinity;for(const h of g.values){low=Math.min(low,h);high=Math.max(high,h)}
  const n=g.size,dy=(g.n-g.s)*111320/(n-1),dx=(g.e-g.w)*111320*Math.cos((g.n+g.s)/2*rad)/(n-1);
  const range=Math.max(1,high-low),width=dy*(n-1);
  const exaggeration=clamp(width*.14/range,1,7);
  const light=new Float32Array(n*n);
  const at=(x:number,y:number)=>g.values[clamp(y,0,n-1)*n+clamp(x,0,n-1)];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    // Northwest illumination at two spatial scales preserves broad ridges and small drainages.
    const sx=(.72*(at(x+1,y)-at(x-1,y))/2+.28*(at(x+4,y)-at(x-4,y))/8)*exaggeration/dx;
    const sy=(.72*(at(x,y+1)-at(x,y-1))/2+.28*(at(x,y+4)-at(x,y-4))/8)*exaggeration/dy;
    const sun=(.65*sx+.45*sy+.62)/Math.hypot(1,sx,sy);
    const hollow=Math.max(0,(at(x-5,y-4)-at(x,y))*exaggeration/Math.hypot(5*dx,4*dy)-.35);
    light[y*n+x]=clamp(.19+.76*sun-.09*Math.min(1,hollow),0,1)*63;
  }
  const result={low,high,light,interval:Math.max(1,niceInterval(range/11)),exaggeration};
  surfaces.set(g,result);return result;
}
// Sample continuous material tones for altitude, illumination, and antialiased contour coverage.
function palette(gold:boolean | 'field'){
  const existing=palettes.get(gold);if(existing)return existing;
  const ramp=gold==='field'?[[19,34,41],[81,96,98],[221,190,135]]:gold?[[42,54,46],[133,127,83],[214,192,132]]:[[33,68,72],[94,139,125],[183,196,157]];
  const ink=gold==='field'?[255,206,132]:gold?[243,218,156]:[202,227,209];
  const colors=new Uint32Array(32*64*5);
  for(let a=0;a<32;a++)for(let l=0;l<64;l++)for(let c=0;c<5;c++){
    const level=a/31*2,lower=level<1?0:1,wt=level-lower,lum=gold==='field'?clamp((l/63-.56)*1.75+.55,0,1):l/63;
    const channels=ink.map((v,k)=>{
      const ground=ramp[lower][k]*(1-wt)+ramp[lower+1][k]*wt;
      const lit=ground*(.56+.61*lum)+(lum-.55)*63;
      const amount=c*(gold==='field'?.132:.09);
      return clamp(Math.round(lit*(1-amount)+v*amount),0,255);
    });
    colors[c*2048+a*64+l]=0xff000000|(channels[2]<<16)|(channels[1]<<8)|channels[0];
  }
  palettes.set(gold,colors);return colors;
}
function buffer(ctx:CanvasRenderingContext2D,w:number,h:number):Raster{
  const old=rasters.get(ctx);if(old&&old.canvas.width===w&&old.canvas.height===h){old.pixels.fill(0);return old}
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const context=canvas.getContext('2d')!,image=context.createImageData(w,h);
  const surface={canvas,context,image,pixels:new Uint32Array(image.data.buffer)};
  rasters.set(ctx,surface);return surface;
}
function drawGround(ctx:CanvasRenderingContext2D,w:number,h:number,f:Frame,g:Grid,s:Surface,
  proj:(lat:number,lng:number,elevation?:number)=>Pixel,place:Placement,gold:boolean,contours:boolean,field:boolean){
  const dpi=Math.min(ctx.canvas.width/w,ctx.canvas.height/h,2,Math.sqrt(1000000/(w*h)));
  const raster=buffer(ctx,Math.max(1,Math.round(w*dpi)),Math.max(1,Math.round(h*dpi)));
  const rw=raster.canvas.width,rh=raster.canvas.height,rx=rw/w,ry=rh/h;
  const material=palette(field?'field':gold);
  const pixelsAcross=(g.n-g.s)*w/f.span;
  // At card size, adjacent source vertices often land on the same display pixel.
  let stride=1;
  while((g.size-1)%(stride*2)===0&&(g.size-1)/stride>Math.max(32,pixelsAcross*dpi/2.5))stride*=2;
  const last=g.size-1,n=last/stride+1,count=n*n;
  const xs=new Float32Array(count),ys=new Float32Array(count),zs=new Float32Array(count),ls=new Float32Array(count);
  const center=proj(g.n,g.w,s.low),dlng=(g.e-g.w)/(n-1),dlat=-(g.n-g.s)/(n-1);
  const dx=place.xlng*dlng,dy=place.ylng*dlng,rowX=place.xlat*dlat,rowY=place.ylat*dlat;
  for(let row=0;row<n;row++){
    const x0=center[0]+row*rowX,y0=center[1]+row*rowY,sourceRow=row*stride*g.size;
    for(let col=0;col<n;col++){
      const index=row*n+col,source=sourceRow+col*stride,z=g.values[source];
      xs[index]=(x0+col*dx)*rx;ys[index]=(y0+col*dy-(z-s.low)*place.lift)*ry;
      zs[index]=z;ls[index]=s.light[source];
    }
  }

  if(f.tilt>.06){
    const edges=[
      Array.from({length:n},(_,k)=>k),Array.from({length:n},(_,k)=>k*n+n-1),
      Array.from({length:n},(_,k)=>n*n-1-k),Array.from({length:n},(_,k)=>(n-1-k)*n)
    ];
    // A slim, unlabelled cut edge anchors the surveyed patch at an even datum.
    const base=(i:number)=>ys[i]/ry+(zs[i]-s.low)*place.lift+clamp(pixelsAcross*.015,2,10)*Math.sin(f.tilt);
    ctx.fillStyle=gold?'#504937':'#23464b';ctx.strokeStyle=gold?'#a4936266':'#81aca277';ctx.lineWidth=.65;
    for(const edge of edges){
      ctx.beginPath();ctx.moveTo(xs[edge[0]]/rx,base(edge[0]));
      for(const i of edge)ctx.lineTo(xs[i]/rx,ys[i]/ry);
      const end=edge[edge.length-1];ctx.lineTo(xs[end]/rx,base(end));ctx.closePath();ctx.fill();ctx.stroke();
    }
  }
  const altScale=31/Math.max(1,s.high-s.low),interval=field?s.interval/4:s.interval;
  const {pixels}=raster;
  function triangle(a:number,b:number,c:number){
    const ax=xs[a],ay=ys[a],bx=xs[b],by=ys[b],cx=xs[c],cy=ys[c];
    const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,det=ux*vy-vx*uy;
    if(Math.abs(det)<.00001)return;
    const minY=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),maxY=Math.min(rh-1,Math.floor(Math.max(ay,by,cy)-.5));
    if(minY>maxY||Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>rw)return;
    const za=zs[a],la=ls[a],zb=zs[b]-za,zc=zs[c]-za,lb=ls[b]-la,lc=ls[c]-la;
    const zdx=(zb*vy-zc*uy)/det,zdy=(zc*ux-zb*vx)/det;
    const ldx=(lb*vy-lc*uy)/det,ldy=(lc*ux-lb*vx)/det;
    // Signed distances to the actual metre contour, in display pixels.
    const lineWidth=Math.min(interval*.23,Math.max(.000001,Math.hypot(zdx,zdy)*dpi*.95));
    for(let y=minY;y<=maxY;y++){
      const py=y+.5;
      let left=Infinity,right=-Infinity;
      if((ay<=py&&by>py)||(by<=py&&ay>py)){const ix=ax+(py-ay)*ux/uy;left=right=ix}
      if((by<=py&&cy>py)||(cy<=py&&by>py)){const ix=bx+(py-by)*(cx-bx)/(cy-by);left=Math.min(left,ix);right=Math.max(right,ix)}
      if((cy<=py&&ay>py)||(ay<=py&&cy>py)){const ix=ax+(py-ay)*vx/vy;left=Math.min(left,ix);right=Math.max(right,ix)}
      const x0=Math.max(0,Math.ceil(left-.5)),x1=Math.min(rw-1,Math.floor(right-.5));
      if(x0>x1)continue;
      let z=za+zdx*(x0+.5-ax)+zdy*(py-ay),light=la+ldx*(x0+.5-ax)+ldy*(py-ay);
      let offset=y*rw+x0;
      for(let x=x0;x<=x1;x++,offset++,z+=zdx,light+=ldx){
        let coverage=0;
        if(contours&&lineWidth>.000001){
          const level=Math.round(z/interval),distance=Math.abs(z-level*interval);
          if(distance<lineWidth)coverage=Math.round((1-distance/lineWidth)*(level%5===0?4:2));
        }
        const height=clamp(Math.round((z-s.low)*altScale),0,31),shade=clamp(Math.round(light),0,63);
        pixels[offset]=material[coverage*2048+height*64+shade];
      }
    }
  }
  const forwardRows=Math.cos(f.turn)>=0,forwardCols=Math.sin(f.turn)>=0;
  for(let r=0;r<n-1;r++)for(let c=0;c<n-1;c++){
    const row=forwardRows?r:n-2-r,col=forwardCols?c:n-2-c,i=row*n+col;
    triangle(i,i+1,i+n);triangle(i+1,i+n+1,i+n);
  }
  raster.context.putImageData(raster.image,0,0);
  ctx.drawImage(raster.canvas,0,0,w,h);
}

export function drawMap(ctx: CanvasRenderingContext2D,w:number,h:number,f:Frame,g:Grid|null,land:Land,gold:boolean,contours:boolean,relief:number,field=false):Projector {
  const scale=w/f.span,cos=Math.cos(f.lat*rad),sn=Math.sin(f.turn),cs=Math.cos(f.turn);
  const tilt=Math.cos(f.tilt),rise=Math.sin(f.tilt),surface=g?prepare(g):null;
  const lift=surface?scale/111320*surface.exaggeration*relief*rise:0;
  const low=surface?.low??0,px=w*.5,py=field&&g?h*.57+((sampleGround(g,f.lat,f.lng)??low)-low)*lift:h*.52;
  const place={xlng:cs*cos*scale,xlat:sn*scale,ylng:sn*cos*scale*tilt,ylat:-cs*scale*tilt,lift,cx:px,cy:py};
  function project(lat:number,lng:number,elevation=low):Pixel {
    return [px+(lng-f.lng)*place.xlng+(lat-f.lat)*place.xlat,py+(lng-f.lng)*place.ylng+(lat-f.lat)*place.ylat-(elevation-low)*lift];
  }
  function invert(x:number,y:number,alt:number){
    const u=(x-px)/scale,v=(y-py+(alt-low)*lift)/(tilt*scale);
    return {lat:f.lat+u*sn-v*cs,lng:f.lng+(u*cs+v*sn)/cos};
  }
  ctx.fillStyle=gold?'#111916':'#0b171c';ctx.fillRect(0,0,w,h);
  ctx.lineWidth=.65;ctx.strokeStyle=gold?'#344137':'#26383e';ctx.beginPath();
  const spacing=niceInterval(f.span/7),radius=f.span*(2+h/w)/Math.max(.1,tilt);
  const lonStep=spacing/cos;
  for(let lng=Math.floor((f.lng-radius/cos)/lonStep)*lonStep;lng<=f.lng+radius/cos;lng+=lonStep){
    ctx.moveTo(...project(f.lat-radius,lng));ctx.lineTo(...project(f.lat+radius,lng));
  }
  for(let lat=Math.floor((f.lat-radius)/spacing)*spacing;lat<=f.lat+radius;lat+=spacing){
    ctx.moveTo(...project(lat,f.lng-radius/cos));ctx.lineTo(...project(lat,f.lng+radius/cos));
  }
  ctx.stroke();
  if(f.span>2)for(const ring of land){
    ctx.beginPath();ring.forEach(([lng,lat],i)=>{const [x,y]=project(lat,lng);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});
    ctx.closePath();ctx.fillStyle='#192e35';ctx.fill();ctx.strokeStyle='#4b676b';ctx.lineWidth=.7;ctx.stroke();
  }
  if(g&&surface)drawGround(ctx,w,h,f,g,surface,project,place,gold,contours,field);
  const projector=((lat:number,lng:number)=>project(lat,lng,g?sampleGround(g,lat,lng)??low:low)) as Projector;
  projector.pick=(x,y)=>{
    if(!g||!surface||x<0||y<0||x>w||y>h)return null;
    // Descend from the camera along the viewing ray, so the first crossing is the visible hillside.
    const top=surface.high+1,bottom=low-1,start=invert(x,y,top),end=invert(x,y,bottom);
    const cells=Math.max(Math.abs(start.lng-end.lng)/(g.e-g.w),Math.abs(start.lat-end.lat)/(g.n-g.s))*(g.size-1);
    const steps=Math.max(8,Math.min(g.size*4,Math.ceil(cells*3))),stride=(top-bottom)/steps;
    let above=top;
    for(let i=0;i<=steps;i++){
      const altitude=top-i*stride,p=invert(x,y,altitude),elevation=sampleGround(g,p.lat,p.lng);
      if(elevation!==null&&altitude<=elevation){
        let lo=altitude,hi=above;
        for(let j=0;j<16;j++){
          const mid=(lo+hi)/2,hit=invert(x,y,mid),ground=sampleGround(g,hit.lat,hit.lng);
          if(ground!==null&&mid<=ground)lo=mid;else hi=mid;
        }
        const hit=invert(x,y,lo),height=sampleGround(g,hit.lat,hit.lng);
        // A ray entering the vertical cut edge below the surface is outside the selectable top.
        if(height===null||Math.abs(height-lo)>.1)return null;
        return {...hit,elevation:height};
      }
      above=altitude;
    }
    return null;
  };
  return projector;
}
