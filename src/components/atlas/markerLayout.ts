import type { Pixel } from './draw';

type Dot={x:number;y:number;radius:number};
type Rectangle={x:number;y:number;w:number;h:number};
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
// Keep overlapping records individually tappable. A leader preserves each true map position.
export function layOutPins(layer:HTMLElement,ctx:CanvasRenderingContext2D,project:(lat:number,lng:number)=>Pixel,
  width:number,height:number,block:Rectangle[],show:(id:string,lat:number,lng:number)=>boolean) {
  const placed:Dot[]=[];
  for(const pin of layer.querySelectorAll<HTMLElement>('[data-lat]')){
    const lat=Number(pin.dataset.lat),lng=Number(pin.dataset.lng),[x,y]=project(lat,lng);
    if(x<0||x>width||y<0||y>height||!show(pin.dataset.recordId||'',lat,lng)){
      pin.style.visibility='hidden';continue;
    }
    const mini=pin.tagName!=='BUTTON', radius=mini?5:pin.offsetWidth/2;
    let px=x, py=y;
    if(!mini) {
      const touch=radius+2;
      const available=(a:number,b:number)=>placed.every(d=>Math.hypot(a-d.x,b-d.y)>=touch+d.radius)
        &&block.every(r=>a+radius<r.x||a-radius>r.x+r.w||b+radius<r.y||b-radius>r.y+r.h);
      const inside=(a:number,b:number)=>[clamp(a,touch,width-touch),clamp(b,touch,height-touch)];
      [px,py]=inside(x,y);
      if(!available(px,py)){
        search:for(let ring=1;ring<=10;ring++)for(let i=0;i<ring*12;i++){
          const bearing=i/(ring*12)*2*Math.PI-Math.PI/2;
          const [a,b]=inside(x+Math.cos(bearing)*ring*touch,y+Math.sin(bearing)*ring*touch);
          if(available(a,b)){px=a;py=b;break search}
        }
      }
      placed.push({x:px,y:py,radius:touch});
      if(Math.hypot(px-x,py-y)>4){
        ctx.save();ctx.strokeStyle='rgba(232,239,221,.8)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(px,py);ctx.stroke();
        ctx.fillStyle='#e8efdd';ctx.beginPath();ctx.arc(x,y,1.8,0,Math.PI*2);ctx.fill();ctx.restore();
      }
    }
    pin.style.left=px+'px';pin.style.top=py+'px';pin.style.visibility='visible';
  }
}
