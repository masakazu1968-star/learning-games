// ===== 画面 =====
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function nap(ms){ const t = ui.token; await sleep(ms); if (t !== ui.token) throw 'abort'; }
const CN = id => COUNTRIES[id][0];
const money = n => '$' + Math.round(n).toLocaleString('en-US');
const FACES = ['⚀','⚁','⚂','⚃','⚄','⚅'];
let S = null, cfg = {scenario:'rome', order:false, level:'normal', n:7};
let view = {x:0, w:1000}, ui = {picking:false, reach:null, pickRes:null, actRes:null, mWait:null, prevTok:[null,null], token:0};
const MH = MAPDATA.h;

// ---------- 共通 ----------
function toast(msg, ms){
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add('hidden'), ms || 2200);
}
function showModal(html, wide){
  const m = $('#modal'), c = $('#mcard'); c.className = 'mcard' + (wide ? ' wide' : ''); c.innerHTML = html; m.classList.remove('hidden'); c.scrollTop = 0;
}
function closeModal(){ $('#modal').classList.add('hidden'); ui.mWait = null; }
function modalWait(){ return new Promise(r => ui.mWait = r); }
$('#mcard').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (b && ui.mWait && !b.disabled){ const r = ui.mWait; ui.mWait = null; r(b.dataset.m); }
});
function log(msg){ S.log.unshift(`Day${S.day} ${msg}`); if (S.log.length > 30) S.log.pop(); }
const stars = n => '★'.repeat(n) + '☆'.repeat(5-n);

// ---------- 地図 ----------
function buildDefs(){
  let d = `<path id="m-other" d="${MAPDATA.other}"/>`;
  for (const id in MAPDATA.paths) d += `<path id="m-${id}" d="${MAPDATA.paths[id]}"/>`;
  $('#defsg').innerHTML = d;
}
function wrapSegs(A, B){
  const dx = B.x - A.x;
  if (Math.abs(dx) <= 500) return [[A.x, A.y, B.x, B.y]];
  const bx = dx > 0 ? B.x - 1000 : B.x + 1000, ax = dx > 0 ? A.x + 1000 : A.x - 1000;
  return [[A.x, A.y, bx, B.y], [ax, A.y, B.x, B.y]];
}
function buildMap(){
  const CITY = G.CITY;
  let h = `<rect class="ocean" x="-1000" y="-600" width="3000" height="1600"/><use href="#m-other" class="land"/>`;
  for (const id in MAPDATA.paths) h += `<use href="#m-${id}" class="ctry" data-c="${id}"/>`;
  h += '<g id="g-lines">';
  for (const e of G.LINES){
    if (e.k === 'air') continue;
    const cls = e.k === 'sea' ? 'sea' : (e.rail ? 'rail' : 'road');
    for (const s of wrapSegs(CITY[e.a], CITY[e.b])) h += `<line class="ln ${cls}" x1="${s[0].toFixed(1)}" y1="${s[1].toFixed(1)}" x2="${s[2].toFixed(1)}" y2="${s[3].toFixed(1)}"/>`;
  }
  h += '</g><g id="g-leg"></g><g id="g-cities">';
  for (const id of G.CITY_IDS){
    const c = CITY[id];
    h += `<g class="city t${c.t}${c.air===2?' hub':''}" data-id="${id}" transform="translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})"><circle/><text>${c.n}</text></g>`;
  }
  h += '</g><g id="g-tokens">';
  for (let i = 0; i < 2; i++) h += `<g class="tok p${i}" id="tok${i}"><g class="off" style="--ox:${i?8:-8}"><circle/><text>${i?'C':'あ'}</text></g></g>`;
  h += '</g>';
  $('#map').innerHTML = h;
}
function applyView(){
  const m = $('#map'), r = m.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const A = r.width / r.height;
  const minW = 45, fitW = Math.max(1000, MH * A);
  view.w = Math.max(minW, Math.min(fitW, view.w));
  const vbw = view.w, vbh = vbw / A;
  view.x = vbw >= 1000 ? (1000 - vbw) / 2 : Math.max(0, Math.min(1000 - vbw, view.x));
  view.y = vbh >= MH ? (MH - vbh) / 2 : Math.max(0, Math.min(MH - vbh, view.y === undefined ? 0 : view.y));
  m.setAttribute('viewBox', `${view.x} ${view.y} ${vbw} ${vbh}`);
  m.style.setProperty('--u', (vbw / r.width).toFixed(4));
  const z = 1000 / vbw;
  m.classList.toggle('zA', z >= 1.3); m.classList.toggle('zB', z >= 3.2);
}
function focusOn(x, y, w){
  const r = $('#map').getBoundingClientRect(), A = r.width / r.height;
  view.w = w || 260; view.x = x - view.w / 2; view.y = y - (view.w / A) / 2; applyView();
}
function zoomAt(px, py, f){ // px,py: 画面上の位置(0..1)
  const r = $('#map').getBoundingClientRect(), A = r.width / r.height;
  const ow = view.w, oh = ow / A;
  const wx = view.x + px * ow, wy = view.y + py * oh;
  view.w = ow * f; applyView();
  const nw = view.w, nh = nw / A;
  view.x = wx - px * nw; view.y = wy - py * nh; applyView();
}
function setupMapInput(){
  const m = $('#map'); let pts = new Map(), last = null, moved = 0, pinch = null;
  m.addEventListener('wheel', e => {
    e.preventDefault(); const r = m.getBoundingClientRect();
    zoomAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.deltaY > 0 ? 1.2 : 1 / 1.2);
  }, {passive:false});
  m.addEventListener('pointerdown', e => {
    m.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x:e.clientX, y:e.clientY});
    last = {x:e.clientX, y:e.clientY}; moved = 0;
    if (pts.size === 2){ const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  m.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, {x:e.clientX, y:e.clientY});
    const r = m.getBoundingClientRect();
    if (pts.size === 2 && pinch){
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(((a.x + b.x) / 2 - r.left) / r.width, ((a.y + b.y) / 2 - r.top) / r.height, pinch / d); pinch = d; moved = 99; return;
    }
    const dx = e.clientX - last.x, dy = e.clientY - last.y; moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 6){
      m.classList.add('drag');
      const k = view.w / r.width; view.x -= dx * k; view.y -= dy * k; applyView(); last = {x:e.clientX, y:e.clientY};
    }
  });
  const up = e => {
    const wasClick = moved <= 6 && pts.size === 1; pts.delete(e.pointerId); pinch = null; m.classList.remove('drag');
    if (wasClick){
      const el = document.elementFromPoint(e.clientX, e.clientY), cg = el && el.closest && el.closest('.city');
      if (cg) onCityClick(cg.dataset.id);
      else if (!ui.picking){ const cc = el && el.closest && el.closest('.ctry'); if (cc && cc.dataset.c) selectCountry(cc.dataset.c); }
    }
  };
  m.addEventListener('pointerup', up); m.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch = null; m.classList.remove('drag'); });
  $('#z-in').onclick = () => zoomAt(.5, .5, 1 / 1.5);
  $('#z-out').onclick = () => zoomAt(.5, .5, 1.5);
  $('#z-home').onclick = () => { const p = tokenPos(S.players[0]); focusOn(p.x, p.y, 300); };
  window.addEventListener('resize', () => { if (S) applyView(); });
}
function tokenPos(p){
  const CITY = G.CITY;
  if (!p.leg) return {x:CITY[p.city].x, y:CITY[p.city].y};
  const A = CITY[p.leg.from], B = CITY[p.leg.to], t = Math.max(0, Math.min(1, p.leg.prog / p.leg.len));
  const bx = Math.abs(B.x - A.x) > 500 ? (B.x > A.x ? B.x - 1000 : B.x + 1000) : B.x;
  let x = A.x + (bx - A.x) * t; x = ((x % 1000) + 1000) % 1000;
  return {x, y:A.y + (B.y - A.y) * t};
}
function placeTokens(){
  S.players.forEach((p, i) => {
    const el = $('#tok' + i), pos = tokenPos(p), prev = ui.prevTok[i];
    el.classList.toggle('nt', !prev || Math.abs(prev.x - pos.x) > 400);
    if (el.classList.contains('nt')) void el.getBoundingClientRect();
    el.style.transform = `translate(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px)`;
    ui.prevTok[i] = pos;
  });
  const g = $('#g-leg'); let h = '';
  S.players.forEach((p, i) => { if (p.leg) for (const s of wrapSegs(G.CITY[p.leg.from], G.CITY[p.leg.to])) h += `<line class="legline" stroke="${i?'#e8731a':'#2f6fdb'}" x1="${s[0]}" y1="${s[1]}" x2="${s[2]}" y2="${s[3]}"/>`; });
  g.innerHTML = h;
}
function updateMapState(){
  const me = S.players[0], cpu = S.players[1];
  document.querySelectorAll('#map .ctry').forEach(el => {
    const c = el.dataset.c;
    el.classList.toggle('sel', ui.sel === c);
    el.classList.toggle('tg', S.targets.includes(c) && !me.visited.includes(c));
    el.classList.toggle('vp', me.visited.includes(c)); el.classList.toggle('vc', cpu.visited.includes(c));
  });
  document.querySelectorAll('#map .city').forEach(el => {
    const c = G.CITY[el.dataset.id].c;
    el.classList.toggle('sel', ui.sel === c);
    el.classList.toggle('tg', S.targets.includes(c) && !me.visited.includes(c));
    el.classList.toggle('vp', me.visited.includes(c)); el.classList.toggle('vc', cpu.visited.includes(c));
    el.classList.toggle('home', el.dataset.id === 'tokyo');
    el.classList.toggle('always', el.dataset.id === me.city || el.dataset.id === cpu.city || (S.targets.includes(c) && !me.visited.includes(c) && view.w < 600));
  });
}

// ---------- パネル ----------
function renderPanel(){
  const me = S.players[0], cpu = S.players[1], N = S.targets.length;
  const where = p => p.leg ? `${VEHICON(p.leg.v)} ${G.CITY[p.leg.from].n}→${G.CITY[p.leg.to].n}` : `📍 ${G.CITY[p.city].n}`;
  const pc = (p, i) => `<div class="pcard ${i?'cpu':''}" data-focus="${i}"><div class="row"><b>${p.name}${i?`(${S.level==='strong'?'つよい':'ふつう'})`:''}</b><span class="money">${money(p.money)}</span></div>
    <div class="row"><small>${where(p)}</small><small>${p.tvis.length}/${N}カ国${p.done?' ✅ゴール!':''}</small></div>
    <div class="bar"><i style="width:${(p.tvis.length / N * 100).toFixed(0)}%"></i></div>
    ${p.leg ? `<div class="bar"><i style="width:${Math.min(100, p.leg.prog / p.leg.len * 100).toFixed(0)}%;background:var(--gold)"></i></div>` : ''}</div>`;
  const nt = G.nextTarget(S, me);
  const chips = S.targets.map((c, i) => {
    const mine = me.visited.includes(c), theirs = cpu.visited.includes(c);
    const cls = mine ? 'chip me' : (theirs ? 'chip cpu' : 'chip tg');
    const num = S.orderMode ? (i + 1) + '. ' : '';
    return `<span data-ctry="${c}" class="${cls}${S.orderMode && c === nt ? ' next' : ''}${ui.sel === c ? ' sel' : ''}">${mine ? '✔ ' : ''}${num}${CN(c)}</span>`;
  }).join('');
  const c = G.CITY[me.city];
  const orderNote = S.orderMode ? `<div class="note">${me.orderOK ? '史実の順番どおりに回ると、日数が25%へります。次は「<b>' + (nt ? CN(nt) : '日本へ戻る') + '</b>」。' : '順番がずれたので、史実順ボーナスはなくなりました。'}</div>` : '';
  const goalNote = (me.tvis.length === N && !me.done) ? '<div class="note"><b>ぜんぶ回ったよ！東京へ戻ろう🏁</b></div>' : '';
  $('#side').innerHTML = `<div class="pcards">${pc(me, 0)}${pc(cpu, 1)}</div>
   <div class="sec actsec"><h3>つぎの行動</h3><div id="actions"></div></div>
   <div class="sec"><h3>めぐる国 (${me.tvis.length}/${N}) ${S.sc.limit ? ' ・ ' + S.sc.limit + '日いないが目標' : ''}</h3><div class="chips" style="margin:0">${chips}</div>${orderNote}${goalNote}</div>
   <div class="sec here"><h3>いまの町</h3><b>${c.n}</b>(${CN(c.c)}) <small>${G.TIERNAME[c.t]}・働くと日給 ${money(G.wageNow(me))}</small></div>
   <div class="sec"><h3>旅の記録</h3><div class="log">${S.log.map(l => `<div>${l}</div>`).join('') || '<div>まだ出発していません</div>'}</div></div>`;
  $('#side').querySelectorAll('[data-focus]').forEach(el => el.onclick = () => { const p = tokenPos(S.players[+el.dataset.focus]); focusOn(p.x, p.y, 300); });
  $('#day').textContent = `Day ${S.day}`;
}
const VEHICON = v => G.VEH[v].icon;
function renderAll(){ renderPanel(); updateMapState(); placeTokens(); }
function setActions(html){ const a = $('#actions'); if (a) a.innerHTML = html; const sd = $('#side'); if (sd) sd.scrollTop = 0; }
function ask(html){ setActions(html); return new Promise(r => ui.actRes = r); }
$('#side').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && ui.actRes){ const r = ui.actRes; ui.actRes = null; r(b.dataset.act); return; }
  const d = e.target.closest('[data-dest]');
  if (d) { onCityClick(d.dataset.dest); return; }
  const k = e.target.closest('[data-ctry]');
  if (k) selectCountry(k.dataset.ctry, true);
});
function selectCountry(c, fromChip){
  ui.sel = ui.sel === c ? null : c;
  document.querySelectorAll('#side [data-ctry]').forEach(el => el.classList.toggle('sel', el.dataset.ctry === ui.sel));
  updateMapState();
  const m = $('#map');
  if (!ui.sel) return;
  const el = m.querySelector(`.ctry[data-c="${c}"]`); if (el) m.insertBefore(el, $('#g-lines'));
  const r = m.getBoundingClientRect(), A = r.width / r.height;
  const bb = MAPDATA.bbox[c];
  let x0, y0, x1, y1;
  if (bb){ [x0, y0, x1, y1] = bb; }
  else { const cs = G.COUNTRY_CITIES[c].map(i => G.CITY[i]); x0 = Math.min(...cs.map(q => q.x)) - 10; x1 = Math.max(...cs.map(q => q.x)) + 10; y0 = Math.min(...cs.map(q => q.y)) - 10; y1 = Math.max(...cs.map(q => q.y)) + 10; }
  const cs = G.COUNTRY_CITIES[c].map(i => G.CITY[i]);
  x0 = Math.min(x0, ...cs.map(q => q.x)); x1 = Math.max(x1, ...cs.map(q => q.x)); y0 = Math.min(y0, ...cs.map(q => q.y)); y1 = Math.max(y1, ...cs.map(q => q.y));
  const w = Math.min(1000, Math.max((x1 - x0) * 1.6, (y1 - y0) * 1.6 * A, 90));
  focusOn((x0 + x1) / 2, (y0 + y1) / 2, w);
  toast(`${CN(c)}：${cs.map(q => q.n).join('・')}`, 2600);
}

// ---------- 行き先えらび ----------
function onCityClick(id){
  if (!ui.picking) { const c = G.CITY[id]; toast(`${c.n}(${CN(c.c)})`); return; }
  if (ui.reach.has(id)){ const r = ui.pickRes; ui.picking = false; clearPick(); r(id); }
  else toast('そこへは直接行けません。行ける町は赤くひかっています。');
}
function clearPick(){
  $('#map').classList.remove('picking'); $('#pickbanner').classList.add('hidden');
  document.querySelectorAll('#map .city.reach').forEach(el => el.classList.remove('reach'));
}
function pickDestination(p){
  const reach = new Map();
  for (const e of G.ADJ[p.city]){ if (!reach.has(e.b)) reach.set(e.b, []); reach.get(e.b).push(e); }
  ui.reach = reach; ui.picking = true;
  $('#map').classList.add('picking'); $('#pickbanner').classList.remove('hidden');
  reach.forEach((es, id) => document.querySelector(`#map .city[data-id="${id}"]`).classList.add('reach'));
  const here = G.CITY[p.city]; focusOn(here.x, here.y, Math.max(view.w > 700 ? 700 : view.w, 160));
  const items = [...reach.entries()].map(([id, es]) => ({id, c:G.CITY[id], km:Math.min(...es.map(e => e.km)), kinds:new Set(es.map(e => e.k))}))
    .sort((a, b) => a.km - b.km);
  const kicon = {land:'🚆', sea:'🚢', air:'✈️'};
  const meP = S.players[0];
  const list = items.map(it => `<button class="dest" data-dest="${it.id}"><span><b>${S.targets.includes(it.c.c) && !meP.visited.includes(it.c.c) ? '🎯 ' : ''}${it.c.n}</b> <small>${CN(it.c.c)}</small></span><span>${[...it.kinds].map(k => kicon[k]).join('')} <small>${it.km.toLocaleString()}km</small></span></button>`).join('');
  setActions(`<div class="note">地図の赤くひかる町をタップ、または下の一覧からえらんでね(近い順)。</div><div class="destlist">${list}</div><button class="btn sub" data-cancel="1">やめる</button>`);
  return new Promise(res => {
    ui.pickRes = res;
    $('#actions').querySelector('[data-cancel]').onclick = () => { ui.picking = false; clearPick(); res(null); };
  });
}
async function pickVehicle(p, dest){
  const es = ui.reach.get(dest), c = G.CITY[dest];
  let rows = '';
  for (const e of es) for (const v of G.vehOf(e)){
    const V = G.VEH[v], cost = G.vCost(v, e.len), ok = cost <= p.money;
    rows += `<button class="vrow" data-m="${e.k}|${v}" ${ok ? '' : 'disabled'}><span class="vi">${V.icon}</span>
      <span class="vt"><b>${V.n}</b>(サイコロ${V.dice}個)<small>${V.note}・${e.len}マス・およそ${Math.ceil(e.len / V.exp)}日${ok ? '' : '・お金がたりない'}</small></span><span class="vc">${cost ? money(cost) : '無料'}</span></button>`;
  }
  const warn = (S.orderMode && p.orderOK && S.targets.includes(c.c) && !p.visited.includes(c.c) && G.nextTarget(S, p) !== c.c) ? `<div class="histnote">⚠ ${CN(c.c)}は史実の順番ではありません。ここに着くと、史実順ボーナスがなくなります。</div>` : '';
  showModal(`<h2>${c.n} へ行く</h2>${warn}<div class="note">${CN(c.c)}・およそ${es[0].km.toLocaleString()}km・いまの所持金 <b>${money(p.money)}</b></div>${rows}<button class="btn sub big" data-m="back">もどる</button>`);
  const r = await modalWait(); closeModal();
  if (r === 'back') return null;
  const [k, v] = r.split('|');
  return {e:es.find(e => e.k === k && G.vehOf(e).includes(v)), v};
}

// ---------- ミニ地図 ----------
function miniMap(cid){
  const bb = MAPDATA.bbox[cid]; let cx, cy, w;
  if (bb){ cx = (bb[0] + bb[2]) / 2; cy = (bb[1] + bb[3]) / 2; w = Math.max((bb[2] - bb[0]) * 2.4, (bb[3] - bb[1]) * 2.4 / .6, 90); }
  else { const c = G.CITY[G.COUNTRY_CITIES[cid][0]]; cx = c.x; cy = c.y; w = 70; }
  const h = w * .6; let h2 = `<svg class="mini" viewBox="${cx - w / 2} ${cy - h / 2} ${w} ${h}" style="--u:${(w / 360).toFixed(3)}"><use href="#m-other" class="land"/>`;
  for (const id in MAPDATA.paths) h2 += `<use href="#m-${id}" class="ctry${id === cid ? ' hl' : ''}"/>`;
  if (!bb){ const c = G.CITY[G.COUNTRY_CITIES[cid][0]]; h2 += `<circle cx="${c.x}" cy="${c.y}" r="${w / 30}" fill="#e8553c" stroke="#a82e17"/>`; }
  return h2 + '</svg>';
}

// ---------- 到着カード & クイズ ----------
async function arrivalCard(p, arr){
  const c = arr.city, q = G.makeQuiz(c.id), ctry = CN(c.c);
  const qmap = q.type === 'map' ? miniMap(c.c) : '';
  const opts = q.options.map(o => `<button data-m="${o.id}">${o.name}</button>`).join('');
  showModal(`<h2>🛬 ${c.n} に到着！</h2><div class="note">はじめての国です。クイズに正解するとボーナス ${money(G.QUIZ_BONUS)}！</div>
    ${qmap}<h3>クイズ</h3><div class="big-num" style="font-size:18px">${q.q}</div><div class="quiz-opts" id="qopts">${opts}</div>`);
  const ans = await modalWait(), ok = ans === q.answer;
  G.quizResult(p, ok);
  const note = S.sc.notes[c.c];
  const spots = c.spots.map(s => `<div class="spot"><b>${s.n}</b>${s.d}</div>`).join('');
  showModal(`<h2>${ok ? '⭕ せいかい！' : '❌ ざんねん…'} ${ok ? '+' + money(G.QUIZ_BONUS) : ''}</h2>
    <div class="big-num">${c.n} は <b>${ctry}</b> の都市</div>${miniMap(c.c)}
    ${note ? `<div class="histnote">📜 ${note}</div>` : ''}<h3>${ctry}の名所</h3>${spots}
    <button class="btn big" data-m="next">つぎへ</button>`);
  log(`${c.n}(${ctry})に到着 ${ok ? '⭕' : '❌'}`);
  await modalWait(); closeModal();
}
async function eventCard(p, ev){
  const parts = [];
  if (ev.m) parts.push(`${ev.m > 0 ? '+' : ''}${money(ev.m).replace('$-', '-$')}`);
  if (ev.p) parts.push(`${ev.p > 0 ? '+' : ''}${ev.p}マス`);
  showModal(`<h2>✨ できごと</h2><div class="big-num" style="font-size:18px;font-weight:600">${ev.t}</div><div class="big-num">${parts.join(' / ') || '…'}</div><button class="btn big" data-m="ok">OK</button>`);
  log(ev.t); await modalWait(); closeModal();
}

// ---------- サイコロ ----------
async function diceSequence(p){
  const L = p.leg, V = G.VEH[L.v], from = G.CITY[L.from], to = G.CITY[L.to], prev = L.prog;
  const body = (faces, msg, btn, prog) => `<h2>${V.icon} ${V.n}で ${from.n} → ${to.n}</h2>
    <div class="bar" style="height:12px"><i style="width:${Math.min(100, prog / L.len * 100)}%;background:var(--gold)"></i></div>
    <div class="note" style="text-align:center">${Math.min(prog, L.len)} / ${L.len}マス</div>
    <div class="dicebox ${faces.rolling ? 'rolling' : ''}" id="dicebox">${faces.list.map(f => `<span>${FACES[f - 1]}</span>`).join('')}</div>
    <div class="big-num">${msg}</div>${btn}`;
  const blank = {list:Array.from({length:V.dice}, () => 6)};
  showModal(body(blank, `サイコロ${V.dice}個をふろう！`, '<button class="btn big" data-m="roll">🎲 ふる！</button>', prev));
  await modalWait();
  const rep = G.travelDay(S, p);
  for (let i = 0; i < 9; i++){
    showModal(body({list:Array.from({length:V.dice}, () => 1 + Math.floor(Math.random() * 6)), rolling:true}, '…', '', prev)); await nap(80);
  }
  const bonus = rep.roll.bonus ? ` (+${rep.roll.bonus} ヒッチハイクボーナス!)` : '';
  showModal(body({list:rep.roll.dice}, `+${rep.roll.total + rep.roll.bonus}マス進む${bonus}`, `<button class="btn big" data-m="ok">${rep.arrived ? '到着！' : 'OK'}</button>`, L.prog));
  await modalWait(); closeModal();
  return rep;
}

// ---------- 1日の流れ ----------
async function humanTravel(p){
  const rep = await diceSequence(p);
  renderAll(); await nap(900);
  if (rep.arrived){
    if (rep.arr.isNew) await arrivalCard(p, rep.arr);
    else toast(`${rep.arr.city.n}に到着！`);
  }
  if (rep.ev) await eventCard(p, rep.ev);
}
async function humanTurn(p){
  renderAll();
  if (p.leg){
    const L = p.leg;
    const a = await ask(`<div class="note">${VEHICON(L.v)} ${G.CITY[L.from].n}→${G.CITY[L.to].n} の途中です。あと${Math.max(0, L.len - L.prog)}マス。</div><button class="btn" data-act="roll">🎲 つづきを進む</button>`);
    await humanTravel(p); return;
  }
  while (true){
    const c = G.CITY[p.city], wage = G.wageNow(p);
    const a = await ask(`<button class="btn" data-act="go">🧳 旅に出る</button><button class="btn sub" data-act="work">💼 ここで働く (+${money(wage)})</button>
      <div class="note">${p.money < 50 ? 'お金がほとんどありません。働くか、歩き・ヒッチハイクなら無料で進めます。' : '働くと1日かかります。同じ町で3日目からは日給が半分になります。'}</div>`);
    if (a === 'work'){
      const r = G.workDay(S, p); log(`${c.n}で働いて ${money(r.wage)}`);
      renderAll();
      showModal(`<h2>💼 ${c.n}で働いた</h2><div class="big-num">+${money(r.wage)}</div><div class="note" style="text-align:center">${G.TIERNAME[c.t]}の日給です。${c.t === 3 ? '大都市は給料が高い！' : c.t === 1 ? '小さな町は給料が安め…' : ''}</div><button class="btn big" data-m="ok">OK</button>`);
      await modalWait(); closeModal();
      if (r.ev) await eventCard(p, r.ev);
      return;
    }
    const dest = await pickDestination(p); if (!dest){ renderAll(); continue; }
    const pick = await pickVehicle(p, dest); if (!pick){ renderAll(); continue; }
    G.startLeg(S, p, pick.e, pick.v); log(`${c.n}→${G.CITY[dest].n} ${G.VEH[pick.v].n}`);
    renderAll();
    await humanTravel(p); return;
  }
}
async function cpuTurn(p){
  renderAll(); setActions('<div class="note">🤖 CPUの番です…</div>');
  await nap(500);
  const from = p.city, rep = G.cpuAct(S, p);
  if (rep.type === 'work'){
    log(`CPUは${G.CITY[from].n}で働いた(+${money(rep.wage)})`); toast(`🤖 CPUは${G.CITY[from].n}で働いた +${money(rep.wage)}`);
    renderAll(); await nap(900);
  } else {
    const d = rep.day, L = d.leg;
    if (rep.type === 'leg') log(`CPU: ${G.CITY[L.from].n}→${G.CITY[L.to].n} ${G.VEH[L.v].n}`);
    toast(`🤖 CPU: ${G.VEH[L.v].icon} ${G.CITY[L.from].n}→${G.CITY[L.to].n}  🎲${d.roll.total + d.roll.bonus}マス${d.arrived ? '・到着' : ''}`, 1800);
    renderAll(); await nap(1300);
    if (d.arrived && rep.quiz !== undefined){ toast(`🤖 CPUは${CN(d.arr.city.c)}のクイズに${rep.quiz ? '正解' : '不正解'}`, 1400); await nap(900); }
    if (d.ev){ toast(`🤖 CPU: ${d.ev.t}`, 1500); await nap(900); }
  }
  renderAll();
}
async function gameLoop(){
  try { await gameLoop2(); } catch (e) { if (e !== 'abort') throw e; }
}
async function gameLoop2(){
  const token = ++ui.token;
  while (!S.over){
    for (const i of [0, 1]){
      const p = S.players[i];
      if (p.done) continue;
      if (token !== ui.token) return;
      if (i === 0) await humanTurn(p); else await cpuTurn(p);
      if (token !== ui.token) return;
    }
    if (G.evalEnd(S)) break;
    S.day++; renderAll();
    toast(`Day ${S.day}`, 700); await nap(500);
  }
  renderAll(); await showResult();
}

// ---------- 結果 ----------
function bestKey(){ return `sgr-best-${S.sc.id}-${S.orderMode ? 'o' : 'f'}`; }
async function showResult(){
  const [me, cpu] = S.players; let best = null;
  if (me.done){ try { const k = bestKey(), old = +localStorage.getItem(k) || 0; best = old; if (!old || me.score < old){ localStorage.setItem(k, me.score); best = me.score; } } catch (e) {} }
  const w = S.winner;
  const head = w === 0 ? '🏆 あなたの勝ち！' : w === 1 ? '🤖 CPUの勝ち…' : '🤝 引き分け';
  const row = p => `<td>${p.done ? p.doneDay + '日' : '—'}</td>`;
  const fogg = S.sc.limit && me.done ? `<div class="histnote">${me.doneDay <= S.sc.limit ? `🎈 ${S.sc.limit}日以内で世界一周！フォッグ氏に勝ったね！` : `${S.sc.limit}日をこえてしまいました。もう一回ちょうせん！`}</div>` : '';
  const stamps = [...new Set(me.visited)].map(c => `<span class="chip me">${CN(c)}</span>`).join('') || '—';
  showModal(`<div class="win">${head}</div>
   <table class="res"><tr><th></th><th>あなた</th><th>CPU</th></tr>
    <tr><td>世界一周の日数</td>${row(me)}${row(cpu)}</tr>
    ${S.orderMode ? `<tr><td>史実順ボーナス</td><td>${me.done ? (me.bonus ? '−' + me.bonus + '日' : 'なし') : '—'}</td><td>${cpu.done ? (cpu.bonus ? '−' + cpu.bonus + '日' : 'なし') : '—'}</td></tr>` : ''}
    <tr><td><b>スコア(日数)</b></td><td><b>${me.done ? me.score : '—'}</b></td><td><b>${cpu.done ? cpu.score : '—'}</b></td></tr>
    <tr><td>のこりのお金</td><td>${money(me.money)}</td><td>${money(cpu.money)}</td></tr>
    <tr><td>めぐった国</td><td>${me.tvis.length}/${S.targets.length}</td><td>${cpu.tvis.length}/${S.targets.length}</td></tr>
    <tr><td>クイズ正解</td><td>${me.quizOK}/${me.quizN}</td><td>${cpu.quizOK}/${cpu.quizN}</td></tr>
    <tr><td>働いた日数</td><td>${me.workDays}日</td><td>${cpu.workDays}日</td></tr></table>
   ${best ? `<div class="note">この設定のあなたの最高記録: <b>${best}日</b></div>` : ''}${fogg}
   ${S.sc.endNote ? `<div class="histnote">📜 ${S.sc.endNote}</div>` : ''}
   <h3>あなたが訪れた国 (スタンプ帳)</h3><div class="chips">${stamps}</div>
   <div class="row2"><button class="btn" data-m="again">もういちど</button><button class="btn sub" data-m="menu">シナリオえらびへ</button></div>`, true);
  const r = await modalWait(); closeModal();
  if (r === 'again') startGame(); else toSetup();
}

// ---------- あそびかた ----------
function rulesHtml(){
  const rows = ['walk','hitch','taxi','train','ship','plane'].map(v => { const V = G.VEH[v]; return `<tr><td>${V.icon} ${V.n}</td><td>${V.dice}個</td><td>${V.cps ? '1マス$' + V.cps + (V.fee ? ' + 空港代$' + V.fee : '') : '無料'}</td><td>${V.note}</td></tr>`; }).join('');
  return `<h2>🌏 あそびかた</h2>
  <p>めあては、<b>決められた国をぜんぶ回って、東京へ戻る</b>こと。<b>かかった日数がすくない人</b>が勝ちです(同じ日数なら、のこりのお金が多い人)。</p>
  <ul style="padding-left:18px;margin:6px 0">
   <li>1日に1回、「旅に出る」か「働く」をえらびます。</li>
   <li>行き先と乗り物をえらび、サイコロをふってマスを進みます。遠いと何日かかかります。</li>
   <li>お金がたりなくなったら、町で<b>働いて</b>稼ぎます。大都市は日給が高く、小さな町は安いよ。同じ町で3日目からは日給が半分に。</li>
   <li>はじめての国に着くと<b>クイズ</b>！正解するとボーナス${money(G.QUIZ_BONUS)}。国の名所や歴史のメモも読めます。</li>
   <li>ときどき「できごと」が起きて、お金や進むマスが変わります。</li>
  </ul>
  <table class="rules"><tr><th>乗り物</th><th>サイコロ</th><th>運賃</th><th>ようす</th></tr>${rows}</table>
  <p class="note">飛行機はハブ空港(★のある大きな空港)をふくむ町どうしで使えます。歩きとヒッチハイクは陸続きの町どうしだけ。船は港のある町どうしです。</p>
  <button class="btn big" data-m="ok">とじる</button>`;
}
async function showRules(){ showModal(rulesHtml(), true); await modalWait(); closeModal(); }

// ---------- セットアップ ----------
function renderSetup(){
  const sc = SCENARIOS.find(s => s.id === cfg.scenario);
  const cards = SCENARIOS.map(s => `<button class="sc ${s.id === cfg.scenario ? 'sel' : ''}" data-sc="${s.id}"><span class="ic">${s.icon}</span><b>${s.title}</b><small>${s.sub}</small>
    <span class="meta"><span class="stars">${stars(s.star).slice(0, 5)}</span><span>${s.random ? '5〜10カ国' : s.order.length + 'カ国'}</span></span></button>`).join('');
  let chips = '', budget = '';
  if (sc.random){
    chips = `<div class="opt"><div class="lab">めぐる国の数</div><div class="seg">${[5, 7, 10].map(n => `<button data-n="${n}" class="${cfg.n === n ? 'on' : ''}">${n}カ国</button>`).join('')}</div></div>`;
  } else {
    chips = `<div class="chips">${sc.order.map((c, i) => `<span class="chip">${cfg.order ? (i + 1) + '. ' : ''}${CN(c)}</span>`).join('')}</div>`;
    budget = `<div class="note">出発時の所持金の目安: <b>${money(G.calcBudget(sc.order))}</b></div>`;
  }
  const best = (() => { try { const v = localStorage.getItem(`sgr-best-${sc.id}-${cfg.order ? 'o' : 'f'}`); return v ? `<div class="note">あなたの最高記録: <b>${v}日</b></div>` : ''; } catch (e) { return ''; } })();
  $('#screen-setup').innerHTML = `<div class="setup">
   <div class="hero"><div class="globe">🌏</div><div><h1>世界一周 すごろく</h1><p>国の場所・名所・歴史をおぼえながら、CPUと日数をきそおう</p></div></div>
   <div class="setup-grid"><div><div class="scgrid">${cards}</div></div>
   <div class="panelbox"><h2>${sc.icon} ${sc.title}</h2><div class="sub">${sc.sub}</div><p style="margin:6px 0">${sc.intro}</p>
    <div class="lab note">${sc.random ? '' : 'めぐる国(' + sc.order.length + 'カ国) → 最後に東京へ戻る'}</div>${chips}${budget}${best}
    <div class="opt"><div class="lab">めぐり方</div><div class="seg"><button data-order="0" class="${!cfg.order ? 'on' : ''}">自由に回る</button>${sc.random ? '' : `<button data-order="1" class="${cfg.order ? 'on' : ''}">史実の順に挑戦</button>`}</div>
     <div class="note">${cfg.order && !sc.random ? '歴史の順番どおりに国へ着くと、日数が25%へります(CPUも順番どおりに回ります)。時間はかかります。' : '好きな順番で回れます。'}</div></div>
    <div class="opt"><div class="lab">CPUの強さ</div><div class="seg"><button data-level="normal" class="${cfg.level === 'normal' ? 'on' : ''}">ふつう</button><button data-level="strong" class="${cfg.level === 'strong' ? 'on' : ''}">つよい</button></div></div>
    <button class="btn big" id="b-start">🧳 旅に出る！</button>
    <div style="text-align:center;margin-top:6px"><button class="linkbtn" id="b-rules2">あそびかたを見る</button></div></div></div></div>`;
}
$('#screen-setup').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.sc){ cfg.scenario = t.dataset.sc; const sc = SCENARIOS.find(s => s.id === cfg.scenario); if (sc.random) cfg.order = false; renderSetup(); }
  else if (t.dataset.n){ cfg.n = +t.dataset.n; renderSetup(); }
  else if (t.dataset.order !== undefined){ cfg.order = t.dataset.order === '1'; renderSetup(); }
  else if (t.dataset.level){ cfg.level = t.dataset.level; renderSetup(); }
  else if (t.id === 'b-start') startGame();
  else if (t.id === 'b-rules2') showRules();
});
function toSetup(){
  ui.token++; ui.sel = null; ui.actRes = null; ui.pickRes = null; ui.picking = false; closeModal(); clearPick(); S = null;
  $('#screen-game').classList.add('hidden'); $('#screen-setup').classList.remove('hidden'); renderSetup(); window.scrollTo(0, 0);
}
function startGame(){
  S = G.newGame({scenario:cfg.scenario, order:cfg.order, level:cfg.level, n:cfg.n}); S.log = [];
  $('#screen-setup').classList.add('hidden'); $('#screen-game').classList.remove('hidden');
  $('#gtitle').textContent = `${S.sc.icon} ${S.sc.title}${S.orderMode ? '(史実順)' : ''}`;
  ui.prevTok = [null, null]; ui.picking = false; ui.actRes = null; ui.mWait = null; ui.sel = null; clearPick();
  view = {x:0, y:0, w:2000}; applyView();
  const t = G.CITY.tokyo; focusOn(t.x - 150, t.y + 20, 700);
  renderAll();
  const sc = S.sc, list = S.targets.map((c, i) => `<span class="chip">${S.orderMode ? (i + 1) + '. ' : ''}${CN(c)}</span>`).join('');
  showModal(`<h2>${sc.icon} ${sc.title}</h2><div class="note">${sc.sub}</div><p>${sc.intro}</p><h3>めぐる国(${S.targets.length}カ国)${S.orderMode ? ' — 史実の順番で' : ' — 好きな順番で'}</h3><div class="chips">${list}</div>
    <p class="note">出発は東京。すべての国を回って東京へ戻ろう。所持金は <b>${money(S.budget)}</b>。${sc.limit ? sc.limit + '日いないに戻れるかな？' : ''}</p><button class="btn big" data-m="go">出発！</button>`);
  modalWait().then(() => { closeModal(); gameLoop(); });
}
$('#b-rules').onclick = () => { if (!ui.mWait) showRules(); };
$('#b-quit').onclick = async () => {
  if (!S || ui.mWait) return;
  showModal('<h2>ゲームをやめますか？</h2><div class="note">いまの旅は、ここで終わります。</div><div class="row2" style="margin-top:12px"><button class="btn sub" data-m="no">つづける</button><button class="btn" data-m="yes">やめる</button></div>');
  const r = await modalWait(); closeModal();
  if (r === 'yes') toSetup();
};

// ---------- 起動 ----------
buildDefs(); buildMap(); setupMapInput(); renderSetup();
