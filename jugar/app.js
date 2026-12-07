/* Golpe Final: screens. Rules live in sim.js (fights) and career.js (world, career); the cage in view.js. */
(function () {
'use strict';
const {ATTR, STYLES, PLANS, Fight, ovr} = SIM;
const C = CAREER, {DIVS, DIV, GYMS, DISC, STAFF, INTENS} = C;
const AN = Object.fromEntries(ATTR);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('es-ES') + ' €';
const kg = n => n.toFixed(1).replace('.', ',') + ' kg';
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const rec = f => `${f.w}-${f.l}${f.d ? '-' + f.d : ''}`;
const KEY = 'golpefinal-manager.v2';
let st = null;
try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); if (st && (st.v !== 2 || !st.f[st.me])) st = null; } catch (e) { st = null; }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const M = () => st.f[st.me];

/* ---------- looks ---------- */
const SKINS = [0xf1c9a5,0xe2b48f,0xc68a5c,0xa8714a,0x8a5a36,0x6b4428];
const SHORTS = [0x2a6fdb,0xffc531,0x1a1a22,0x1f9d74,0x7b3fd1,0xf07a1a,0xf3efe6,0x0e7490];
const HAIRS = [0x1b1310,0x2a1a10,0xc9a15a,0x0c0807,0x6b3b1d];
const hsh = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0;
function look(f) {
  const x = hsh(f.id + f.name), sh = f.me ? 0xe1252f : SHORTS[(x >>> 5) % 8];
  return {skin: SKINS[(x >>> 3) % 6], hair: HAIRS[x % 5], shorts: sh, glove: sh === 0xf3efe6 ? 0x26262c : sh, beard: x % 3 === 0};
}

/* ---------- screens ---------- */
const SCR = ['start', 'new', 'hub', 'pre', 'fight', 'res', 'retired'];
function show(id) { SCR.forEach(s => $(s).hidden = s !== id); window.scrollTo(0, 0); }

function attrRows(f, potMark) {
  return ATTR.map(([k, n]) => { const v = Math.round(f.attr[k]);
    return `<div class="ar"><span>${n}</span><i><b style="width:${v}%"></b>${potMark ? `<u style="left:${Math.min(99, f.pot)}%"></u>` : ''}</i><em>${v}</em></div>`; }).join('');
}
function ageNote(f, date) {
  const a = C.ageOf(f, date == null ? st.date : date), p = DIV[f.div].peak;
  return a <= p - 4 ? 'Joven: mejora rápido' : a <= p ? 'En su mejor momento' : a <= p + 3 ? 'Empieza el declive físico' : 'Veterano: declive claro';
}

/* ---------- start ---------- */
function renderStart() {
  $('contBtn').hidden = !st || st.phase === 'retired';
  $('startNote').textContent = st && st.phase !== 'retired' ? `Carrera guardada: ${M().name}, ${C.rankLbl(C.idxOf(st, st.me))} del ${DIV[M().div].name.toLowerCase()}, ${C.dateLbl(st.date)}.` : '';
  show('start');
}
$('contBtn').onclick = () => renderHub();
$('newBtn').onclick = () => { W = C.newWorld(); newTab = 'create'; renderNew(); show('new'); };

/* ---------- new career ---------- */
let W = null, newTab = 'create', pickDiv = 2, pickId = null;
function renderNew() {
  document.querySelectorAll('#newTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === newTab));
  $('createBox').hidden = newTab !== 'create'; $('pickBox').hidden = newTab !== 'pick';
  if (newTab === 'pick') renderPick();
  $('overwrite').hidden = !st || st.phase === 'retired';
}
$('newTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; newTab = b.dataset.t; renderNew(); };
$('cCountry').innerHTML = C.COUNTRIES.map(c => `<option>${c}</option>`).join('');
$('cStyle').innerHTML = Object.keys(STYLES).map(s => `<option>${s}</option>`).join('');
$('cDiv').innerHTML = DIVS.map(d => `<option value="${d.id}" ${d.id === 'ligero' ? 'selected' : ''}>${d.name} (${d.kg} kg)</option>`).join('');
const STYLE_TXT = {'Boxeador':'Manos rápidas y buena defensa. Flojo en el suelo.', 'Kickboxer':'Patadas y distancia. Flojo en el suelo.', 'Luchador':'Derribos, control y cardio. Flojo de pie.',
  'Jiu-jitsu':'Sumisiones. Flojo de pie.', 'Completo':'Sin puntos débiles claros, sin un arma letal.', 'Pegador':'Mucha pegada y mandíbula. Poco cardio y defensa.'};
const styleNote = () => $('cStyleTxt').textContent = STYLE_TXT[$('cStyle').value];
$('cStyle').onchange = styleNote; styleNote();
$('createBox').onsubmit = e => {
  e.preventDefault();
  const name = $('cName').value.trim().slice(0, 30);
  if (!name) { $('cName').focus(); $('cErr').textContent = 'Ponle un nombre a tu luchador.'; return; }
  st = W; C.createFighter(st, {name, nick: $('cNick').value.trim().slice(0, 24), country: $('cCountry').value, style: $('cStyle').value, div: $('cDiv').value});
  persist(); renderHub();
};
function renderPick() {
  $('divTabs').innerHTML = DIVS.map((d, i) => `<button class="tab" data-d="${i}" aria-pressed="${i === pickDiv}">${d.name} <small>${d.kg} kg</small></button>`).join('');
  const L = W.div[DIVS[pickDiv].id];
  if (!pickId || W.f[pickId].div !== DIVS[pickDiv].id) pickId = L[8];
  $('rosterBody').innerHTML = L.map((id, i) => { const f = W.f[id];
    return `<tr class="${id === pickId ? 'sel' : ''} ${i === 0 ? 'champ' : ''}" data-id="${id}" tabindex="0"><td>${i === 0 ? 'C' : i <= 15 ? i : '–'}</td><td><b>${esc(f.name)}</b>${f.nick ? `<small>"${esc(f.nick)}"</small>` : ''}</td><td>${f.style}</td><td class="n">${C.ageOf(f, 0)}</td><td class="n">${rec(f)}</td><td class="n"><span class="ov">${ovr(f)}</span></td></tr>`; }).join('');
  const f = W.f[pickId], i = L.indexOf(pickId);
  $('pickName').textContent = f.name;
  $('pickInfo').textContent = `${C.rankLbl(i)} · ${f.style} · ${f.country} · ${C.ageOf(f, 0)} años · ${kg(f.walk)} fuera de campamento`;
  $('pickAttrs').innerHTML = attrRows(f, true);
  $('pickAge').textContent = ageNote(f, 0) + `. Potencial: ${f.pot}.`;
  $('pickChamp').hidden = i !== 0; $('chooseBtn').disabled = i === 0;
}
$('divTabs').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; pickDiv = +b.dataset.d; pickId = null; renderPick(); };
const pickRow = e => { const r = e.target.closest('tr[data-id]'); if (!r) return; pickId = r.dataset.id; renderPick(); };
$('rosterBody').onclick = pickRow;
$('rosterBody').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickRow(e); } };
$('chooseBtn').onclick = () => { st = W; C.pickFighter(st, pickId); persist(); renderHub(); };
$('newBack').onclick = renderStart;

/* ---------- hub ---------- */
let hubTab = 'rank', setup = null, wiShown = false;
function renderHub() {
  if (st.phase === 'retired') return renderRetired();
  const m = M(), i = C.idxOf(st, m.id), age = C.ageMe(st), d = DIV[m.div];
  $('hDate').textContent = C.dateLbl(st.date);
  $('hName').textContent = m.name + (m.nick ? ` "${m.nick}"` : '');
  $('hInfo').textContent = `${C.rankLbl(i)} · ${d.name} · ${rec(m)} · ${age} años · ${m.style}`;
  $('hMoney').textContent = eur(st.money);
  $('hOvr').textContent = ovr(m);
  $('hAttrs').innerHTML = attrRows(m, true);
  $('hAge').textContent = ageNote(m);
  const inCamp = st.camp && (st.phase === 'camp' || st.phase === 'fightweek');
  $('hWeight').textContent = inCamp ? `${kg(st.camp.cw)} en campamento (límite ${d.kg} kg)` : `${kg(m.walk)} fuera de campamento (límite ${d.kg} kg)`;
  $('fatBar').style.width = st.fat + '%'; $('fatBar').className = st.fat >= 65 ? 'hot' : st.fat >= 40 ? 'warm' : '';
  $('fatTxt').textContent = `Cansancio: ${st.fat < 30 ? 'fresco' : st.fat < 55 ? 'cansado' : st.fat < 75 ? 'muy cansado' : 'agotado'} (${Math.round(st.fat)})${st.inj > 0 ? ' · lesión leve' : ''}`;
  $('wearBar').style.width = m.wear + '%';
  $('wearTxt').textContent = `Desgaste de la carrera: ${Math.round(m.wear)}/100`;
  $('beltMark').hidden = i !== 0;
  renderPhase(); renderTab();
  show('hub');
}
function renderTab() {
  document.querySelectorAll('#hubTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === hubTab));
  const m = M(), L = st.div[m.div], el = $('tabBody');
  if (hubTab === 'rank') {
    const opp = st.camp && st.camp.opp;
    const rows = L.slice(0, 16).map((id, i) => [id, i]); const mi = L.indexOf(m.id); if (mi > 15) rows.push([m.id, mi]);
    el.innerHTML = `<p class="mute small">${DIV[m.div].name} · ${DIV[m.div].kg} kg</p><ol class="rank">${rows.map(([id, i]) => { const f = st.f[id];
      return `<li class="${id === m.id ? 'me' : ''} ${id === opp ? 'op' : ''}"><span>${i === 0 ? 'C' : i <= 15 ? i : '–'}</span><b>${esc(f.name)}</b><small>${C.ageOf(f, st.date)} a · ${rec(f)}</small></li>`; }).join('')}</ol>`;
  } else if (hubTab === 'news') el.innerHTML = `<ul class="news">${st.news.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
  else if (hubTab === 'hist') el.innerHTML = st.hist.length ? `<ul class="hist">${st.hist.map(h => `<li><span class="${h.res}">${h.res}</span><div><b>${esc(h.opp)}</b><small>${esc(h.how)} · ${C.dateLbl(h.date)}${h.title ? ' · título' : ''} · ${eur(h.net)}</small></div></li>`).join('')}</ul>` : '<p class="mute">Aún no has peleado.</p>';
  else el.innerHTML = `<dl class="fin"><dt>Dinero</dt><dd>${eur(st.money)}</dd><dt>Ganado en peleas</dt><dd>${eur(st.earned)}</dd><dt>Gastos de vida</dt><dd>${eur(C.LIVING)} al mes</dd><dt>Mánager</dt><dd>10 % de cada bolsa</dd></dl>
    <p class="mute small">Bolsas según tu puesto: sin ranking 10.000 € (+10.000 € si ganas); top 15: 25.000 €; top 10: 50.000 €; top 5: 100.000 €; pelea por el título: 300.000 €; campeón: 500.000 € o más.</p>`;
}
$('hubTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; hubTab = b.dataset.t; renderTab(); };
$('homeBtn').onclick = renderStart;

function oppLine(f) { const i = C.idxOf(st, f.id); return `${C.rankLbl(i)} · ${f.style} · ${f.country} · ${C.ageOf(f, st.date)} años · ${rec(f)} (${f.ko} KO, ${f.sub} sum.)`; }
function renderPhase() {
  const el = $('phase'), m = M(), ph = st.phase;
  if (ph === 'offer') {
    const can = C.canDecline(st), mi = C.idxOf(st, m.id), di = DIVS.findIndex(d => d.id === m.div);
    el.innerHTML = `<h3>${st.offers.length ? (can ? 'Ofertas de la liga' : 'La liga te ha buscado rival') : 'La liga busca rival'}</h3>
      ${st.offers.length ? '' : '<p class="mute">Ahora mismo no hay rival disponible.</p><button class="big" data-act="wait">Esperar unas semanas</button>'}
      ${st.offers.map((o, k) => { const f = st.f[o.opp];
        return `<article class="offer ${o.title ? 'tt' : ''}"><div class="who"><span class="sw" style="background:#${look(f).shorts.toString(16).padStart(6, '0')}"></span><div>${o.title ? '<p class="nk">Pelea por el cinturón · 5 rounds</p>' : ''}<h2>${esc(f.name)}</h2><p class="mute">${oppLine(f)}</p><p class="mute">${kg(f.walk)} fuera de campamento · tú ${kg(m.walk)}</p></div></div>
          <p>Bolsa: <b>${eur(o.show)}</b> + <b>${eur(o.win)}</b> si ganas · Pelea en ${C.dateLbl(st.date + o.weeks)} (${o.weeks} semanas de campamento)</p>
          <button class="big" data-act="accept" data-k="${k}">Aceptar</button></article>`; }).join('')}
      ${st.offers.length ? (can ? '<button class="ghost" data-act="decline">Rechazar y esperar otras ofertas</button>' : '<p class="mute small">Hasta que entres en el top 5 no puedes elegir rival: peleas contra quien te ponga la liga.</p>') : ''}
      <details class="more"><summary>Cambiar de división o retirarse</summary>
        <p class="small mute">Subir: tus rivales serán más grandes que tú (menos pegada, lucha y mandíbula en comparación). Bajar: el corte de peso será muy duro hasta que tu cuerpo se adapte. ${mi <= 5 ? 'Entrarías en el top 10.' : 'Entrarías al final del ranking.'}</p>
        <div class="acts">${di < DIVS.length - 1 ? `<button class="ghost" data-act="up">Subir a ${DIVS[di + 1].name.toLowerCase()}</button>` : ''}${di > 0 ? `<button class="ghost" data-act="down">Bajar a ${DIVS[di - 1].name.toLowerCase()}</button>` : ''}<button class="ghost" data-act="retire">Retirarme</button></div></details>`;
  } else if (ph === 'recovery') {
    const wk = st.recoverUntil - st.date;
    el.innerHTML = `<h3>Recuperación</h3><p>Descanso médico y vuelta a tu peso normal hasta ${C.dateLbl(st.recoverUntil)} (${wk} semanas). Durante ese tiempo el resto de la división sigue peleando.</p><button class="big" data-act="recover">Avanzar hasta estar listo</button>`;
  } else if (ph === 'setup') {
    const c = st.camp, f = st.f[c.opp];
    if (!setup) setup = {gym: 'barrio', coaches: [], nutri: false, fisio: false, analista: false};
    const cost = C.campCost(setup);
    el.innerHTML = `<h3>Preparar el campamento</h3><p>Contra <b>${esc(f.name)}</b> en ${C.dateLbl(c.fightDate)}${c.title ? ' · por el título' : ''}. Tienes <b>${eur(st.money)}</b>.</p>
      <p class="lbl">Gimnasio</p><div class="opts">${GYMS.map(g => `<button class="opt" data-gym="${g.id}" aria-pressed="${setup.gym === g.id}"><b>${g.name}</b><span>${g.cost ? eur(g.cost) : 'Gratis'} · ${g.desc}</span></button>`).join('')}</div>
      <p class="lbl">Entrenadores especialistas (${eur(STAFF.coach.cost)} cada uno)</p><div class="opts">${Object.entries(DISC).filter(([, d]) => d.coach).map(([k, d]) => `<button class="opt" data-coach="${k}" aria-pressed="${setup.coaches.includes(k)}"><b>${d.name}</b><span>+30 % de mejora</span></button>`).join('')}</div>
      <p class="lbl">Equipo</p><div class="opts">${['nutri', 'fisio', 'analista'].map(k => `<button class="opt" data-staff="${k}" aria-pressed="${setup[k]}"><b>${STAFF[k].name} · ${eur(STAFF[k].cost)}</b><span>${STAFF[k].desc}</span></button>`).join('')}</div>
      <div class="acts"><button class="big" data-act="start" ${cost > st.money ? 'disabled' : ''}>Empezar campamento · ${eur(cost)}</button>${cost > st.money ? '<span class="warn">No te llega el dinero.</span>' : ''}</div>`;
  } else if (ph === 'camp') {
    const c = st.camp, f = st.f[c.opp], s = c.setup, left = c.blocks - c.done, d = DIV[m.div];
    const t = DISC[st.sel], I = INTENS[st.inten];
    el.innerHTML = `<h3>Campamento contra ${esc(f.name)}</h3>
      <div class="weeks">${Array.from({length: c.blocks}, (_, i) => `<span class="${i < c.done ? 'done' : i === c.done ? 'now' : ''}"></span>`).join('')}</div>
      <p class="mute">Quedan ${left * 2} semanas · pelea en ${C.dateLbl(c.fightDate)} · ${GYMS.find(g => g.id === s.gym).name}${s.coaches.length ? ' · entrenadores: ' + s.coaches.map(k => DISC[k].name.toLowerCase()).join(', ') : ''}</p>
      <p>Peso: <b>${kg(c.cw)}</b> (empezaste en ${kg(c.startW)}; límite ${d.kg} kg). Lo que falte se corta deshidratándote la última semana.</p>
      <p class="lbl">Qué entrenar estas 2 semanas</p>
      <div class="opts">${Object.entries(DISC).map(([k, dd]) => `<button class="opt" data-disc="${k}" aria-pressed="${st.sel === k}"><b>${dd.name}${s.coaches.includes(k) ? ' ★' : ''}</b><span>${k === 'estudio' ? `Informe del rival: ${c.scout}/3` : k === 'descanso' ? 'Baja el cansancio' : Object.keys(dd.gain).map(a => AN[a]).join(', ')}</span></button>`).join('')}</div>
      <p class="lbl">Intensidad</p>
      <div class="seg">${Object.entries(INTENS).map(([k, x]) => `<button data-int="${k}" aria-pressed="${st.inten === k}">${x.name}</button>`).join('')}</div>
      <p class="mute small">${st.inj > 0 ? 'Tienes una lesión leve: solo puedes descansar o estudiar al rival.' : t.fat > 10 ? `Suave mejora poco y casi no cansa. Duro mejora más, cansa mucho, desgasta y puede lesionarte${s.fisio ? ' (el fisio reduce el riesgo)' : ''}.` : ''}</p>
      ${window.ADS && ADS.canReward() && !c.sponsor ? '<button class="ghost spon" data-act="sponsor">Patrocinador: mira un vídeo y cobra 5.000 €</button>' : ''}
      <button class="big" data-act="train">Entrenar 2 semanas: ${t.name}${t.fat > 10 && !st.inj ? ' · ' + I.name.toLowerCase() : ''}</button>
      <ul class="log">${c.log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
      <h3 style="margin-top:16px">Informe del rival</h3>${scoutHTML(C.scoutInfo(st), f)}`;
  } else if (ph === 'fightweek') {
    const c = st.camp, f = st.f[c.opp];
    el.innerHTML = `<h3>Semana de la pelea</h3><p>Se acabó el campamento. Toca el pesaje: tienes que dar ${DIV[m.div].kg} kg. Ahora pesas ${kg(c.cw)}.</p><button class="big" data-act="weigh">Ir al pesaje</button>`;
  }
}
$('phase').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.act;
  if (b.dataset.gym) { setup.gym = b.dataset.gym; return renderPhase(); }
  if (b.dataset.coach) { const k = b.dataset.coach, i = setup.coaches.indexOf(k); if (i >= 0) setup.coaches.splice(i, 1); else setup.coaches.push(k); return renderPhase(); }
  if (b.dataset.staff) { setup[b.dataset.staff] = !setup[b.dataset.staff]; return renderPhase(); }
  if (b.dataset.disc) { st.sel = b.dataset.disc; return renderPhase(); }
  if (b.dataset.int) { st.inten = b.dataset.int; return renderPhase(); }
  if (a === 'accept') { C.acceptOffer(st, +b.dataset.k); setup = null; }
  else if (a === 'decline') C.declineOffers(st);
  else if (a === 'wait') C.waitOffers(st);
  else if (a === 'recover') C.finishRecovery(st);
  else if (a === 'start') { if (!C.startCamp(st, setup)) return; setup = null; }
  else if (a === 'train') C.trainBlock(st, st.sel, st.inten);
  else if (a === 'sponsor') { b.disabled = true; ADS.reward().then(ok => { if (ok && st.camp) { st.camp.sponsor = true; st.money += 5000; st.news.unshift(`${C.dateLbl(st.date)}: Un patrocinador te paga 5.000 €.`); } persist(); renderHub(); }); return; }
  else if (a === 'weigh') { if (!st.camp.wi) C.weighIn(st); persist(); return renderPre(); }
  else if (a === 'up' || a === 'down') C.changeDivision(st, a === 'up' ? 1 : -1);
  else if (a === 'retire') { if (b.dataset.ok) C.retire(st); else { b.dataset.ok = 1; b.textContent = 'Confirmar: retirarme para siempre'; return; } }
  else return;
  persist(); renderHub();
};

function scoutHTML(info, f) {
  const lv = info.lvl;
  const rows = info.attrs.map(a => {
    const val = a.v != null ? `<i><b style="width:${a.v}%"></b></i><em>${a.v}</em>` : a.range ? `<i><b class="rg" style="left:${a.range[0]}%;width:${a.range[1] - a.range[0]}%"></b></i><em>${a.range[0]}-${a.range[1]}</em>` : `<i class="unk"></i><em>${a.word || '?'}</em>`;
    return `<div class="ar">${`<span>${a.n}</span>`}${val}</div>`; }).join('');
  const last = info.last.slice(0, 3).map(x => `${x.res === 'V' ? 'Ganó' : 'Perdió'} contra ${esc(x.opp)} por ${x.m === 'KO' ? 'KO' : x.m === 'SUM' ? 'sumisión' : 'decisión'}`).join(' · ');
  return `<p class="mute small">${lv === 0 ? 'Solo sabes lo público. Dedica semanas a «Estudiar al rival» para saber más.' : lv === 1 ? 'Informe básico: cómo es en cada faceta.' : lv === 2 ? 'Buen informe: sus números aproximados y cómo suele pelear.' : 'Informe completo.'}</p>
    <p class="small">${oppLine(f)}${last ? '<br>Últimas peleas: ' + last : ''}</p>${rows}${info.notes.length ? `<ul class="notes">${info.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}`;
}

/* ---------- pre-fight: weigh-in and plan ---------- */
let plan = 'equilibrado';
function renderPre() {
  const m = M(), c = st.camp, f = st.f[c.opp], wi = c.wi, d = DIV[m.div];
  $('preTitle').textContent = `${m.name} vs ${f.name}`;
  const wl = (n, x, mine) => `<tr><th>${esc(n)}</th><td class="n">${kg(x.from)}</td><td class="n">${kg(x.kg)}</td><td>${x.miss ? '<b class="warn">No da el peso</b>' : x.cut > 6 ? 'Corte duro' : x.cut > 3 ? 'Corte normal' : 'Corte fácil'}${x.pen > .5 ? ` · −${x.pen.toFixed(1)} cardio` : ''}</td></tr>`;
  const sz = m.walk - f.walk;
  $('weighBox').innerHTML = `<table><thead><tr><th></th><th class="n">Antes</th><th class="n">Báscula</th><th>Cómo llega</th></tr></thead><tbody>${wl(m.name, wi.me)}${wl(f.name, wi.op)}</tbody></table>
    <p class="small mute">Límite ${d.kg} kg. ${wi.me.miss ? 'Has fallado el peso: pierdes el 20 % de tu bolsa y llegas más débil. ' : ''}${Math.abs(sz) > 2 ? `Fuera de campamento ${sz > 0 ? 'eres' : 'es'} ${Math.abs(sz).toFixed(1).replace('.', ',')} kg más grande${sz > 0 ? ' que él' : ' que tú'}: eso pesa en la pegada, la lucha y la mandíbula.` : 'Sois de tamaño parecido.'}</p>`;
  $('preScout').innerHTML = scoutHTML(C.scoutInfo(st), f);
  const mod = SIM.fightMod(st.fat, st.inj > 0);
  $('preState').textContent = `Tu estado: ${mod >= 0 ? 'fresco' : 'cansado'} (${mod >= 0 ? '+' : ''}${mod.toFixed(1)} en todo)${st.inj > 0 ? ', con una lesión leve' : ''}.`;
  renderPlans($('prePlans'), plan);
  show('pre');
}
function renderPlans(el, sel) {
  el.innerHTML = Object.entries(PLANS).map(([k, p]) => `<button class="opt" data-p="${k}" aria-pressed="${k === sel}"><b>${p.name}</b><span>${p.desc}</span></button>`).join('');
}
$('prePlans').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; plan = b.dataset.p; renderPlans($('prePlans'), plan); };
$('startFight').onclick = () => startFight();

/* ---------- the fight ---------- */
let FT = null, timer = null, spd = 1, cornerOpen = false;
function startFight() {
  const m = M(), o = st.f[st.camp.opp];
  FT = new Fight(m, o, C.fightOpts(st, plan));
  $('fA').textContent = m.name; $('fB').textContent = o.name;
  $('feed').innerHTML = ''; feed({k: 'intro', text: `${st.camp.title ? 'Pelea por el título. ' : ''}${m.name} (${rec(m)}) contra ${o.name} (${rec(o)}). ¡Empieza la pelea!`}, '');
  $('corner').hidden = true; cornerOpen = false;
  show('fight');
  VIEW.boot('stage'); VIEW.setup(look(m), look(o), $('reduceFx').checked); VIEW.speed(spd);
  setTimeout(() => VIEW.refresh(), 60);
  hud(); schedule();
}
function schedule() { clearTimeout(timer); timer = setTimeout(tick, 1150 / spd); }
const IMPORTANT = new Set(['kd', 'ko', 'subwin', 'decision', 'bell', 'td', 'sub']);
function feed(e, stamp) {
  if ((e.k === 'idle' || e.k === 'ctrl') && Math.random() < .55) return;
  const li = document.createElement('li');
  if (IMPORTANT.has(e.k) || e.big) li.className = 'hl';
  if (e.by === 0 && (e.hit || e.k === 'ko' || e.k === 'subwin' || e.k === 'kd')) li.classList.add('mine');
  li.innerHTML = `<time>${stamp}</time>${esc(e.text)}`;
  const ul = $('feed'); ul.prepend(li); while (ul.children.length > 60) ul.lastChild.remove();
}
function hud() {
  const [a, b] = FT.f;
  $('hpA').style.width = a.hp + '%'; $('hpB').style.width = b.hp + '%';
  $('stA').style.width = a.stam + '%'; $('stB').style.width = b.stam + '%';
  $('fRound').textContent = `Round ${FT.round}/${FT.rounds}`;
  $('fClock').textContent = mmss(Math.max(0, 300 - FT.t));
  $('fStats').textContent = `Golpes ${a.tot.sig}–${b.tot.sig} · Derribos ${a.tot.td}–${b.tot.td} · Control ${mmss(a.tot.ctrl)}–${mmss(b.tot.ctrl)} · Plan: ${PLANS[a.plan].name.toLowerCase()}`;
}
function tick() {
  if (cornerOpen || !FT || FT.done) return;
  const stamp = `R${FT.round} ${mmss(FT.t + 10)}`;
  const ev = FT.step();
  ev.forEach((e, i) => setTimeout(() => VIEW.play(e), i * 330 / spd));
  ev.forEach(e => feed(e, stamp)); hud();
  if (FT.done) { setTimeout(showResult, 2800 / spd); return; }
  if (ev.some(e => e.k === 'bell')) { setTimeout(openCorner, 600 / spd); return; }
  schedule();
}
function openCorner() {
  cornerOpen = true; const [a, b] = FT.f, last = FT.cards[FT.cards.length - 1], won = last.filter(c => c[0] > c[1]).length >= 2;
  const obs = [won ? 'Tu esquina cree que has ganado el round.' : 'Tu esquina cree que has perdido el round.'];
  if (a.hp < 45) obs.push('Estás tocado.'); if (a.stam < 45) obs.push('Vas justo de cardio.');
  if (b.hp < 45) obs.push('El rival está tocado.'); if (b.stam < 45) obs.push('El rival está cansado.');
  $('cTitle').textContent = `Esquina · fin del round ${FT.round - 1}`;
  $('cScore').textContent = obs.join(' ');
  $('cTip').textContent = `Golpes ${a.tot.sig}–${b.tot.sig} · Derribos ${a.tot.td}–${b.tot.td} · Control ${mmss(a.tot.ctrl)}–${mmss(b.tot.ctrl)}`;
  renderPlans($('cPlans'), FT.f[0].plan);
  $('corner').hidden = false;
}
$('cPlans').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; FT.f[0].plan = b.dataset.p; renderPlans($('cPlans'), FT.f[0].plan); };
$('cGo').onclick = () => { $('corner').hidden = true; cornerOpen = false; feed({k: 'bell', text: `¡Empieza el round ${FT.round}!`}, ''); schedule(); };
$('speeds').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; spd = +b.dataset.s; VIEW.speed(spd); document.querySelectorAll('#speeds button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
$('skipBtn').onclick = () => {
  if (!FT || FT.done) return; clearTimeout(timer); $('corner').hidden = true; cornerOpen = false;
  while (!FT.done) { const stamp = `R${FT.round} ${mmss(FT.t + 10)}`; for (const e of FT.step()) if (IMPORTANT.has(e.k) && e.k !== 'bell') feed(e, stamp); }
  showResult();
};

/* ---------- result ---------- */
let resShown = false;
function showResult() {
  if (resShown || !FT || !st.camp) return; resShown = true;
  const r = FT.result, m = M(), o = st.f[st.camp.opp], win = r.winner === 0, draw = r.winner < 0, [a, b] = FT.f;
  const title = st.camp.title, wasChamp = C.idxOf(st, m.id) === 0;
  const money = C.finishFight(st, FT); persist();
  $('rTitle').textContent = draw ? 'EMPATE' : win ? (title && !wasChamp ? '¡NUEVO CAMPEÓN!' : '¡VICTORIA!') : 'DERROTA';
  $('rTitle').className = draw ? '' : win ? 'win' : 'loss';
  $('rBelt').hidden = !(win && title);
  $('rHow').textContent = draw ? 'Los jueces no se ponen de acuerdo' : `${win ? m.name : o.name} gana por ${r.method === 'KO' ? 'KO/TKO' : r.method === 'SUM' ? 'sumisión' : r.kind.toLowerCase()}${r.method !== 'DEC' ? ` en el round ${r.round} (${mmss(r.time)})` : ''}`;
  $('rCards').textContent = r.scores ? 'Tarjetas: ' + r.scores.map(([x, y]) => `${x}-${y}`).join(' · ') : '';
  const row = (n, x, y) => `<tr><td class="n">${x}</td><th>${n}</th><td>${y}</td></tr>`;
  $('rStats').innerHTML = `<tr><td class="n"><b>${esc(m.name)}</b></td><th></th><td><b>${esc(o.name)}</b></td></tr>` +
    row('Golpes significativos', `${a.tot.sig}/${a.tot.sigAtt}`, `${b.tot.sig}/${b.tot.sigAtt}`) + row('Derribos', `${a.tot.td}/${a.tot.tdAtt}`, `${b.tot.td}/${b.tot.tdAtt}`) +
    row('Caídas a la lona', a.tot.kd, b.tot.kd) + row('Intentos de sumisión', a.tot.subAtt, b.tot.subAtt) + row('Control en el suelo', mmss(a.tot.ctrl), mmss(b.tot.ctrl));
  $('rMoney').innerHTML = `Bolsa ${eur(money.pay)}${money.bonus ? ` + bonus por actuación de la noche ${eur(money.bonus)}` : ''}${money.fine ? ` − multa por no dar el peso ${eur(money.fine)}` : ''} − 10 % del mánager = <b>${eur(money.net)}</b>.<br>${C.idxOf(st, m.id) > 15 ? `Sigues sin ranking en el ${DIV[m.div].name.toLowerCase()}.` : `Ahora eres ${C.rankLbl(C.idxOf(st, m.id)).toLowerCase()} del ${DIV[m.div].name.toLowerCase()}.`} Baja médica: ${money.rec} semanas.${money.exp.length ? ` La experiencia te hace mejorar en ${[...new Set(money.exp)].map(k => AN[k].toLowerCase()).join(', ')}.` : ''}`;
  show('res');
}
$('rNext').onclick = () => { FT = null; resShown = false; renderHub(); if (window.ADS) ADS.afterFight(); };

/* ---------- retirement ---------- */
function renderRetired() {
  const m = M(), best = st.hist.length ? '' : '';
  $('retWhy').textContent = st.retireWhy || '';
  $('retName').textContent = m.name;
  $('retSum').innerHTML = `<div><b>${rec(m)}</b><span>récord (${m.ko} KO, ${m.sub} sumisiones)</span></div><div><b>${st.titles}</b><span>${st.titles === 1 ? 'título ganado' : 'títulos ganados'}</span></div><div><b>${st.defenses}</b><span>defensas en el último reinado</span></div><div><b>${C.ageMe(st)}</b><span>años al retirarse</span></div><div><b>${eur(st.earned)}</b><span>ganado en peleas</span></div><div><b>${C.yearOf(st.date)}</b><span>año de la retirada</span></div>`;
  show('retired');
}
$('retNew').onclick = () => { W = C.newWorld(); newTab = 'create'; renderNew(); show('new'); };

document.addEventListener('visibilitychange', () => { if (document.hidden && FT && !FT.done && !cornerOpen) clearTimeout(timer); else if (!document.hidden && FT && !FT.done && !cornerOpen && !$('fight').hidden) schedule(); });
if (st && st.phase === 'retired') renderRetired(); else renderStart();
})();
