// ===== ゲームエンジン (画面に依存しない) =====
let RNG = Math.random;
const rnd = () => RNG();
const ri = n => Math.floor(rnd() * n);
const d6 = () => 1 + ri(6);
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];} return a; }

const MAPW = 1000, MAPS = 1000/360, LAT0 = 84;
const CITY = {};
for (const c of CITIES) CITY[c[0]] = {id:c[0], n:c[1], c:c[2], la:c[3], lo:c[4], t:c[5], air:c[6], port:c[7],
  x:(c[4]+180)*MAPS, y:(LAT0-c[3])*MAPS,
  spots:c[8].split('|').map(s=>{const i=s.indexOf(':');return {n:s.slice(0,i), d:s.slice(i+1)};})};
const CITY_IDS = Object.keys(CITY);
const CIDX = {}; CITY_IDS.forEach((id,i)=>CIDX[id]=i);
const COUNTRY_CITIES = {};
for (const id of CITY_IDS) (COUNTRY_CITIES[CITY[id].c] = COUNTRY_CITIES[CITY[id].c] || []).push(id);

function hav(a, b){
  const R=6371, rad=Math.PI/180;
  const dla=(b.la-a.la)*rad, dlo=(b.lo-a.lo)*rad;
  const h=Math.sin(dla/2)**2+Math.cos(a.la*rad)*Math.cos(b.la*rad)*Math.sin(dlo/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
const UNIT = 150, KF = {land:1.25, sea:1.1, air:1.0};
const ADJ = {}, LINES = [];
CITY_IDS.forEach(id => ADJ[id] = []);
function addEdge(a, b, k, rail){
  const km = hav(CITY[a], CITY[b]);
  const len = Math.max(2, Math.round(km * KF[k] / UNIT));
  const e1 = {a, b, k, rail:!!rail, len, km:Math.round(km)}, e2 = {a:b, b:a, k, rail:!!rail, len, km:Math.round(km)};
  e1.rev = e2; e2.rev = e1;
  ADJ[a].push(e1); ADJ[b].push(e2); LINES.push(e1);
}
for (const [a,b,r] of LAND) addEdge(a,b,'land',r);
for (const [a,b] of SEA) addEdge(a,b,'sea',0);
for (let i=0;i<CITY_IDS.length;i++) for (let j=i+1;j<CITY_IDS.length;j++){
  const A=CITY[CITY_IDS[i]], B=CITY[CITY_IDS[j]];
  if (A.air<1||B.air<1) continue;
  if (A.air<2 && B.air<2) continue;
  if (hav(A,B) < 700) continue;
  addEdge(A.id,B.id,'air',0);
}

// ===== 乗り物 =====
const VEH = {
  walk :{n:'徒歩',         icon:'🚶', dice:1, cps:0,  fee:0,   exp:3.5, note:'お金はかからない'},
  hitch:{n:'ヒッチハイク', icon:'👍', dice:1, cps:0,  fee:0,   exp:4.5, note:'出目が4以上なら+2マス'},
  taxi :{n:'タクシー',     icon:'🚕', dice:3, cps:8,  fee:0,   exp:10.5, note:'陸ならどこでも。電車より速いけど高い'},
  train:{n:'電車',         icon:'🚆', dice:2, cps:4,  fee:0,   exp:7,   note:'線路がある道だけ'},
  ship :{n:'船',           icon:'🚢', dice:2, cps:3,  fee:0,   exp:7,   note:'港から港へ。安い'},
  plane:{n:'飛行機',       icon:'✈️', dice:3, cps:10, fee:100, exp:10.5, note:'空港から空港へ。いちばん速い'}
};
const WAGE = {3:90, 2:60, 1:35};
const TIERNAME = {3:'大都市', 2:'中都市', 1:'小さな町'};
const QUIZ_BONUS = 50;
function vehOf(e){
  if (e.k==='land') return e.rail ? ['walk','hitch','taxi','train'] : ['walk','hitch','taxi'];
  return e.k==='sea' ? ['ship'] : ['plane'];
}
function vCost(v, len){ const V=VEH[v]; return Math.ceil((V.cps*len+V.fee)/5)*5; }
function vDays(v, len){ return len/VEH[v].exp + 0.5; }


// ===== ゲーム開始 =====
function newPlayer(name, cpu, money){
  return {name, cpu, city:'tokyo', money, visited:[], tvis:[], orderOK:true, leg:null, workStreak:0,
    done:false, doneDay:0, score:null, bonus:0, quizOK:0, quizN:0, spent:0, workDays:0, earned:0, log:[]};
}
function newGame(o){
  const sc = SCENARIOS.find(s=>s.id===o.scenario);
  let targets;
  if (sc.random){
    const pool = Object.keys(COUNTRIES).filter(c=>c!=='JP' && COUNTRY_CITIES[c]);
    targets = shuffle(pool).slice(0, o.n||7);
  } else targets = sc.order.slice();
  const budget = o.budget || calcBudget(targets);
  return {sc, targets, orderMode:!!o.order, level:o.level||'normal', day:1, budget, over:false, winner:null, result:null,
    players:[newPlayer('あなた', !!o.p0cpu, budget), newPlayer('CPU', true, budget)]};
}
const nextTarget = (st,p) => st.targets[p.tvis.length] || null;

// ===== 行動 =====
function startLeg(st, p, e, v){
  const cost = vCost(v, e.len);
  if (cost > p.money) throw new Error('お金が足りません');
  p.money -= cost; p.spent += cost; p.workStreak = 0;
  p.leg = {from:e.a, to:e.b, k:e.k, v, len:e.len, prog:0, cost};
  return cost;
}
function rollLeg(p){
  const V = VEH[p.leg.v];
  const dice = Array.from({length:V.dice}, d6);
  const bonus = (p.leg.v==='hitch' && dice[0]>=4) ? 2 : 0;
  return {dice, bonus, total: dice.reduce((a,b)=>a+b,0)};
}
function maybeEvent(p){
  if (rnd() > 0.2) return null;
  const pool = EVENTS.filter(e => p.leg ? true : (e.m !== undefined));
  const e = pool[ri(pool.length)];
  const r = {t:e.t, m:0, p:0};
  if (e.m){ const before=p.money; p.money = Math.max(0, p.money+e.m); r.m = p.money-before; }
  if (e.p && p.leg){ const before=p.leg.prog; p.leg.prog = Math.max(0, p.leg.prog+e.p); r.p = p.leg.prog-before; }
  return r;
}
function arrive(st, p){
  const c = CITY[p.leg.to];
  p.city = c.id; p.leg = null;
  let isNew = false, target = false;
  if (c.c !== 'JP' && !p.visited.includes(c.c)){
    p.visited.push(c.c); isNew = true;
    if (st.targets.includes(c.c)){
      target = true;
      if (c.c !== st.targets[p.tvis.length]) p.orderOK = false;
      p.tvis.push(c.c);
    }
  }
  return {city:c, isNew, target};
}
const orderBonus = d => Math.round(d*0.25);
function checkFinish(st, p){
  if (!p.done && !p.leg && p.city==='tokyo' && p.tvis.length===st.targets.length){
    p.done = true; p.doneDay = st.day;
    p.bonus = (st.orderMode && p.orderOK) ? orderBonus(st.day) : 0;
    p.score = st.day - p.bonus;
  }
}
function travelDay(st, p){
  const L = p.leg, roll = rollLeg(p);
  L.prog += roll.total + roll.bonus;
  let ev = null, arrived = false, arr = null;
  if (L.prog < L.len) ev = maybeEvent(p);
  if (L.prog >= L.len){ arrived = true; arr = arrive(st, p); if (!ev) ev = maybeEvent(p); }
  checkFinish(st, p);
  return {roll, ev, arrived, arr, leg:L};
}
function wageNow(p){ const base = WAGE[CITY[p.city].t]; return p.workStreak>=2 ? Math.round(base/2/5)*5 : base; }
function workDay(st, p){
  const wage = wageNow(p);
  p.money += wage; p.earned += wage; p.workDays++; p.workStreak++;
  return {wage, ev:maybeEvent(p)};
}
function quizResult(p, ok){ p.quizN++; if (ok){ p.quizOK++; p.money += QUIZ_BONUS; } }

// ===== クイズ =====
function makeQuiz(cityId){
  const c = CITY[cityId], ctry = COUNTRIES[c.c];
  const type = ['spot','map','city'][(()=>{const r=rnd(); return r<0.4?0:r<0.75?1:2;})()];
  const same = shuffle(Object.keys(COUNTRIES).filter(k=>k!==c.c && COUNTRIES[k][2]===ctry[2]));
  const rest = shuffle(Object.keys(COUNTRIES).filter(k=>k!==c.c && COUNTRIES[k][2]!==ctry[2]));
  const ds = [...same.slice(0,2), ...rest].slice(0,3);
  const options = shuffle([c.c, ...ds]).map(id=>({id, name:COUNTRIES[id][0]}));
  const spot = c.spots[ri(c.spots.length)];
  const q = type==='spot' ? `「${spot.n}」があるのは、どの国？`
          : type==='map'  ? 'ちずで色がついている国は、どこ？'
          : `${c.n}は、どの国の都市？`;
  return {type, q, spot, cid:c.c, city:c.id, options, answer:c.c};
}

// ===== CPU思考 =====
// 「1ドルあたり何日ぶんの価値か」(λ)を段階的に変え、手持ちのお金で足りる最速の計画を選ぶ
const LAMS = [0, 0.0012, 0.0025, 0.004, 0.006, 0.009, 0.013, 0.02, 0.035, 0.06, 0.12];
function edgeW(e, li){
  e.w = e.w || {}; e.wc = e.wc || {};
  if (e.w[li]===undefined){
    let best = 1e9, bc = 0;
    for (const v of vehOf(e)){ const c = vCost(v,e.len), s = vDays(v,e.len) + LAMS[li]*c; if (s<best){best=s;bc=c;} }
    e.w[li]=best; e.wc[li]=bc;
  }
  return e.w[li];
}
function dijkstra(src, li, pen){
  const n = CITY_IDS.length, d = new Array(n).fill(1e9), c = new Array(n).fill(0), done = new Array(n).fill(false);
  d[CIDX[src]] = 0;
  for (let it=0; it<n; it++){
    let u=-1, bd=1e9;
    for (let i=0;i<n;i++) if (!done[i] && d[i]<bd){bd=d[i];u=i;}
    if (u<0) break; done[u]=true;
    for (const e of ADJ[CITY_IDS[u]]){
      const j = CIDX[e.b], w = bd + edgeW(e,li) + (pen && pen[e.b] ? pen[e.b] : 0);
      if (w < d[j]){ d[j] = w; c[j] = c[u] + e.wc[li]; }
    }
  }
  return {d, c};
}
function remainingOf(st,p){
  return st.orderMode ? st.targets.slice(p.tvis.length) : st.targets.filter(c=>!p.visited.includes(c));
}
// 計画: 次に目指す都市(goal)と、全行程の見積り費用(cost)
function planFor(st, p, li, pen){
  const rem = remainingOf(st,p), here = dijkstra(p.city, li, pen);
  if (rem.length===0) return {goal:'tokyo', cost:here.c[CIDX['tokyo']]};
  if (st.orderMode){
    let cur = p.city, D = here, cost = 0, first = null;
    for (const c of rem){
      let best=null, bs=1e9; for (const id of COUNTRY_CITIES[c]) if (D.d[CIDX[id]]<bs){bs=D.d[CIDX[id]];best=id;}
      cost += D.c[CIDX[best]]; if (!first) first = best; cur = best; D = dijkstra(cur, li, pen);
    }
    cost += D.c[CIDX['tokyo']];
    return {goal:first, cost};
  }
  const m = rem.length, cand = rem.flatMap(c => COUNTRY_CITIES[c]), K = cand.length;
  const Ds = cand.map(id => dijkstra(id, li, null)), Dt = dijkstra('tokyo', li, null);
  const owner = cand.map(id => rem.indexOf(CITY[id].c));
  const INF = 1e12, full = (1<<m)-1;
  const dp = Array.from({length:1<<m}, () => new Float64Array(K).fill(INF));
  const dc = Array.from({length:1<<m}, () => new Float64Array(K));
  const par = Array.from({length:1<<m}, () => new Int16Array(K).fill(-1));
  for (let k=0;k<K;k++){ dp[1<<owner[k]][k] = here.d[CIDX[cand[k]]]; dc[1<<owner[k]][k] = here.c[CIDX[cand[k]]]; }
  for (let mask=1; mask<=full; mask++) for (let k=0;k<K;k++){
    const cur = dp[mask][k]; if (cur>=INF) continue;
    for (let l=0;l<K;l++){
      const o = owner[l]; if (mask & (1<<o)) continue;
      const nm = mask | (1<<o), j = CIDX[cand[l]], v = cur + Ds[k].d[j];
      if (v < dp[nm][l]){ dp[nm][l] = v; dc[nm][l] = dc[mask][k] + Ds[k].c[j]; par[nm][l] = k; }
    }
  }
  let bk=-1, bv=INF, bc=0;
  for (let k=0;k<K;k++){ const v = dp[full][k] + Ds[k].d[CIDX['tokyo']]; if (v<bv){bv=v;bk=k;bc=dc[full][k]+Ds[k].c[CIDX['tokyo']];} }
  let mask=full, k=bk, first=k;
  while (true){ first = k; const pk = par[mask][k]; if (pk<0) break; mask &= ~(1<<owner[k]); k = pk; }
  return {goal:cand[first], cost:bc};
}
function cpuChoose(st, p){
  let pen = null;
  if (st.orderMode){ // 順番が来ていない目的国は避ける
    pen = {}; const nt = st.targets[p.tvis.length];
    for (const c of st.targets) if (!p.visited.includes(c) && c!==nt) for (const id of COUNTRY_CITIES[c]) pen[id] = 25;
  }
  let li = 0, plan = null;
  for (; li < LAMS.length; li++){ plan = planFor(st,p,li,pen); if (plan.cost <= p.money + 40*remainingOf(st,p).length) break; }
  if (li >= LAMS.length) li = LAMS.length-1;
  let goal = plan.goal;
  if (st.level==='normal' && !st.orderMode){ // ふつう: いちばん近い国へ(少しゆらぐ)
    const rem = remainingOf(st,p), D0 = dijkstra(p.city, li, null);
    if (rem.length){ let bs=1e9; for (const id of rem.flatMap(c=>COUNTRY_CITIES[c])){ const s=D0.d[CIDX[id]]*(0.8+rnd()*0.5); if(s<bs){bs=s;goal=id;} } }
  }
  if (goal === p.city) return {work:true};
  const Dg = dijkstra(goal, li, pen).d, lam = LAMS[li];
  let bestAny=null, bestAff=null;
  for (const e of ADJ[p.city]) for (const v of vehOf(e)){
    const cost = vCost(v,e.len);
    let total = vDays(v,e.len) + lam*cost + Dg[CIDX[e.b]] + (pen&&pen[e.b]?pen[e.b]:0);
    if (st.level==='normal') total *= 0.92 + rnd()*0.2;
    const o = {e, v, cost, total};
    if (!bestAny || total < bestAny.total) bestAny = o;
    if (cost <= p.money && (!bestAff || total < bestAff.total)) bestAff = o;
  }
  if (bestAny && bestAny.cost <= p.money) return bestAny;
  if (bestAff && (bestAff.total <= bestAny.total + 6 || p.workStreak >= 6)) return bestAff;
  return {work:true};
}
// その旅に必要なお金の目安: 「いちばん安い計画」と「いちばん速い計画」の間くらい
function calcBudget(targets, frac){
  const st = {targets, orderMode:false, level:'strong'}, p = newPlayer('x', true, 0);
  const fast = planFor(st,p,0,null).cost, cheap = planFor(st,p,LAMS.length-1,null).cost;
  return Math.max(500, Math.round((cheap + (frac===undefined?0.4:frac)*(fast-cheap))/50)*50);
}
// CPUの1日。結果レポートを返す(画面側はこれを見て演出する)
function cpuAct(st, p){
  if (p.leg){ const day = travelDay(st,p); return finishCpu(st,p,{type:'cont', day}); }
  const ch = cpuChoose(st,p);
  if (ch.work){ const w = workDay(st,p); return {type:'work', city:p.city, ...w}; }
  const from = p.city; startLeg(st,p,ch.e,ch.v);
  const day = travelDay(st,p);
  return finishCpu(st,p,{type:'leg', from, e:ch.e, v:ch.v, cost:ch.cost, day});
}
function finishCpu(st,p,rep){
  if (rep.day.arr && rep.day.arr.isNew){
    const acc = st.level==='strong' ? 0.85 : 0.65;
    const ok = rnd() < acc; quizResult(p, ok); rep.quiz = ok;
  }
  return rep;
}

// ===== 勝敗 =====
function decide(st){
  const fin = st.players.filter(p=>p.done);
  if (fin.length===0){ st.over=true; st.winner=-1; return; }
  fin.sort((a,b)=> a.score-b.score || b.money-a.money);
  const best = fin[0], tie = fin.length>1 && fin[1].score===best.score && fin[1].money===best.money;
  st.over = true; st.winner = tie ? -1 : st.players.indexOf(best);
}
function evalEnd(st){
  const fin = st.players.filter(p=>p.done);
  if (st.day >= 200){ decide(st); return true; }
  if (fin.length===0) return false;
  if (fin.length===st.players.length){ decide(st); return true; }
  const best = Math.min(...fin.map(p=>p.score));
  const canBeat = st.players.some(o => !o.done && (st.day+1) - ((st.orderMode && o.orderOK)?orderBonus(st.day+1):0) <= best);
  if (canBeat) return false;
  decide(st); return true;
}

// ===== 自動対戦(調整用) =====
function simulate(o){
  const st = newGame({...o, p0cpu:true});
  st.players[0].name='P0'; st.level = o.level||'strong';
  while (!st.over){
    for (const p of st.players){ if (!p.done) cpuAct(st,p); }
    if (evalEnd(st)) break;
    st.day++;
  }
  return st;
}
const G = {CITY,CITY_IDS,ADJ,LINES,VEH,WAGE,TIERNAME,QUIZ_BONUS,COUNTRY_CITIES,vehOf,vCost,vDays,calcBudget,newGame,startLeg,travelDay,workDay,wageNow,
  LAMS,quizResult,makeQuiz,cpuAct,evalEnd,simulate,nextTarget,orderBonus,checkFinish,setRng:f=>{RNG=f;}};
