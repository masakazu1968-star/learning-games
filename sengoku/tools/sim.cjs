eval(require('fs').readFileSync(__dirname+'/../src/core.js','utf8')+`
function bot(me){const env=()=>S.gs.map((g,j)=>j).filter(j=>S.gs[j].c===me&&!S.gs[j].r&&!S.gs[j].a).sort((a,b)=>GEN[b].p-GEN[a].p)[0];
for(const n of neighbors(me).sort((a,b)=>power(b)-power(a)).slice(0,2))if(!pact(me,n)&&castles(me).length<25&&S.gold[me]>120){const j=env();if(j==null)break;S.gold[me]-=40;S.gs[j].a=1;if(rnd(100)<allyOdds(me,j,n))S.pact[pk(me,n)]=S.t+12}
for(const n of neighbors(me)){const j=env();if(j==null)break;const o=subOdds(me,j,n);if(o>25&&S.gold[me]>60){S.gold[me]-=40;S.gs[j].a=1;if(rnd(100)<o)submit(me,n)}}
for(const i of castles(me)){const js=idle(i);if(!js.length)continue;const n=Math.min(S.cs[i].m*.85,js.reduce((s,j)=>s+cap(j),0))|0;let b=null;for(const t of ADJ[i].filter(j=>hostile(i,j))){const o=odds(n,best(js,'w'),t);if(o>=70&&(!b||S.cs[t].k>S.cs[b].k))b=t}
if(b!=null&&n>300){attack(i,b,js,n);continue}
if(!ADJ[i].some(j=>hostile(i,j))){const r=reach(i).filter(j=>ADJ[j].some(k=>hostile(j,k)));if(r.length&&S.cs[i].m>1500){move(i,r.sort((a,b)=>S.cs[b].m-S.cs[a].m)[0],js,S.cs[i].m-600);continue}}
js.forEach(j=>domestic(i,j))}}
for(const me of['織田','武田','毛利','長宗我部','松平','雑賀'])for(const lv of[0,1,2]){const w=[];let d=0;for(let g=0;g<14;g++){newGame(me,lv);for(let t=0;t<200;t++){bot(me);if(won()){w.push(t);break}endSeason();if(!castles(me).length){d++;break}}}console.log(me,lv,'天下統一',w.length+'/14','滅亡',d,'季数中央',w.sort((a,b)=>a-b)[w.length>>1])}`)
