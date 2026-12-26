import fs from 'fs';
const code = fs.readFileSync('src/data.js','utf8')+fs.readFileSync('src/engine.js','utf8')+';return G;';
const G = new Function(code)();
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const ids=['rome','napoleon','british','discovery','fogg','kublai'];
for(const [div,lo,hi] of [[8,60,200],[4,100,300],[3,150,400],[2,200,500]]){
  Object.assign(G.LAMK,{div,lo,hi});
  let out=[];
  for(const id of ids){let d=[],w=[];for(let r=0;r<8;r++){G.setRng(mulberry(r*31+7));const st=G.simulate({scenario:id,level:'strong'});for(const p of st.players)if(p.done){d.push(p.doneDay);w.push(p.workDays);}}
   out.push(id+':'+(d.reduce((a,b)=>a+b,0)/d.length).toFixed(1)+'d/w'+(w.reduce((a,b)=>a+b,0)/w.length).toFixed(1));}
  console.log(div,lo,hi,out.join('  '));
}
