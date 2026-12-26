import fs from 'fs';
const code = fs.readFileSync('src/data.js','utf8')+fs.readFileSync('src/engine.js','utf8')+';return G;';
const G = new Function(code)();
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const args=process.argv.slice(2); const runs=+(args[0]||12); const level=args[1]||'strong'; const order=args[2]==='order';
const bud = args[3]? +args[3]:null;
const ids=['rome','napoleon','wwii','mongol','kublai','japan','british','buddha','marco','discovery','fogg','random'];
for(const id of ids){
  let days=[],work=[],spent=[],unfinished=0,money=[];
  for(let r=0;r<runs;r++){
    G.setRng(mulberry(r*7919+id.length));
    const st=G.simulate({scenario:id,order,level,n:7,budget:bud});
    for(const p of st.players){ if(p.done){days.push(p.doneDay);work.push(p.workDays);spent.push(p.spent);money.push(p.money);} else unfinished++; }
  }
  const avg=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'-';
  console.log(id.padEnd(10),'days',avg(days),'min',Math.min(...days),'max',Math.max(...days),'work',avg(work),'spent',avg(spent),'left',avg(money),'unfin',unfinished,);
}
