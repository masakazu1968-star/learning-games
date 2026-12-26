import fs from 'fs';
import {feature} from 'topojson-client';
const COUNTRIES = new Function(fs.readFileSync('src/data.js','utf8')+';return COUNTRIES;')();
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-110m.json','utf8'));
const fc = feature(topo, topo.objects.countries);
const S=1000/360, LAT0=84, LATMIN=-58;
const px=(lon)=>(lon+180)*S, py=(lat)=>(LAT0-lat)*S;
const byAtlas={}; for(const [id,v] of Object.entries(COUNTRIES)) if(v[1]) byAtlas[v[1]]=id;
const paths={}, bbox={}, other=[]; const seen=new Set();
const r1=n=>Math.round(n*10)/10;
function polyArea(ring){let a=0;for(let i=0;i<ring.length;i++){const [x1,y1]=ring[i],[x2,y2]=ring[(i+1)%ring.length];a+=x1*y2-x2*y1;}return Math.abs(a/2);}
for(const f of fc.features){
  const name=f.properties.name; if(name==='Antarctica') continue;
  const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  let d='';const infos=[];
  for(const poly of polys){
    for(const ring of poly){
      // 日付変更線をまたぐリングはつなぎ直し、右端と左端の両方に描く
      let off=0, wrapped=false; const lons=[];
      for(let i=0;i<ring.length;i++){ if(i>0){const dl=ring[i][0]-ring[i-1][0]; if(dl>180) off-=360; else if(dl<-180) off+=360;} if(off) wrapped=true; lons.push(ring[i][0]+off); }
      const build=(shift)=>{const pts=[];let last='';
        for(let i=0;i<ring.length;i++){const x=r1(px(lons[i])+shift),y=r1(py(ring[i][1]));const k=x+','+y;if(k!==last){pts.push([x,y]);last=k;}}
        return pts.length<3?'':'M'+pts.map(p=>p[0]+' '+p[1]).join('L')+'Z';};
      const minL=Math.min(...lons), maxL=Math.max(...lons);
      d+=build(0);
      if(wrapped){ d+=(maxL>180?build(-1000):build(1000)); }
    }
    const outer=poly[0].map(([lon,lat])=>[px(lon),py(lat)]);
    infos.push({area:polyArea(outer),pts:outer});
  }
  const id=byAtlas[name];
  if(id){seen.add(id);paths[id]=d;
    const mx=Math.max(...infos.map(i=>i.area));
    let xs=[],ys=[];
    for(const i of infos) if(i.area>=mx*0.25) for(const [x,y] of i.pts){xs.push(x);ys.push(y);}
    bbox[id]=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)].map(r1);
  } else other.push(d);
}
// 手動の範囲(離れ島を含む国)
const man=(id,lo0,la0,lo1,la1)=>{bbox[id]=[px(lo0),py(la1),px(lo1),py(la0)].map(r1);};
man('US',-125,24,-66,50); man('FR',-5,41,10,51.5); man('ID',95,-11,141,6); man('NO',4,58,31,71); man('JP',129,31,146,45.5);
const missing=Object.keys(COUNTRIES).filter(id=>!seen.has(id));
console.error('地図なし(点で表示):',missing.join(','));
const out={w:1000,h:Math.round((LAT0-LATMIN)*S*10)/10,paths,other:other.join(''),bbox};
fs.writeFileSync('src/map.js','const MAPDATA='+JSON.stringify(out)+';');
console.error('size',fs.statSync('src/map.js').size);
