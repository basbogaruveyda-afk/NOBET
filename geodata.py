"""Build provincial vector paths and sample Mapzen elevation data."""
import json, math, urllib.request, io, concurrent.futures, time
from PIL import Image,ImageDraw,ImageFilter
features=json.load(open('tr.geojson',encoding='utf8'))['features']
out=[]
for f in sorted(features,key=lambda f:f['properties']['shapeISO']):
 g=f['geometry']
 polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
 rings=[r for poly in polys for r in poly]
 def xy(p): return ((p[0]-25.4)*86,(42.6-p[1])*111)
 mask=Image.new('L',(1780,820))
 draw=ImageDraw.Draw(mask)
 path=''
 for poly in polys:
  for i,r in enumerate(poly):
   pts=[xy(p) for p in r]
   draw.polygon(pts,fill=0 if i else 255)
   path+='M'+' '.join('%.1f,%.1f'%p for p in pts)+'Z'
 box=mask.getbbox()
 crop=mask.crop(box)
 for size in [32,22,14,9,5,2]:
  smooth=crop.filter(ImageFilter.BoxBlur(size))
  if smooth.getextrema()[1]==255:
   options=[(x,y) for x in range(crop.width) for y in range(crop.height) if smooth.getpixel((x,y))==255 and all(crop.getpixel((x+i,y+j)) for i in range(-9,10) for j in range(-5,6) if 0<=x+i<crop.width and 0<=y+j<crop.height) and 9<=x<crop.width-9 and 5<=y<crop.height-5]
   if options:break
 x,y=min(options,key=lambda p:(p[0]-crop.width/2)**2+(p[1]-crop.height/2)**2)
 x+=box[0];y+=box[1]
 out.append(dict(name=f['properties']['shapeName'],code=f['properties']['shapeISO'][3:],lat=round(42.6-y/111,5),lon=round(25.4+x/86,5),path=path,x=x,y=y))
assert len(out)==81
tiles={}
def pixel(p,x,y):
 lat=p['lat']-y/111.2
 lon=p['lon']+x/(111.32*math.cos(math.radians(p['lat'])))
 a=int((lon+180)/360*262144)
 b=int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*262144)
 return (a//256,b//256),(a%256,b%256)
def load(k):
 for i in range(3):
  try:
   url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/%s/%s.png'%k
   with urllib.request.urlopen(url,timeout=15) as res:
    tiles[k]=Image.open(io.BytesIO(res.read())).convert('RGB')
   return
  except Exception as e:
   if i==2:print(k,e,flush=True)
   time.sleep(1)
for p in out:
 p['height']=[]
keys=set(pixel(p,x/4,y/4)[0] for p in out for y in range(-18,19) for x in range(-32,33))
print(len(keys),'tiles',flush=True)
with concurrent.futures.ThreadPoolExecutor(6) as pool:list(pool.map(load,keys))
for p in out:
 for y in range(-18,19):
  for x in range(-32,33):
   k,pt=pixel(p,x/4,y/4)
   if k not in tiles:
    p['height'].append(None);continue
   a,b,c=tiles[k].getpixel(pt)
   p['height'].append(a*256+b-32768)
print(len(tiles),'loaded')
json.dump(out,open('regions.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
