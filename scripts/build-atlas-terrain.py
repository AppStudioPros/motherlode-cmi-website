"""Generate WGS84 elevation grids from public Mapzen Terrarium tiles on AWS."""
from pathlib import Path
import math, json, urllib.request, concurrent.futures, io, re, time
from PIL import Image
import tempfile
root=Path(__file__).resolve().parents[1]
cache=Path(tempfile.gettempdir())/'motherlode-terrarium';cache.mkdir(exist_ok=True)
def write(path,value):
 path.parent.mkdir(parents=True,exist_ok=True)
 path.write_text(json.dumps(value,separators=(',',':'))+'\n')
def xy(lat,lon,z):
 a=math.radians(lat)
 return ((lon+180)/360*2**z, (1-math.asinh(math.tan(a))/math.pi)/2*2**z)
def tile(key):
 z,x,y=key;p=cache/f'{z}-{x}-{y}.png'
 if not p.exists():
  for i in range(4):
   try:
    with urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30) as r: p.write_bytes(r.read())
    break
   except OSError:
    if i==3: raise
    time.sleep(1+i)
 return Image.open(p).convert('RGB')
def terrain(name,points,margin):
 west=min(p[1] for p in points);east=max(p[1] for p in points);south=min(p[0] for p in points);north=max(p[0] for p in points)
 mid=(north+south)/2;cos=math.cos(math.radians(mid))
 span=max((east-west)*cos,north-south,margin)*1.32
 cx=(west+east)/2; cy=(north+south)/2
 west=cx-span/2/cos;east=cx+span/2/cos;south=cy-span/2;north=cy+span/2
 size=55
 z=max(1,min(13,math.ceil(math.log2((size*360)/(256*(east-west))))))
 targets=[]
 for r in range(size):
  for c in range(size):
   x,y=xy(north-(north-south)*r/(size-1),west+(east-west)*c/(size-1),z)
   targets.append(((z,int(x),int(y)),(int(x*256)%256,int(y*256)%256)))
 ks=set(k for k,_ in targets)
 with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: imgs=dict(zip(ks,pool.map(tile,ks)))
 values=[]
 for k,p in targets:
  r,g,b=imgs[k].getpixel(p);values.append(round(r*256+g+b/256-32768))
 write(root/'public/atlas'/f'{name}.json',dict(w=west,e=east,s=south,n=north,size=size,values=values))
records=json.loads((root/'src/app/demo/_data/mines-seed.json').read_text())
for rec in records:
 terrain(rec['id'],[(rec['lat'],rec['lng'])],.058)
terrain('overview',[(r['lat'],r['lng']) for r in records],.20)
