const t=require('topojson-client'),w=require('world-atlas/countries-10m.json');
const f=t.feature(w,w.objects.countries).features.find(f=>f.properties.name=='Japan');
const P=(x,y)=>[(x-128.9)*80,(41.75-y)*98.5];
const dp=(p,e)=>{if(p.length<3)return p;let m=0,k=0,[a,b]=[p[0],p[p.length-1]];for(let i=1;i<p.length-1;i++){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);const d=L?Math.abs(dy*(p[i][0]-a[0])-dx*(p[i][1]-a[1]))/L:Math.hypot(p[i][0]-a[0],p[i][1]-a[1]);if(d>m){m=d;k=i}}return m>e?dp(p.slice(0,k+1),e).slice(0,-1).concat(dp(p.slice(k),e)):[a,b]};
let out=[];
for(const poly of f.geometry.coordinates){const r=poly[0];const ys=r.map(q=>q[1]),xs=r.map(q=>q[0]);const cy=(Math.min(...ys)+Math.max(...ys))/2,cx=(Math.min(...xs)+Math.max(...xs))/2;
if(cy>41.6||cy<30.9||cx<128.9||Math.min(...ys)<30.9)continue; if(cy>41.45&&cx<140.2)continue;
const q=r.map(c=>P(...c));let A=0;for(let i=0;i<q.length-1;i++)A+=q[i][0]*q[i+1][1]-q[i+1][0]*q[i][1];A=Math.abs(A/2);if(A<60)continue;
const s=dp(q,0.9);out.push('M'+s.slice(0,-1).map(c=>c.map(v=>Math.round(v)).join(' ')).join('L')+'Z');console.error(cx.toFixed(1),cy.toFixed(1),A|0,s.length)}
require('fs').writeFileSync(__dirname+'/../src/coast.txt',out.join(''));console.error(out.join('').length)
