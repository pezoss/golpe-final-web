/* Golpe Final: screens. Rules live in sim.js (fights) and career.js (world, career); the cage in view.js. */
(function () {
'use strict';
const {ATTR, STYLES, PLANS, Fight, ovr} = SIM;
const C = CAREER, {DIVS, DIV, ORGS, ORG, GYMS, DISC, STAFF, INTENS, AGENTS, PROPS, CARS} = C;
const AN = Object.fromEntries(ATTR);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('es-ES') + ' €';
const kg = n => n.toFixed(1).replace('.', ',') + ' kg';
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const rec = f => `${f.w}-${f.l}${f.d ? '-' + f.d : ''}`;
const KEY = 'golpefinal-manager.v2';
let st = null;
try { st = C.migrate(JSON.parse(localStorage.getItem(KEY) || 'null')); if (st && !(st.me ? st.f[st.me] : st.mode === 'coach' || st.phase === 'retired')) st = null; } catch (e) { st = null; }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
const M = () => st.f[st.me];
const coachMode = () => st && st.mode === 'coach';

/* ---------- looks ---------- */
const SKINS = [0xf1c9a5,0xe2b48f,0xc68a5c,0xa8714a,0x8a5a36,0x6b4428];
const SHORTS = [0x2a6fdb,0xffc531,0x1a1a22,0x1f9d74,0x7b3fd1,0xf07a1a,0xf3efe6,0x0e7490];
const HAIRS = [0x1b1310,0x2a1a10,0xc9a15a,0x0c0807,0x6b3b1d];
const hsh = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0;
function look(f) {
  const x = hsh(f.id + f.name), sh = f.me ? 0xe1252f : SHORTS[(x >>> 5) % 8];
  return {skin: SKINS[(x >>> 3) % 6], hair: HAIRS[x % 5], shorts: sh, glove: sh === 0xf3efe6 ? 0x26262c : sh, beard: x % 3 === 0};
}
const bodyLbl = f => `${C.cmLbl(f.cm)} · ${f.reach} cm de envergadura`;

/* ---------- screens ---------- */
const SCR = ['start', 'new', 'hub', 'pre', 'fight', 'res', 'retired', 'coachsel'];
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
  const live = st && !C.halted(st) || (st && st.phase === 'coachpick');
  $('contBtn').hidden = !live;
  $('startNote').textContent = !live ? '' : st.phase === 'coachpick' ? `Carrera de entrenador guardada: eligiendo luchador, ${C.dateLbl(st.date)}.` :
    `${coachMode() ? 'Entrenando a ' : 'Carrera guardada: '}${M().name}, ${C.rankLbl(C.idxOf(st, st.me), M().org).toLowerCase()} del ${DIV[M().div].name.toLowerCase()} de ${ORG[M().org].name}, ${C.dateLbl(st.date)}.`;
  show('start');
}
$('contBtn').onclick = () => renderHub();
$('newBtn').onclick = () => { W = C.newWorld(); newTab = 'create'; renderNew(); show('new'); };

/* ---------- new career ---------- */
let W = null, newTab = 'create', pickOrg = 3, pickDiv = 2, pickId = null;
function renderNew() {
  document.querySelectorAll('#newTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === newTab));
  $('createBox').hidden = newTab !== 'create'; $('pickBox').hidden = newTab !== 'pick';
  if (newTab === 'pick') renderPick();
  $('overwrite').hidden = !st || C.halted(st) && st.phase !== 'coachpick';
}
$('newTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; newTab = b.dataset.t; renderNew(); };
$('cCountry').innerHTML = C.COUNTRIES.map(c => `<option>${c}</option>`).join('');
$('cStyle').innerHTML = Object.keys(STYLES).map(s => `<option>${s}</option>`).join('');
$('cDiv').innerHTML = DIVS.map(d => `<option value="${d.id}" ${d.id === 'ligero' ? 'selected' : ''}>${d.name} (${d.kg} kg)</option>`).join('');
const STYLE_TXT = {'Boxeador':'Manos rápidas y buena defensa. Flojo en el suelo.', 'Kickboxer':'Patadas y distancia. Flojo en el suelo.', 'Luchador':'Derribos, control y cardio. Flojo de pie.',
  'Jiu-jitsu':'Sumisiones. Flojo de pie.', 'Completo':'Sin puntos débiles claros, sin un arma letal.', 'Pegador':'Mucha pegada y mandíbula. Poco cardio y defensa.'};
const styleNote = () => $('cStyleTxt').textContent = STYLE_TXT[$('cStyle').value];
/* only heights that make sense for the division's weight */
function heightOpts() {
  const d = $('cDiv').value, [lo, hi] = C.heightRange(d), mid = Math.round((DIV[d].h[0] + DIV[d].h[1]) / 2);
  const sel = Math.min(hi, Math.max(lo, mid));
  let h = ''; for (let c = lo; c <= hi; c++) h += `<option value="${c}" ${c === sel ? 'selected' : ''}>${C.cmLbl(c)}</option>`;
  $('cCm').innerHTML = h; bodyNote();
}
function bodyNote() {
  const d = $('cDiv').value, c = +$('cCm').value, mid = (DIV[d].h[0] + DIV[d].h[1]) / 2, walk = DIV[d].kg * 1.09;
  $('cBody').textContent = `Unos ${Math.round(walk)} kg fuera de campamento. ${c > mid + 4 ? 'Alto para la división: más alcance de brazos, pero más fácil de derribar.' : c < mid - 4 ? 'Bajo para la división: menos alcance, pero más difícil de derribar y más fácil derribar.' : 'Altura normal para la división.'} La envergadura se sabrá al empezar (suele ser algo más que la altura).`;
}
$('cStyle').onchange = styleNote; styleNote();
$('cDiv').onchange = heightOpts; $('cCm').onchange = bodyNote; heightOpts();
$('createBox').onsubmit = e => {
  e.preventDefault();
  const name = $('cName').value.trim().slice(0, 30);
  if (!name) { $('cName').focus(); $('cErr').textContent = 'Ponle un nombre a tu luchador.'; return; }
  st = W; C.createFighter(st, {name, nick: $('cNick').value.trim().slice(0, 24), country: $('cCountry').value, style: $('cStyle').value, div: $('cDiv').value, cm: +$('cCm').value});
  persist(); renderHub();
};
function renderPick() {
  $('orgTabs').innerHTML = ORGS.map((o, i) => `<button class="tab" data-o="${i}" aria-pressed="${i === pickOrg}">${o.name} <small>${o.lvl}</small></button>`).reverse().join('');
  $('orgDesc').textContent = ORGS[pickOrg].desc;
  $('divTabs').innerHTML = DIVS.map((d, i) => `<button class="tab" data-d="${i}" aria-pressed="${i === pickDiv}">${d.name} <small>${d.kg} kg</small></button>`).join('');
  const o = ORGS[pickOrg], L = W.div[C.LK(o.id, DIVS[pickDiv].id)];
  if (!pickId || !W.f[pickId] || W.f[pickId].div !== DIVS[pickDiv].id || W.f[pickId].org !== o.id) pickId = L[Math.min(L.length - 1, Math.ceil(o.ranked / 2) + 1)];
  $('rosterBody').innerHTML = L.map((id, i) => { const f = W.f[id];
    return `<tr class="${id === pickId ? 'sel' : ''} ${i === 0 ? 'champ' : ''}" data-id="${id}" tabindex="0"><td>${i === 0 ? 'C' : i <= o.ranked ? i : '–'}</td><td><b>${esc(f.name)}</b>${f.nick ? `<small>"${esc(f.nick)}"</small>` : ''}</td><td>${f.style}</td><td class="n">${C.ageOf(f, 0)}</td><td class="n">${rec(f)}</td><td class="n"><span class="ov">${ovr(f)}</span></td></tr>`; }).join('');
  const f = W.f[pickId], i = L.indexOf(pickId);
  $('pickName').textContent = f.name;
  $('pickInfo').textContent = `${C.rankLbl(i, o.id)} de ${o.name} · ${f.style} · ${f.country} · ${C.ageOf(f, 0)} años · ${bodyLbl(f)} · ${kg(f.walk)} fuera de campamento`;
  $('pickAttrs').innerHTML = attrRows(f, true);
  $('pickAge').textContent = ageNote(f, 0) + `. Potencial: ${f.pot}.`;
  $('pickChamp').hidden = i !== 0; $('chooseBtn').disabled = i === 0;
}
$('orgTabs').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; pickOrg = +b.dataset.o; pickId = null; renderPick(); };
$('divTabs').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; pickDiv = +b.dataset.d; pickId = null; renderPick(); };
const pickRow = e => { const r = e.target.closest('tr[data-id]'); if (!r) return; pickId = r.dataset.id; renderPick(); };
$('rosterBody').onclick = pickRow;
$('rosterBody').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickRow(e); } };
$('chooseBtn').onclick = () => { st = W; C.pickFighter(st, pickId); persist(); renderHub(); };
$('newBack').onclick = renderStart;

/* ---------- hub ---------- */
let hubTab = 'rank', setup = null;
function renderHub() {
  if (st.phase === 'retired' || st.phase === 'coachend') return renderRetired();
  if (st.phase === 'coachpick') return renderCoachSel();
  const m = M(), i = C.idxOf(st, m.id), age = C.ageMe(st), d = DIV[m.div], o = ORG[m.org];
  $('hDate').textContent = C.dateLbl(st.date) + (coachMode() ? ` · entrenador, año ${Math.min(10, Math.floor((st.date - st.coach.from) / 52) + 1)} de 10` : '');
  $('hName').textContent = m.name + (m.nick ? ` "${m.nick}"` : '');
  $('hInfo').innerHTML = `${C.rankLbl(i, m.org)} · <span class="org">${o.name}</span> (nivel ${o.lvl.toLowerCase()}) · ${d.name} · ${rec(m)} · ${age} años · ${m.style}`;
  $('hMoney').textContent = eur(st.money);
  const av = C.assetsValue(st); $('hAssets').textContent = av ? `+ ${eur(av)} en bienes` : '';
  $('hOvr').textContent = ovr(m);
  $('hWho').textContent = coachMode() ? 'Tu luchador (lo entrenas tú)' : 'Tu luchador';
  $('hAttrs').innerHTML = attrRows(m, true);
  $('hBody').textContent = bodyLbl(m);
  $('hAge').textContent = ageNote(m);
  const inCamp = st.camp && (st.phase === 'camp' || st.phase === 'fightweek');
  $('hWeight').textContent = inCamp ? `${kg(st.camp.cw)} en campamento (límite ${d.kg} kg)` : `${kg(m.walk)} fuera de campamento (límite ${d.kg} kg)`;
  $('fatBar').style.width = st.fat + '%'; $('fatBar').className = st.fat >= 65 ? 'hot' : st.fat >= 40 ? 'warm' : '';
  $('fatTxt').textContent = `Cansancio: ${st.fat < 30 ? 'fresco' : st.fat < 55 ? 'cansado' : st.fat < 75 ? 'muy cansado' : 'agotado'} (${Math.round(st.fat)})${st.inj > 0 ? ' · lesión leve' : ''}`;
  $('wearBar').style.width = m.wear + '%';
  $('wearTxt').textContent = `Desgaste de la carrera: ${Math.round(m.wear)}/100`;
  $('beltMark').hidden = i !== 0;
  const rp = st.replays && st.replays[0];
  $('tvBar').hidden = !(rp && rp.id > (st.seenReplay || 0));
  if (rp && !$('tvBar').hidden) $('tvBar').innerHTML = `<p><b>Pelea por el título en ${ORG[rp.org].name}</b> (${DIV[rp.div].name.toLowerCase()}): ${esc(rp.a.name)} contra ${esc(rp.b.name)}, ${C.dateLbl(rp.date)}.</p><button class="ghost" data-watch="${rp.id}">Verla</button><button class="ghost" data-seen="1">Ahora no</button>`;
  renderPhase(); renderTab();
  show('hub');
}
$('tvBar').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.watch) return startReplay(+b.dataset.watch);
  st.seenReplay = st.replays[0].id; persist(); renderHub();
};
function assetLine(a, i) {
  const it = C.assetInfo(a), prop = a.k === 'prop';
  return `<li><div><b>${it.name}</b><small>Vale ${eur(a.value)}${prop ? ` · ${a.rent ? `último año: ${eur(a.rent)} de alquiler` : st.date - a.at < 52 ? `alquiler esperado: unos ${eur(a.value * it.rent)} al año` : 'el último año se quedó vacío'}` : ' · pierde valor cada año'}</small></div><button data-sell="${i}">Vender · ${eur(a.value * (prop ? .95 : 1))}</button></li>`;
}
function renderTab() {
  document.querySelectorAll('#hubTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === hubTab));
  const m = M(), L = C.listOf(st, m), el = $('tabBody'), o = ORG[m.org];
  if (hubTab === 'rank') {
    const opp = st.camp && st.camp.opp;
    const rows = L.slice(0, o.ranked + 1).map((id, i) => [id, i]); const mi = L.indexOf(m.id); if (mi > o.ranked) rows.push([m.id, mi]);
    const champs = ORGS.filter(x => x.id !== m.org).map(x => { const c = st.f[st.div[C.LK(x.id, m.div)][0]]; return `<li><span>C</span><b>${esc(c.name)}</b><small>${x.name} · ${rec(c)}</small></li>`; }).reverse().join('');
    el.innerHTML = `<p class="mute small">${o.name} (nivel ${o.lvl.toLowerCase()}) · ${DIV[m.div].name} · ${DIV[m.div].kg} kg</p><ol class="rank">${rows.map(([id, i]) => { const f = st.f[id];
      return `<li class="${id === m.id ? 'me' : ''} ${id === opp ? 'op' : ''}"><span>${i === 0 ? 'C' : i <= o.ranked ? i : '–'}</span><b>${esc(f.name)}</b><small>${C.ageOf(f, st.date)} a · ${rec(f)}</small></li>`; }).join('')}</ol>
      <p class="lbl">Campeones de tu peso en las otras organizaciones</p><ol class="rank">${champs}</ol>`;
  } else if (hubTab === 'news') el.innerHTML = `<ul class="news">${st.news.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
  else if (hubTab === 'hist') el.innerHTML = st.hist.length ? `<ul class="hist">${st.hist.map(h => `<li><span class="${h.res}">${h.res}</span><div><b>${esc(h.opp)}</b><small>${esc(h.how)} · ${C.dateLbl(h.date)}${h.org ? ' · ' + ORG[h.org].name : ''}${h.title ? ' · título' : ''} · ${eur(h.net)}</small></div></li>`).join('')}</ul>` : '<p class="mute">Aún no ha peleado.</p>';
  else if (hubTab === 'titles') el.innerHTML = st.replays && st.replays.length ? `<p class="mute small">Las peleas por el cinturón de tu organización, aunque no pelee tu luchador. Se guardan las últimas ${st.replays.length}.</p><ul class="assets">${st.replays.map(r => `<li><div><b>${esc(r.a.name)} vs ${esc(r.b.name)}</b><small>${DIV[r.div].name} · ${ORG[r.org].name} · ${C.dateLbl(r.date)}</small></div><button class="buy" data-watch="${r.id}">Ver</button></li>`).join('')}</ul>` :
    `<p class="mute">Cuando haya una pelea por el cinturón en ${o.name}, podrás verla aquí aunque no pelee tu luchador.</p>`;
  else if (hubTab === 'fin') {
    const ag = AGENTS[st.agent], canSwap = st.phase === 'offer';
    el.innerHTML = `<dl class="fin"><dt>Dinero</dt><dd>${eur(st.money)}</dd><dt>Bienes</dt><dd>${eur(C.assetsValue(st))}</dd><dt>Ganado en peleas</dt><dd>${eur(st.earned)}</dd><dt>Gastos de vida</dt><dd>${eur(C.LIVING)} al mes</dd>
      ${coachMode() ? '<dt>Como entrenador</dt><dd>30 % de sus bolsas</dd>' : `<dt>Representante</dt><dd>${ag.name}: ${Math.round(ag.cut * 100)} %</dd>`}</dl>
      <p class="lbl">Representante</p><p class="mute small">Se lleva una parte de cada bolsa, pero negocia mejores bolsas y consigue que te llamen las organizaciones grandes. ${canSwap ? '' : 'Solo puedes cambiar entre pelea y pelea (cuando estés buscando rival).'}</p>
      <div class="opts">${Object.entries(AGENTS).map(([k, a]) => { const ok = C.agentOk(st, k);
        return `<button class="opt" data-agent="${k}" aria-pressed="${st.agent === k}" ${!canSwap || !ok ? 'disabled' : ''}><b>${a.name} · ${Math.round(a.cut * 100)} %</b><span>${a.desc}${!ok ? ` Necesitas ${a.req}.` : ''}</span></button>`; }).join('')}</div>
      <p class="mute small">Bolsas de ${o.name}: sin ranking ${eur(C.purseFor(m.org, 99, false, 0)[0])} (+ lo mismo si gana); top 5: ${eur(C.purseFor(m.org, 3, false, 0)[0])}; pelea por el título: ${eur(C.purseFor(m.org, 2, true, 0)[0])}; campeón: ${eur(C.purseFor(m.org, 0, true, 0)[0])} o más.</p>`;
  } else if (hubTab === 'inv') {
    const own = st.assets.map((a, i) => assetLine(a, i)).join('');
    el.innerHTML = `<p class="mute small">Las casas dan un alquiler cada año (a veces se quedan vacías) y su precio sube o baja con el mercado; al vender pagas un 5 %. Los coches no dan dinero: pierden valor y cuestan mantenimiento.</p>
      ${own ? `<p class="lbl">Tus bienes</p><ul class="assets">${own}</ul>` : ''}
      <p class="lbl">Inmuebles</p><ul class="assets">${PROPS.map(p => `<li><div><b>${p.name}</b><small>${eur(p.price)} · alquiler: ~${Math.round(p.rent * 100)} % al año · ${p.desc}</small></div><button class="buy" data-buy="prop:${p.id}" ${st.money < p.price ? 'disabled' : ''}>Comprar</button></li>`).join('')}</ul>
      <p class="lbl">Coches</p><ul class="assets">${CARS.map(c => `<li><div><b>${c.name}</b><small>${eur(c.price)} · mantenimiento ${eur(c.price * .03)} al año</small></div><button class="buy" data-buy="car:${c.id}" ${st.money < c.price ? 'disabled' : ''}>Comprar</button></li>`).join('')}</ul>`;
  }
}
$('hubTabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; hubTab = b.dataset.t; renderTab(); };
$('tabBody').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.watch) return startReplay(+b.dataset.watch);
  if (b.dataset.agent) { C.setAgent(st, b.dataset.agent); }
  else if (b.dataset.buy) { const [k, id] = b.dataset.buy.split(':'); C.buyAsset(st, k, id); }
  else if (b.dataset.sell != null) { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmar venta'; return; } C.sellAsset(st, +b.dataset.sell); }
  else return;
  persist(); renderHub();
};
$('homeBtn').onclick = renderStart;

function oppLine(f) { const i = C.idxOf(st, f.id); return `${C.rankLbl(i, f.org)} · ${f.style} · ${f.country} · ${C.ageOf(f, st.date)} años · ${rec(f)} (${f.ko} KO, ${f.sub} sum.)`; }
function renderPhase() {
  const el = $('phase'), m = M(), ph = st.phase, coach = coachMode();
  if (ph === 'offer') {
    const can = C.canDecline(st), mi = C.idxOf(st, m.id), di = DIVS.findIndex(d => d.id === m.div), o = ORG[m.org];
    const ct = st.contract && ORG[st.contract.org];
    el.innerHTML = `${ct ? `<article class="chg"><p class="nk" style="color:var(--gold);font-weight:700;margin:0">Oferta de contrato</p><h2>${ct.name} quiere fichar a ${esc(m.name)}</h2>
        <p>${ct.desc} Nivel ${ct.lvl.toLowerCase()}. Bolsas: desde ${eur(C.purseFor(ct.id, 99, false, 0)[0])} sin ranking hasta ${eur(C.purseFor(ct.id, 0, true, 0)[0])} el campeón.</p>
        <p class="mute small">${mi === 0 ? 'Dejarías vacante tu cinturón de ' + o.name + '. ' : ''}Entraría al final de su ranking (o justo fuera del top). Los rivales serán más duros.</p>
        <div class="acts"><button class="big" data-act="sign">Fichar por ${ct.name}</button><button class="ghost" data-act="nosign">Seguir en ${o.name}</button></div></article>` : ''}
      <h3>${st.offers.length ? (can ? `Ofertas de ${o.name}` : `${o.name} le ha buscado rival`) : `${o.name} busca rival`}</h3>
      ${st.offers.length ? '' : '<p class="mute">Ahora mismo no hay rival disponible.</p><button class="big" data-act="wait">Esperar unas semanas</button>'}
      ${st.offers.map((of, k) => { const f = st.f[of.opp], dr = f.reach - m.reach;
        return `<article class="offer ${of.title ? 'tt' : ''}"><div class="who"><span class="sw" style="background:#${look(f).shorts.toString(16).padStart(6, '0')}"></span><div>${of.title ? '<p class="nk">Pelea por el cinturón · 5 rounds</p>' : ''}<h2>${esc(f.name)}</h2><p class="mute">${oppLine(f)}</p><p class="mute">${kg(f.walk)} fuera de campamento (tu luchador ${kg(m.walk)}) · ${C.cmLbl(f.cm)}, ${f.reach} cm de envergadura (${Math.abs(dr) < 3 ? 'alcance parecido' : dr > 0 ? `${dr} cm más que el tuyo` : `${-dr} cm menos que el tuyo`})</p></div></div>
          <p>Bolsa: <b>${eur(of.show)}</b> + <b>${eur(of.win)}</b> si gana · Pelea en ${C.dateLbl(st.date + of.weeks)} (${of.weeks} semanas de campamento)</p>
          <button class="big" data-act="accept" data-k="${k}">Aceptar</button></article>`; }).join('')}
      ${st.offers.length ? (can ? '<button class="ghost" data-act="decline">Rechazar y esperar otras ofertas</button>' : `<p class="mute small">Hasta que entre en el top ${C.topN(m.org)} no puede elegir rival: pelea contra quien ponga la organización.</p>`) : ''}
      <details class="more"><summary>${coach ? 'Cambiar de división, de luchador o retirarte' : 'Cambiar de división o retirarse'}</summary>
        <p class="small mute">Subir: los rivales serán más grandes (menos pegada, lucha y mandíbula en comparación). Bajar: el corte de peso será muy duro hasta que el cuerpo se adapte. ${mi <= 5 ? 'Entraría en la parte alta del ranking.' : 'Entraría al final del ranking.'}</p>
        <div class="acts">${di < DIVS.length - 1 ? `<button class="ghost" data-act="up">Subir a ${DIVS[di + 1].name.toLowerCase()}</button>` : ''}${di > 0 ? `<button class="ghost" data-act="down">Bajar a ${DIVS[di - 1].name.toLowerCase()}</button>` : ''}
        ${coach ? '<button class="ghost" data-act="release">Dejar a este luchador y buscar otro</button><button class="ghost" data-act="endcoach">Retirarme como entrenador</button>' : '<button class="ghost" data-act="retire">Retirarme</button>'}</div></details>`;
  } else if (ph === 'recovery') {
    const wk = st.recoverUntil - st.date;
    el.innerHTML = `<h3>Recuperación</h3><p>Descanso médico y vuelta al peso normal hasta ${C.dateLbl(st.recoverUntil)} (${wk} semanas). Durante ese tiempo el resto de la división sigue peleando.</p>${st.contract ? `<p><b>${ORG[st.contract.org].name}</b> quiere ficharlo: podrás responder cuando acabe la recuperación.</p>` : ''}<button class="big" data-act="recover">Avanzar hasta estar listo</button>`;
  } else if (ph === 'setup') {
    const c = st.camp, f = st.f[c.opp];
    if (!setup) setup = {gym: 'barrio', coaches: [], nutri: false, fisio: false, analista: false};
    const cost = C.campCost(setup);
    el.innerHTML = `<h3>Preparar el campamento</h3><p>Contra <b>${esc(f.name)}</b> en ${C.dateLbl(c.fightDate)}${c.title ? ' · por el título' : ''}. Tienes <b>${eur(st.money)}</b>.</p>
      <p class="lbl">Gimnasio</p><div class="opts">${GYMS.map(g => `<button class="opt" data-gym="${g.id}" aria-pressed="${setup.gym === g.id}"><b>${g.name}</b><span>${g.cost ? eur(g.cost) : 'Gratis'} · ${g.desc}</span></button>`).join('')}</div>
      <p class="lbl">Entrenadores especialistas (${eur(STAFF.coach.cost)} cada uno)</p><div class="opts">${Object.entries(DISC).filter(([, d]) => d.coach).map(([k, d]) => `<button class="opt" data-coach="${k}" aria-pressed="${setup.coaches.includes(k)}"><b>${d.name}${coach && st.coach.spec === k ? ' (tu especialidad)' : ''}</b><span>+30 % de mejora</span></button>`).join('')}</div>
      <p class="lbl">Equipo</p><div class="opts">${['nutri', 'fisio', 'analista'].map(k => `<button class="opt" data-staff="${k}" aria-pressed="${setup[k]}"><b>${STAFF[k].name} · ${eur(STAFF[k].cost)}</b><span>${STAFF[k].desc}</span></button>`).join('')}</div>
      <div class="acts"><button class="big" data-act="start" ${cost > st.money ? 'disabled' : ''}>Empezar campamento · ${eur(cost)}</button>${cost > st.money ? '<span class="warn">No te llega el dinero.</span>' : ''}</div>`;
  } else if (ph === 'camp') {
    const c = st.camp, f = st.f[c.opp], s = c.setup, left = c.blocks - c.done, d = DIV[m.div];
    const t = DISC[st.sel], I = INTENS[st.inten];
    el.innerHTML = `<h3>Campamento contra ${esc(f.name)}</h3>
      <div class="weeks">${Array.from({length: c.blocks}, (_, i) => `<span class="${i < c.done ? 'done' : i === c.done ? 'now' : ''}"></span>`).join('')}</div>
      <p class="mute">Quedan ${left * 2} semanas · pelea en ${C.dateLbl(c.fightDate)} · ${GYMS.find(g => g.id === s.gym).name}${s.coaches.length ? ' · entrenadores: ' + s.coaches.map(k => DISC[k].name.toLowerCase()).join(', ') : ''}</p>
      <p>Peso: <b>${kg(c.cw)}</b> (empezó en ${kg(c.startW)}; límite ${d.kg} kg). Lo que falte se corta deshidratándose la última semana.</p>
      <p class="lbl">Qué entrenar estas 2 semanas</p>
      <div class="opts">${Object.entries(DISC).map(([k, dd]) => `<button class="opt" data-disc="${k}" aria-pressed="${st.sel === k}"><b>${dd.name}${s.coaches.includes(k) ? ' ★' : ''}${coach && st.coach.spec === k ? ' ◆' : ''}</b><span>${k === 'estudio' ? `Informe del rival: ${c.scout}/3` : k === 'descanso' ? 'Baja el cansancio' : Object.keys(dd.gain).map(a => AN[a]).join(', ')}</span></button>`).join('')}</div>
      ${coach ? '<p class="mute small">◆ Tu especialidad como entrenador: +20 % de mejora.</p>' : ''}
      <p class="lbl">Intensidad</p>
      <div class="seg">${Object.entries(INTENS).map(([k, x]) => `<button data-int="${k}" aria-pressed="${st.inten === k}">${x.name}</button>`).join('')}</div>
      <p class="mute small">${st.inj > 0 ? 'Tiene una lesión leve: solo puede descansar o estudiar al rival.' : t.fat > 10 ? `Suave mejora poco y casi no cansa. Duro mejora más, cansa mucho, desgasta y puede lesionar${s.fisio ? ' (el fisio reduce el riesgo)' : ''}.` : ''}</p>
      ${window.ADS && ADS.canReward() && !c.sponsor ? '<button class="ghost spon" data-act="sponsor">Patrocinador: mira un vídeo y cobra 5.000 €</button>' : ''}
      <button class="big" data-act="train">Entrenar 2 semanas: ${t.name}${t.fat > 10 && !st.inj ? ' · ' + I.name.toLowerCase() : ''}</button>
      <ul class="log">${c.log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
      <h3 style="margin-top:16px">Informe del rival</h3>${scoutHTML(C.scoutInfo(st), f)}`;
  } else if (ph === 'fightweek') {
    const c = st.camp;
    el.innerHTML = `<h3>Semana de la pelea</h3><p>Se acabó el campamento. Toca el pesaje: hay que dar ${DIV[m.div].kg} kg. Ahora pesa ${kg(c.cw)}.</p><button class="big" data-act="weigh">Ir al pesaje</button>`;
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
  const confirm2 = txt => { if (b.dataset.ok) return true; b.dataset.ok = 1; b.textContent = txt; return false; };
  if (a === 'accept') { C.acceptOffer(st, +b.dataset.k); setup = null; }
  else if (a === 'decline') C.declineOffers(st);
  else if (a === 'wait') C.waitOffers(st);
  else if (a === 'sign') C.acceptContract(st);
  else if (a === 'nosign') C.declineContract(st);
  else if (a === 'recover') C.finishRecovery(st);
  else if (a === 'start') { if (!C.startCamp(st, setup)) return; setup = null; }
  else if (a === 'train') C.trainBlock(st, st.sel, st.inten);
  else if (a === 'sponsor') { b.disabled = true; ADS.reward().then(ok => { if (ok && st.camp) { st.camp.sponsor = true; st.money += 5000; st.news.unshift(`${C.dateLbl(st.date)}: Un patrocinador te paga 5.000 €.`); } persist(); renderHub(); }); return; }
  else if (a === 'weigh') { if (!st.camp.wi) C.weighIn(st); persist(); return renderPre(); }
  else if (a === 'up' || a === 'down') C.changeDivision(st, a === 'up' ? 1 : -1);
  else if (a === 'retire') { if (!confirm2('Confirmar: retirarme para siempre')) return; C.retire(st); }
  else if (a === 'release') { if (!confirm2('Confirmar: dejar de entrenarlo')) return; C.releaseTrainee(st); }
  else if (a === 'endcoach') { if (!confirm2('Confirmar: dejar de entrenar para siempre')) return; C.endCoaching(st); }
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
  const wl = (n, x) => `<tr><th>${esc(n)}</th><td class="n">${kg(x.from)}</td><td class="n">${kg(x.kg)}</td><td>${x.miss ? '<b class="warn">No da el peso</b>' : x.cut > 6 ? 'Corte duro' : x.cut > 3 ? 'Corte normal' : 'Corte fácil'}${x.pen > .5 ? ` · −${x.pen.toFixed(1)} cardio` : ''}</td></tr>`;
  const sz = m.walk - f.walk;
  $('weighBox').innerHTML = `<table><thead><tr><th></th><th class="n">Antes</th><th class="n">Báscula</th><th>Cómo llega</th></tr></thead><tbody>${wl(m.name, wi.me)}${wl(f.name, wi.op)}</tbody></table>
    <p class="small mute">Límite ${d.kg} kg. ${wi.me.miss ? 'Ha fallado el peso: pierde el 20 % de la bolsa y llega más débil. ' : ''}${Math.abs(sz) > 2 ? `Fuera de campamento ${sz > 0 ? 'tu luchador es' : 'el rival es'} ${Math.abs(sz).toFixed(1).replace('.', ',')} kg más grande: eso pesa en la pegada, la lucha y la mandíbula.` : 'Son de tamaño parecido.'} Altura: ${C.cmLbl(m.cm)} contra ${C.cmLbl(f.cm)}; envergadura: ${m.reach} contra ${f.reach} cm.</p>`;
  $('preScout').innerHTML = scoutHTML(C.scoutInfo(st), f);
  const mod = SIM.fightMod(st.fat, st.inj > 0);
  $('preState').textContent = `Estado: ${mod >= 0 ? 'fresco' : 'cansado'} (${mod >= 0 ? '+' : ''}${mod.toFixed(1)} en todo)${st.inj > 0 ? ', con una lesión leve' : ''}.`;
  renderPlans($('prePlans'), plan);
  show('pre');
}
function renderPlans(el, sel) {
  el.innerHTML = Object.entries(PLANS).map(([k, p]) => `<button class="opt" data-p="${k}" aria-pressed="${k === sel}"><b>${p.name}</b><span>${p.desc}</span></button>`).join('');
}
$('prePlans').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; plan = b.dataset.p; renderPlans($('prePlans'), plan); };
$('startFight').onclick = () => startFight();

/* ---------- the fight (live, or a replay of a title fight) ---------- */
let FT = null, RP = null, timer = null, spd = 1, cornerOpen = false;
function stageUp(a, b) {
  show('fight');
  VIEW.boot('stage'); VIEW.setup(look(a), look(b), $('reduceFx').checked); VIEW.speed(spd);
}
function startFight() {
  const m = M(), o = st.f[st.camp.opp]; RP = null;
  FT = new Fight(m, o, C.fightOpts(st, plan));
  $('fA').textContent = m.name; $('fB').textContent = o.name;
  $('feed').innerHTML = ''; feed({k: 'intro', text: `${st.camp.title ? 'Pelea por el título. ' : ''}${m.name} (${rec(m)}) contra ${o.name} (${rec(o)}). ¡Empieza la pelea!`}, '');
  $('corner').hidden = true; cornerOpen = false; $('skipBtn').textContent = 'Ver resultado';
  stageUp(m, o); hud(); schedule();
}
function startReplay(id) {
  const rp = st.replays.find(r => r.id === id); if (!rp) return;
  FT = null; RP = {rp, i: 0, done: false}; st.seenReplay = Math.max(st.seenReplay || 0, id); persist();
  $('fA').textContent = rp.a.name; $('fB').textContent = rp.b.name;
  $('feed').innerHTML = ''; feed({k: 'intro', text: `${ORG[rp.org].name}, pelea por el título del ${DIV[rp.div].name.toLowerCase()}: ${rp.champ === 0 ? rp.a.name : rp.b.name} (campeón) contra ${rp.champ === 0 ? rp.b.name : rp.a.name}. ¡Empieza la pelea!`}, '');
  $('corner').hidden = true; cornerOpen = false; $('skipBtn').textContent = 'Ver resultado';
  $('hpA').style.width = $('hpB').style.width = $('stA').style.width = $('stB').style.width = '100%';
  $('fRound').textContent = `Round 1/${rp.rounds}`; $('fClock').textContent = '5:00';
  $('fStats').textContent = `${ORG[rp.org].name} · ${DIV[rp.div].name} · ${rp.a.rec} contra ${rp.b.rec}`;
  stageUp(rp.a, rp.b); schedule();
}
function schedule() { clearTimeout(timer); timer = setTimeout(tick, 1150 / spd); }
const IMPORTANT = new Set(['kd', 'ko', 'subwin', 'decision', 'bell', 'td', 'sub']);
function feed(e, stamp) {
  if ((e.k === 'idle' || e.k === 'ctrl') && Math.random() < .55) return;
  const li = document.createElement('li');
  if (IMPORTANT.has(e.k) || e.big) li.className = 'hl';
  if (!RP && e.by === 0 && (e.hit || e.k === 'ko' || e.k === 'subwin' || e.k === 'kd')) li.classList.add('mine');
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
  if (RP) return tickReplay();
  if (cornerOpen || !FT || FT.done) return;
  const stamp = `R${FT.round} ${mmss(FT.t + 10)}`;
  const ev = FT.step();
  ev.forEach((e, i) => setTimeout(() => VIEW.play(e), i * 330 / spd));
  ev.forEach(e => feed(e, stamp)); hud();
  if (FT.done) { setTimeout(showResult, 2800 / spd); return; }
  if (ev.some(e => e.k === 'bell')) { setTimeout(openCorner, 600 / spd); return; }
  schedule();
}
function tickReplay() {
  if (!RP || RP.done) return;
  const s = RP.rp.steps[RP.i++]; if (!s) { RP.done = true; return showReplayResult(); }
  const [stamp, ev, ha, hb, sa, sb, round, t] = s;
  ev.forEach((e, i) => setTimeout(() => VIEW.play(e), i * 330 / spd));
  ev.forEach(e => feed(e, stamp));
  $('hpA').style.width = ha + '%'; $('hpB').style.width = hb + '%'; $('stA').style.width = sa + '%'; $('stB').style.width = sb + '%';
  $('fRound').textContent = `Round ${round}/${RP.rp.rounds}`; $('fClock').textContent = mmss(Math.max(0, 300 - t));
  if (RP.i >= RP.rp.steps.length) { RP.done = true; setTimeout(showReplayResult, 2800 / spd); return; }
  timer = setTimeout(tick, (ev.some(e => e.k === 'bell') ? 2600 : 1150) / spd);
}
function openCorner() {
  cornerOpen = true; const [a, b] = FT.f, last = FT.cards[FT.cards.length - 1], won = last.filter(c => c[0] > c[1]).length >= 2;
  const obs = [won ? 'La esquina cree que ha ganado el round.' : 'La esquina cree que ha perdido el round.'];
  if (a.hp < 45) obs.push('Está tocado.'); if (a.stam < 45) obs.push('Va justo de cardio.');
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
  clearTimeout(timer);
  if (RP) { if (!RP.done) { RP.done = true; showReplayResult(); } return; }
  if (!FT || FT.done) return; $('corner').hidden = true; cornerOpen = false;
  while (!FT.done) { const stamp = `R${FT.round} ${mmss(FT.t + 10)}`; for (const e of FT.step()) if (IMPORTANT.has(e.k) && e.k !== 'bell') feed(e, stamp); }
  showResult();
};

/* ---------- result ---------- */
let resShown = false;
const statRows = (na, nb, a, b) => { const row = (n, x, y) => `<tr><td class="n">${x}</td><th>${n}</th><td>${y}</td></tr>`;
  return `<tr><td class="n"><b>${esc(na)}</b></td><th></th><td><b>${esc(nb)}</b></td></tr>` +
    row('Golpes significativos', `${a.sig}/${a.sigAtt}`, `${b.sig}/${b.sigAtt}`) + row('Derribos', `${a.td}/${a.tdAtt}`, `${b.td}/${b.tdAtt}`) +
    row('Caídas a la lona', a.kd, b.kd) + row('Intentos de sumisión', a.subAtt, b.subAtt) + row('Control en el suelo', mmss(a.ctrl), mmss(b.ctrl)); };
const howTxt = (r, wn) => `${wn} gana por ${r.method === 'KO' ? 'KO/TKO' : r.method === 'SUM' ? 'sumisión' : r.kind.toLowerCase()}${r.method !== 'DEC' ? ` en el round ${r.round} (${mmss(r.time)})` : ''}`;
function showResult() {
  if (resShown || !FT || !st.camp) return; resShown = true;
  const r = FT.result, m = M(), o = st.f[st.camp.opp], win = r.winner === 0, draw = r.winner < 0, [a, b] = FT.f;
  const title = st.camp.title, wasChamp = C.idxOf(st, m.id) === 0, org = ORG[m.org];
  const money = C.finishFight(st, FT); persist();
  $('rTitle').textContent = draw ? 'EMPATE' : win ? (title && !wasChamp ? '¡NUEVO CAMPEÓN!' : '¡VICTORIA!') : 'DERROTA';
  $('rTitle').className = draw ? '' : win ? 'win' : 'loss';
  $('rBelt').hidden = !(win && title);
  $('rHow').textContent = draw ? 'Los jueces no se ponen de acuerdo' : howTxt(r, win ? m.name : o.name) + (title && win ? ` · cinturón de ${org.name}` : '');
  $('rCards').textContent = r.scores ? 'Tarjetas: ' + r.scores.map(([x, y]) => `${x}-${y}`).join(' · ') : '';
  $('rStats').innerHTML = statRows(m.name, o.name, a.tot, b.tot);
  const cutTxt = money.coach ? `tu 30 % como entrenador` : `${Math.round(money.cut * 100)} % del representante`;
  const after = C.idxOf(st, m.id), mo = M().org;
  $('rMoney').innerHTML = `Bolsa ${eur(money.pay)}${money.bonus ? ` + bonus por actuación de la noche ${eur(money.bonus)}` : ''}${money.fine ? ` − multa por no dar el peso ${eur(money.fine)}` : ''} → ${money.coach ? `para ti (${cutTxt})` : `menos el ${cutTxt}`} = <b>${eur(money.net)}</b>.<br>
    ${after > ORG[mo].ranked ? `Sin ranking en el ${DIV[m.div].name.toLowerCase()} de ${ORG[mo].name}.` : `Ahora es ${C.rankLbl(after, mo).toLowerCase()} del ${DIV[m.div].name.toLowerCase()} de ${ORG[mo].name}.`} Baja médica: ${money.rec} semanas.${money.exp.length ? ` La experiencia le hace mejorar en ${[...new Set(money.exp)].map(k => AN[k].toLowerCase()).join(', ')}.` : ''}
    ${money.contract ? `<br><b style="color:var(--gold)">¡${ORG[money.contract].name} quiere ficharlo!</b> Podrás responder cuando acabe la recuperación.` : ''}
    ${money.cutFrom ? `<br><b class="warn">${money.cutFrom} no le renueva el contrato tras tres derrotas seguidas: vuelve a ${ORG[mo].name}.</b>` : ''}`;
  show('res');
}
function showReplayResult() {
  if (!RP) return; const rp = RP.rp, r = rp.res, win = r.winner;
  const wn = win === 0 ? rp.a.name : rp.b.name, kept = win === rp.champ;
  $('rTitle').textContent = win < 0 ? 'EMPATE' : kept ? 'RETIENE' : '¡NUEVO CAMPEÓN!'; $('rTitle').className = win < 0 ? '' : 'win';
  $('rBelt').hidden = win < 0;
  $('rHow').textContent = win < 0 ? 'Los jueces no se ponen de acuerdo' : howTxt(r, wn) + ` · cinturón del ${DIV[rp.div].name.toLowerCase()} de ${ORG[rp.org].name}`;
  $('rCards').textContent = r.scores ? 'Tarjetas: ' + r.scores.map(([x, y]) => `${x}-${y}`).join(' · ') : '';
  $('rStats').innerHTML = statRows(rp.a.name, rp.b.name, rp.tot[0], rp.tot[1]);
  $('rMoney').textContent = 'Pelea grabada. Puedes volver a verla en la pestaña «Títulos».';
  show('res');
}
$('rNext').onclick = () => {
  const wasReplay = !!RP; FT = null; RP = null; resShown = false; clearTimeout(timer); renderHub();
  if (!wasReplay && window.ADS) ADS.afterFight();
};

/* ---------- retirement, coaching, the end ---------- */
function renderRetired() {
  const end = st.phase === 'coachend', m = M();
  $('retWhy').textContent = st.retireWhy || '';
  $('retCoachBox').hidden = true;
  if (end) {
    const k = st.coach;
    $('retName').textContent = k.legacy.name;
    $('retSum').innerHTML = `<div><b>${k.legacy.rec}</b><span>récord como luchador</span></div><div><b>${k.w}-${k.l}</b><span>récord de tus luchadores como entrenador</span></div><div><b>${k.titles}</b><span>${k.titles === 1 ? 'cinturón ganado como entrenador' : 'cinturones ganados como entrenador'}</span></div><div><b>${k.n}</b><span>${k.n === 1 ? 'luchador entrenado' : 'luchadores entrenados'}</span></div><div><b>${eur(st.money + C.assetsValue(st))}</b><span>patrimonio final</span></div><div><b>${C.yearOf(st.date)}</b><span>año del adiós</span></div>`;
    $('retNew').className = 'big';
    return show('retired');
  }
  const best = ORGS[st.bestTier || 0];
  $('retName').textContent = m.name;
  $('retSum').innerHTML = `<div><b>${rec(m)}</b><span>récord (${m.ko} KO, ${m.sub} sumisiones)</span></div><div><b>${st.titles}</b><span>${st.titles === 1 ? 'título ganado' : 'títulos ganados'}${st.champTier >= 0 ? ` (el mejor, en ${ORGS[st.champTier].name})` : ''}</span></div><div><b>${best.name}</b><span>la organización más alta a la que llegó</span></div><div><b>${C.ageMe(st)}</b><span>años al retirarse</span></div><div><b>${eur(st.earned)}</b><span>ganado en peleas</span></div><div><b>${eur(st.money + C.assetsValue(st))}</b><span>patrimonio (dinero y bienes)</span></div>`;
  if (st.mode === 'fighter') {
    const g = C.coachGrade(st);
    $('retCoachTxt').textContent = [`Con tu carrera nadie te va a dar a una promesa: te toca empezar con un luchador flojo del Circuito Regional. Si lo haces bien, te llegarán mejores.`,
      `Tu carrera te ha dado nombre: recibirás 3 informes de jóvenes prometedores y elegirás a quién entrenar.`,
      `Eres una leyenda: los mejores jóvenes quieren entrenar contigo. Recibirás 3 informes de grandes promesas y elegirás tú.`][g] +
      ' Serán 10 años: pagas sus campamentos, te llevas el 30 % de sus bolsas y puedes cambiar de luchador cuando quieras. Tus bienes y tu dinero siguen contigo.';
    $('retCoachBox').hidden = false;
  }
  $('retNew').className = st.mode === 'fighter' ? 'ghost' : 'big';
  show('retired');
}
$('retCoach').onclick = () => { C.startCoaching(st); persist(); renderHub(); };
$('retNew').onclick = () => { W = C.newWorld(); newTab = 'create'; renderNew(); show('new'); };
function renderCoachSel() {
  const k = st.coach, ids = (st.reports || []).filter(id => st.f[id]);
  if (!ids.length) { st.reports = C.genReports(st); persist(); return renderCoachSel(); }
  const single = ids.length === 1;
  $('csKick').textContent = `${C.dateLbl(st.date)} · entrenador, año ${Math.min(10, Math.floor((st.date - k.from) / 52) + 1)} de 10 · ${k.w}-${k.l} como entrenador`;
  $('csTitle').textContent = single ? 'Solo hay un luchador que quiera entrenar contigo' : 'Informes: elige a quién entrenar';
  $('csTxt').textContent = single ? 'Todavía no tienes nombre como entrenador. Gana con él y llegarán jóvenes mejores.' : 'Tu analista ha visto a estos jóvenes. Los números son reales; el potencial es lo que cree que pueden llegar a ser.';
  const potW = p => p >= 88 ? 'Puede ser campeón del mundo' : p >= 82 ? 'Muy alto' : p >= 76 ? 'Alto' : p >= 70 ? 'Normal' : 'Bajo';
  $('csReps').innerHTML = ids.map(id => { const f = st.f[id], o = ORG[f.org];
    return `<div class="panel"><p class="mute small">${o.name} · ${DIV[f.div].name}</p><h3>${esc(f.name)}</h3><p class="mute">${f.style} · ${f.country} · ${C.ageOf(f, st.date)} años · ${rec(f)} · ${bodyLbl(f)}</p>
      ${attrRows(f, false)}<p class="small" style="margin-top:8px">Media ${ovr(f)} · Potencial: <b>${potW(f.pot)}</b></p><button class="big" data-take="${id}">Entrenar a ${esc(f.name.split(' ')[0])}</button></div>`; }).join('');
  show('coachsel');
}
$('csReps').onclick = e => { const b = e.target.closest('[data-take]'); if (!b) return; C.takeTrainee(st, b.dataset.take); persist(); renderHub(); };
$('csHome').onclick = renderStart;
$('csEnd').onclick = e => { const b = e.currentTarget; if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Confirmar: dejar de entrenar'; return; } delete b.dataset.ok; b.textContent = 'Retirarme como entrenador'; C.endCoaching(st); persist(); renderHub(); };

document.addEventListener('visibilitychange', () => {
  const live = (FT && !FT.done && !cornerOpen) || (RP && !RP.done);
  if (document.hidden && live) clearTimeout(timer); else if (!document.hidden && live && !$('fight').hidden) schedule();
});
if (st && (st.phase === 'retired' || st.phase === 'coachend')) renderRetired(); else renderStart();
})();
