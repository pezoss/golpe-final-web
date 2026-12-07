/* Golpe Final: the world and the career. Plain JS (no DOM): runs in the browser and under node. */
(function (G) {
'use strict';
const S = G.SIM, {ATTR, STYLES, PLANS, Fight, ovr, clamp} = S;
const AN = Object.fromEntries(ATTR);
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[R() * a.length | 0];
const gauss = () => (R() + R() + R() - 1.5) * 1.4;
const r1 = v => Math.round(v * 10) / 10;

/* peak: last age at full physical level. Lighter divisions decline a bit earlier. */
const DIVS = [
  {id:'gallo', name:'Peso gallo', kg:61, peak:31}, {id:'pluma', name:'Peso pluma', kg:66, peak:31},
  {id:'ligero', name:'Peso ligero', kg:70, peak:32}, {id:'welter', name:'Peso wélter', kg:77, peak:33},
  {id:'medio', name:'Peso medio', kg:84, peak:34}];
const DIV = Object.fromEntries(DIVS.map(d => [d.id, d]));
const NAMES = {
  'España': [['Iker','Álvaro','Sergio','Pablo','Rubén','Adrián','Hugo','Marcos'],['Salazar','Romero','Navarro','Gil','Serrano','Molina','Ortega','Iglesias']],
  'México': [['Diego','Jorge','Luis','Ricardo','Emilio','Raúl','Iván','Héctor'],['Medina','Castañeda','Ruiz','Vargas','Ríos','Mendoza','Aguilar','Salinas']],
  'Brasil': [['Rafael','Lucas','Thiago','Mateus','Bruno','Caio','Felipe','Gustavo'],['Duarte','Moreira','Rocha','Barbosa','Carvalho','Teixeira','Lima','Pereira']],
  'EE. UU.': [['Tyler','Jamal','Marcus','Cody','Derek','Austin','Trevor','Darius'],['Brooks','Carter','Bell','Hayes','Coleman','Fletcher','Reed','Walsh']],
  'Rusia': [['Ruslan','Artem','Dmitri','Kirill','Timur','Magomed','Arsen','Ilya'],['Bekov','Sokolov','Volkov','Karimov','Abdulaev','Gusev','Orlov','Zaitsev']],
  'Georgia': [['Levan','Giorgi','Davit','Irakli','Nika','Lasha'],['Gelashvili','Beridze','Lomidze','Tsiklauri','Abashidze','Kvaratskhelia']],
  'Irlanda': [['Callum','Seán','Patrick','Darragh','Cian','Liam'],['Byrne','Doyle','Kavanagh','Murphy','Quinn','Brennan']],
  'Japón': [['Kenji','Kaito','Hiroshi','Takumi','Ren','Daiki'],['Morita','Shimizu','Tanaka','Ogawa','Fujita','Sato']],
  'Francia': [['Omar','Cédric','Yanis','Bastien','Karim','Théo'],['Haddad','Ndiaye','Lefèvre','Girard','Mercier','Benali']],
  'Polonia': [['Mateusz','Piotr','Kamil','Jakub','Bartosz'],['Nowak','Zieliński','Kowalczyk','Mazur','Wróbel']],
  'Nigeria': [['Chidi','Emeka','Tunde','Femi','Obinna'],['Adeyemi','Okafor','Balogun','Eze','Nwosu']],
  'Argentina': [['Tomás','Facundo','Nicolás','Agustín','Martín'],['Ferreyra','Sosa','Acosta','Benítez','Godoy']],
  'Australia': [['Jack','Riley','Cooper','Mitchell','Lachlan'],['Hughes','Kelly','Watson','Parker','Ryan']],
  'Kazajistán': [['Nurlan','Yerlan','Daulet','Askar'],['Seitkali','Omarov','Zhakupov','Bekmukhanov']],
  'Suecia': [['Erik','Oskar','Viktor','Linus'],['Lindqvist','Berg','Sandström','Holm']],
  'Italia': [['Nico','Marco','Luca','Alessio'],['Bianchi','Ferraro','Galli','Conti']],
  'Inglaterra': [['Harry','Lewis','Owen','Ryan'],['Clarke','Turner','Foster','Hale']],
};
const COUNTRIES = Object.keys(NAMES);
const STYLE_BIAS = {'Rusia':['Luchador','Luchador','Completo','Jiu-jitsu'],'Georgia':['Luchador','Completo','Pegador'],'Kazajistán':['Luchador','Boxeador'],
  'Brasil':['Jiu-jitsu','Jiu-jitsu','Kickboxer','Pegador'],'Japón':['Jiu-jitsu','Kickboxer','Completo'],'EE. UU.':['Luchador','Boxeador','Completo','Pegador']};
const NICKS = ['El Toro','La Sombra','Martillo','El Halcón','Diablo','Anaconda','El Oso','Relámpago','El Lobo','Pitbull','La Roca','El Profesor','Tornado','Cobra','El Vikingo','Dinamita','El Fantasma','Titán','Bala','El Carnicero'];
const MONTHS = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const yearOf = w => 2027 + Math.floor(w / 52);
const dateLbl = w => `${MONTHS[Math.min(11, Math.floor((w % 52) / 52 * 12))]} de ${yearOf(w)}`;
const ageOf = (f, date) => Math.floor((date - f.bw) / 52);

/* ---------- money, gyms, staff, training ---------- */
const GYMS = [
  {id:'barrio', name:'Gimnasio de barrio', cost:0, mult:.55, desc:'Se mejora poco.'},
  {id:'pro', name:'Gimnasio profesional', cost:8000, mult:.75, desc:'Buenos compañeros de sparring.'},
  {id:'top', name:'Gimnasio top', cost:30000, mult:.95, desc:'Entrenadores de nivel mundial.'},
  {id:'elite', name:'Centro de alto rendimiento', cost:80000, mult:1.15, desc:'Lo mejor que se puede pagar.'}];
const DISC = {
  boxeo:   {name:'Boxeo', gain:{box:1, pot:.3}, fat:12, coach:true},
  muay:    {name:'Muay thai', gain:{pat:1, def:.35}, fat:13, coach:true},
  lucha:   {name:'Lucha', gain:{luc:1, car:.3}, fat:15, coach:true},
  bjj:     {name:'Jiu-jitsu', gain:{sue:1, luc:.25}, fat:11, coach:true},
  fisico:  {name:'Físico y cardio', gain:{car:1, pot:.4}, fat:14, coach:true},
  sparring:{name:'Sparring', gain:{box:.35, pat:.35, def:.5, luc:.25, sue:.2}, fat:20, risk:.05, wear:1},
  estudio: {name:'Estudiar al rival', gain:{}, fat:3},
  descanso:{name:'Descanso', gain:{}, fat:-28}};
const STAFF = {
  coach:{name:'Entrenador especialista', cost:8000, desc:'Por disciplina: +30 % de mejora en ella.'},
  nutri:{name:'Nutricionista', cost:6000, desc:'Bajas mejor de peso y el corte te debilita la mitad.'},
  fisio:{name:'Fisioterapeuta', cost:8000, desc:'Menos lesiones y menos desgaste.'},
  analista:{name:'Analista de vídeo', cost:5000, desc:'Cada semana de estudio del rival rinde el doble.'}};
const INTENS = {suave:{name:'Suave', g:.6, f:.55, inj:0, wear:0}, normal:{name:'Normal', g:1, f:1, inj:.015, wear:.2}, duro:{name:'Duro', g:1.35, f:1.6, inj:.05, wear:.8}};
const LIVING = 1000; // monthly
function growF(age, div) {
  const a = age - (DIV[div].peak - 31);
  return a <= 23 ? 1.2 : a <= 26 ? 1.05 : a <= 29 ? .85 : a <= 31 ? .6 : a <= 33 ? .4 : .2;
}
function purseFor(idx, title, defenses) {
  if (title && idx === 0) return [500000 + 100000 * defenses, 200000];
  if (title) return [300000, 150000];
  if (idx === 1) return [180000, 120000];
  if (idx <= 5) return [100000, 100000];
  if (idx <= 10) return [50000, 50000];
  if (idx <= 15) return [25000, 25000];
  return [10000, 10000];
}

/* ---------- world generation ---------- */
function mkName(st, country) {
  const [fn, ln] = NAMES[country];
  for (let i = 0; i < 30; i++) { const n = `${pick(fn)} ${pick(ln)}`; if (!st.names[n]) { st.names[n] = 1; return n; } }
  return `${pick(fn)} ${pick(ln)} ${ri(2, 9)}`;
}
function genFighter(st, div, level, age, potBonus) {
  const country = pick(COUNTRIES), style = pick(STYLE_BIAS[country] || Object.keys(STYLES)), sb = STYLES[style], attr = {};
  for (const [k] of ATTR) attr[k] = r1(clamp(level + sb[k] + gauss() * 3, 35, 96));
  const ov = level;
  const pot = Math.round(age < 26 ? ov + 6 + R() * 12 + (potBonus || 0) : age < 30 ? ov + 2 + R() * 6 : ov + R() * 2);
  const w = Math.max(0, Math.round((age - 21) * 1.25 + (level - 60) / 2.5 + R() * 4)), l = Math.round(R() * 3.5 + (level < 66 ? R() * 3 : 0));
  const id = 'f' + (st.seq++);
  return {id, name: mkName(st, country), nick: R() < .4 ? pick(NICKS) : '', country, style, div, attr, pot,
    bw: -age * 52 - ri(0, 51), walk: r1(DIV[div].kg * (1.08 + R() * .06)), wear: r1(clamp((age - 22) * 2.2 + R() * 10, 0, 60)),
    w, l, d: 0, ko: Math.round(w * (style === 'Pegador' ? .6 : .33)), sub: Math.round(w * (style === 'Jiu-jitsu' ? .5 : .14)),
    last: [], fightAt: ri(0, 26), booked: false, injUntil: 0};
}
function newWorld() {
  const st = {v: 2, date: 0, f: {}, div: {}, seq: 0, names: {}, news: [], hist: [], me: null, money: 0, phase: 'offer', offers: [],
    camp: null, fat: 15, inj: 0, recoverUntil: 0, streak: 0, defenses: 0, titles: 0, earned: 0, declined: 0, sel: 'boxeo', inten: 'normal'};
  for (const d of DIVS) {
    const L = [];
    for (let i = 0; i < 26; i++) {
      let level, age;
      if (i === 0) { level = 84 + R() * 2; age = ri(28, 33); }
      else if (i <= 15) { level = 82.5 - (i - 1) * 1.05 + gauss(); age = ri(25, 34); }
      else if (R() < .5) { level = 57 + R() * 6; age = ri(21, 25); }
      else { level = 60 + R() * 6; age = ri(28, 35); }
      const f = genFighter(st, d.id, level, age); st.f[f.id] = f; L.push(f.id);
    }
    st.div[d.id] = L;
  }
  return st;
}
/* the player's own new fighter: 25 years old, 0-0, unranked */
function createFighter(st, {name, nick, country, style, div}) {
  const sb = STYLES[style], attr = {};
  for (const [k] of ATTR) attr[k] = r1(clamp(58 + sb[k] * .8 + gauss() * 2, 40, 80));
  const id = 'f' + (st.seq++);
  const f = {id, name, nick: nick || '', country, style, div, attr, pot: Math.round(86 + R() * 8), bw: -25 * 52 - ri(0, 20),
    walk: r1(DIV[div].kg * 1.09), wear: 2, w: 0, l: 0, d: 0, ko: 0, sub: 0, last: [], fightAt: 1e9, booked: false, injUntil: 0, me: true};
  st.f[id] = f; st.div[div].push(id); st.names[name] = 1;
  setMe(st, id, 20000);
  return f;
}
function pickFighter(st, id) {
  const f = st.f[id], i = st.div[f.div].indexOf(id); f.me = true; f.fightAt = 1e9;
  setMe(st, id, i <= 5 ? 250000 : i <= 10 ? 120000 : i <= 15 ? 60000 : 20000);
}
function setMe(st, id, money) {
  st.me = id; st.money = money; const f = st.f[id];
  st.news.unshift(`${dateLbl(0)}: ${f.name} empieza su carrera como ${rankLbl(idxOf(st, id))} del ${DIV[f.div].name.toLowerCase()}.`);
  genOffers(st);
}

/* ---------- helpers ---------- */
const me = st => st.f[st.me];
const idxOf = (st, id) => st.div[st.f[id].div].indexOf(id);
const rankLbl = i => i === 0 ? 'Campeón' : i <= 15 ? '#' + i : 'Sin ranking';
const ageMe = st => ageOf(me(st), st.date);
function news(st, s, mine) { st.news.unshift(`${dateLbl(st.date)}: ${s}`); st.news.length = Math.min(st.news.length, 40); }
function aiPlan(o, m) {
  const a = o.attr, b = m.attr;
  if (a.sue > b.sue + 8 && a.luc >= b.luc - 3) return 'sumision';
  if (a.luc > b.luc + 6) return 'suelo';
  if (b.luc > a.luc + 8) return a.def > b.def + 3 ? 'contra' : 'presion';
  if (a.pot > b.pot + 8 && a.pot > 78) return 'ko';
  if (a.pot > b.pot + 5 || a.box > b.box + 5) return 'presion';
  return a.def > 72 ? 'contra' : 'equilibrado';
}
function sizeAdj(a, b) {
  const rel = (a.walk - b.walk) / ((a.walk + b.walk) / 2), v = clamp(rel * 70, -6, 6);
  return [{pot: v, luc: v * .8, men: v * .6}, {pot: -v, luc: -v * .8, men: -v * .6}];
}

/* ---------- the world moves ---------- */
function applyRank(L, wId, lId, method) {
  let iw = L.indexOf(wId), il = L.indexOf(lId);
  if (iw > il) { L.splice(iw, 1); L.splice(il, 0, wId); }
  else if (iw > 1) { [L[iw - 1], L[iw]] = [L[iw], L[iw - 1]]; }
  const j = L.indexOf(lId), to = Math.min(L.length - 1, j + (method === 'DEC' ? 1 : 2));
  L.splice(j, 1); L.splice(to, 0, lId);
}
function aiFight(st, d, aId, bId, title) {
  const a = st.f[aId], b = st.f[bId], [adjA, adjB] = sizeAdj(a, b);
  const ft = new Fight(a, b, {rounds: title ? 5 : 3, plans: [aiPlan(a, b), aiPlan(b, a)], adj: [adjA, adjB]});
  const r = ft.runAll(), L = st.div[d];
  for (const [x, X] of [[a, ft.f[0]], [b, ft.f[1]]]) { x.wear = r1(Math.min(100, x.wear + 1.5 + (100 - X.hp) * .08)); x.fightAt = st.date + ri(16, 30); x.lastFoughtAt = st.date; }
  if (r.winner < 0) { a.d++; b.d++; a.last.unshift('E'); b.last.unshift('E'); return; }
  const w = r.winner === 0 ? a : b, l = r.winner === 0 ? b : a;
  w.w++; l.l++; if (r.method === 'KO') { w.ko++; l.wear = Math.min(100, l.wear + 6); l.attr.men = Math.max(35, l.attr.men - 1.5); l.fightAt += ri(6, 14); } if (r.method === 'SUM') w.sub++;
  w.last.unshift({res: 'V', m: r.method, opp: l.name}); l.last.unshift({res: 'D', m: r.method, opp: w.name});
  w.last.length = Math.min(w.last.length, 5); l.last.length = Math.min(l.last.length, 5);
  const wasChamp = L.indexOf(l.id) === 0;
  applyRank(L, w.id, l.id, r.method);
  const how = r.method === 'DEC' ? 'por decisión' : r.method === 'KO' ? `por KO en el round ${r.round}` : `por sumisión en el round ${r.round}`;
  const myDiv = me(st) && me(st).div === d;
  if (title) news(st, wasChamp ? `¡${w.name} es el nuevo campeón del ${DIV[d].name.toLowerCase()}! Gana a ${l.name} ${how}.` : `${w.name} retiene el cinturón del ${DIV[d].name.toLowerCase()} ante ${l.name} ${how}.`);
  else if (myDiv && Math.min(L.indexOf(w.id), L.indexOf(l.id)) <= 15) news(st, `${w.name} vence a ${l.name} ${how}.`);
}
function aiWeek(st) {
  const m = me(st), mIdx = m ? idxOf(st, m.id) : 99;
  for (const d of DIVS) {
    const L = st.div[d.id];
    const due = L.filter((id, i) => { const f = st.f[id]; if (f.me || f.booked || f.fightAt > st.date || f.injUntil > st.date) return false;
      if (i === 0 && m && m.div === d.id && mIdx <= 2) return false; // the champion waits for you
      return true; });
    const used = new Set();
    for (const id of due) {
      if (used.has(id)) continue;
      const i = L.indexOf(id); let best = null;
      for (const id2 of due) { if (id2 === id || used.has(id2)) continue; const dist = Math.abs(i - L.indexOf(id2)); if (dist <= 4 && (!best || dist < best[1])) best = [id2, dist]; }
      if (!best) { st.f[id].fightAt = st.date + ri(2, 5); continue; }
      used.add(id); used.add(best[0]);
      const [hi, lo] = i < L.indexOf(best[0]) ? [id, best[0]] : [best[0], id];
      aiFight(st, d.id, lo, hi, L.indexOf(hi) === 0);
    }
  }
}
function monthly(st) {
  const m = me(st);
  for (const f of Object.values(st.f)) {
    const age = ageOf(f, st.date), peak = DIV[f.div].peak;
    if (!f.me) for (const [k] of ATTR) if (k !== 'men' && f.attr[k] < f.pot) f.attr[k] = r1(f.attr[k] + .1 * growF(age, f.div) * clamp((f.pot - f.attr[k]) / 12, .05, 1) * (.5 + R()));
    if (age > peak) {
      const phys = (age - peak) * .08 + f.wear / 600, skill = age > peak + 2 ? .025 * (age - peak - 2) : 0;
      for (const k of ['car', 'men', 'pot', 'def']) f.attr[k] = r1(Math.max(30, f.attr[k] - phys));
      for (const k of ['box', 'pat', 'luc', 'sue']) f.attr[k] = r1(Math.max(30, f.attr[k] - skill));
    }
    f.wear = r1(Math.max(0, f.wear - .2));
    if (f.me) { const tgt = DIV[f.div].kg * 1.09; f.walk = r1(f.walk + (tgt - f.walk) * .04); }
  }
  if (m) { st.money -= LIVING; }
}
function yearly(st) {
  news(st, `Empieza ${yearOf(st.date)}.`);
  for (const d of DIVS) {
    const L = st.div[d.id];
    for (const id of [...L]) {
      const f = st.f[id]; if (f.me || f.booked) continue;
      const age = ageOf(f, st.date), losing = f.last.slice(0, 3).filter(x => x && x.res === 'D').length === 3;
      let p = age < 33 ? (losing ? .08 : 0) : (age - 32) * .09 + f.wear / 250 + (losing ? .15 : 0);
      if (age >= 40) p = 1;
      if (R() < p) {
        const i = L.indexOf(id); L.splice(i, 1); delete st.f[id];
        if (i <= 15) news(st, `${f.name} anuncia su retirada a los ${age} años (${f.w}-${f.l}${f.d ? '-' + f.d : ''}).`);
        if (i === 0) news(st, `El cinturón del ${d.name.toLowerCase()} pasa a ${st.f[L[0]].name}.`);
        const nf = genFighter(st, d.id, 56 + R() * 7, ri(21, 24), 2); nf.w = ri(3, 7); nf.l = ri(0, 1); nf.ko = Math.round(nf.w * .4); nf.sub = 0;
        st.f[nf.id] = nf; L.push(nf.id);
      }
    }
  }
  // the player's body: the older and more worn, the likelier the doctors stop it
  const m = me(st); if (!m) return; const age = ageMe(st);
  let p = age < 33 ? 0 : (age - 33) * .07 + Math.max(0, m.wear - 50) / 120;
  if (m.wear >= 100 || age >= 41) p = 1;
  if (p > 0 && R() < p) { st.phase = 'retired'; st.retireWhy = m.wear >= 70 ? `Los médicos te obligan a retirarte por el desgaste acumulado (${Math.round(m.wear)}/100).` : `Con ${age} años, tu cuerpo dice basta.`; }
  else if (p > .08) news(st, `Los médicos avisan: con ${age} años y un desgaste de ${Math.round(m.wear)}/100, el final de tu carrera se acerca.`);
}
function advance(st, weeks) {
  for (let i = 0; i < weeks && st.phase !== 'retired'; i++) {
    st.date++; aiWeek(st);
    if (st.date % 4 === 0) monthly(st);
    if (st.date % 52 === 0) yearly(st);
  }
}

/* ---------- offers ---------- */
function available(st, id) { const f = st.f[id]; return f && !f.me && !f.booked && f.injUntil <= st.date && st.date - (f.lastFoughtAt || -99) >= 8; }
function rematchOk(st, id) {
  const h = st.hist;
  if (h[0] && h[1] && h[0].oppId === id && h[1].oppId === id) return false;   // never three in a row
  if (h[0] && h[0].oppId === id) return true;                                  // one immediate rematch is fine
  return !h.some(x => x.oppId === id && st.date - x.date < 78);                // otherwise wait ~18 months
}
function genOffers(st) {
  const m = me(st), L = st.div[m.div], i = L.indexOf(m.id), top = i <= 5, out = [];
  const no = st.refused || {}, ok = id => id !== m.id && available(st, id) && rematchOk(st, id) && !(no[id] > st.date);
  const mk = (id, title) => { const [show, win] = purseFor(i, title, st.defenses); return {opp: id, title, weeks: title ? 10 : 8, show, win}; };
  if (i === 0) { for (let j = 1; j < 7 && out.length < 3; j++) if (ok(L[j])) out.push(mk(L[j], true)); }
  else {
    if ((i <= 2 || (i <= 4 && st.streak >= 3)) && ok(L[0])) out.push(mk(L[0], true));
    const lo = i > 15 ? Math.max(11, i - 7) : Math.max(1, i - 4), hi = Math.min(L.length - 1, i + (i > 15 ? 4 : 2));
    const cands = [];
    for (let j = lo; j <= hi; j++) if (j !== i && ok(L[j])) cands.push([L[j], j < i ? 0 : 1, R()]);
    const fresh = i > 15 && m.w + m.l < 3, xp = id => st.f[id].w + st.f[id].l;
    cands.sort((a, b) => fresh ? xp(a[0]) - xp(b[0]) : a[1] - b[1] || (st.streak >= 2 ? L.indexOf(a[0]) - L.indexOf(b[0]) : a[2] - b[2]));
    for (const [id] of cands) { if (out.length >= (top ? 3 : 1)) break; out.push(mk(id, false)); }
  }
  if (!top) out.length = Math.min(out.length, 1);
  st.offers = out; st.phase = 'offer';
  return out;
}
function canDecline(st) { return idxOf(st, st.me) <= 5; }
function declineOffers(st) {
  st.refused = st.refused || {}; for (const o of st.offers) st.refused[o.opp] = st.date + 16;
  st.offers = []; st.declined++; advance(st, 4);
  if (st.phase !== 'retired') { news(st, 'Rechazas las ofertas. La liga te propondrá otras.'); genOffers(st); }
}
function waitOffers(st) { advance(st, 3); if (st.phase !== 'retired') genOffers(st); }
function acceptOffer(st, k) {
  const o = st.offers[k], op = st.f[o.opp], m = me(st);
  op.booked = true;
  const r = R();
  const pref = aiPlan(op, m), plan = r < .7 ? pref : pick(Object.keys(PLANS).filter(p => p !== pref));
  st.camp = {...o, fightDate: st.date + o.weeks, blocks: o.weeks / 2, done: 0, log: [], scout: 0, setup: null, cw: m.walk, startW: m.walk, pref, oppPlan: plan, wi: null};
  st.offers = []; st.phase = 'setup';
  news(st, `Firmas para pelear contra ${op.name}${o.title ? ' por el cinturón' : ''} en ${dateLbl(st.camp.fightDate)}.`);
}
function campCost(setup) {
  return GYMS.find(g => g.id === setup.gym).cost + setup.coaches.length * STAFF.coach.cost + ['nutri', 'fisio', 'analista'].reduce((s, k) => s + (setup[k] ? STAFF[k].cost : 0), 0);
}
function startCamp(st, setup) {
  const c = campCost(setup); if (c > st.money) return false;
  st.money -= c; st.camp.setup = setup; st.camp.cost = c; st.phase = 'camp'; return true;
}

/* ---------- training ---------- */
function trainBlock(st, key, inten) {
  const m = me(st), c = st.camp, s = c.setup, D = DISC[key], I = INTENS[inten] || INTENS.normal, age = ageMe(st);
  const gym = GYMS.find(g => g.id === s.gym).mult, n = c.done + 1;
  let line, gains = {};
  if (st.inj > 0 && key !== 'descanso' && key !== 'estudio') { key = 'descanso'; }
  const D2 = DISC[key];
  for (const [k, w] of Object.entries(D2.gain)) {
    const coach = s.coaches.includes(key) ? 1.3 : 1;
    const room = clamp((m.pot - m.attr[k]) / 12, .03, 1);
    const g = 5.4 * w * gym * coach * growF(age, m.div) * room * I.g * (st.fat > 70 ? .6 : 1);
    const before = m.attr[k]; m.attr[k] = r1(Math.min(99, m.attr[k] + g)); if (m.attr[k] > before) gains[k] = r1(m.attr[k] - before);
  }
  const fat = D2.fat > 0 ? D2.fat * I.f : D2.fat;
  st.fat = r1(clamp(st.fat + fat - 4, 0, 100));
  if (key === 'estudio') c.scout = Math.min(3, c.scout + (s.analista ? 2 : 1));
  if (key === 'descanso' && st.inj > 0) st.inj = Math.max(0, st.inj - 1);
  m.wear = r1(Math.min(100, m.wear + ((D2.wear || 0) + (D2.fat > 0 ? I.wear : 0)) * (s.fisio ? .5 : 1)));
  // weight: the diet brings you down a bit each block
  const target = DIV[m.div].kg * (s.nutri ? 1.05 : 1.065);
  if (c.cw > target) c.cw = r1(c.cw - (c.cw - target) / Math.max(1, c.blocks - c.done) * (s.nutri ? 1 : .85));
  const g = Object.entries(gains).map(([k, v]) => `+${v} ${AN[k]}`).join(', ');
  line = `Semanas ${n * 2 - 1}-${n * 2}: ${D2.name}${D2.fat > 0 && key !== 'estudio' ? ` (${I.name.toLowerCase()})` : ''}${g ? ' → ' + g : ''}.`;
  if (key === 'estudio') line += ` Informe del rival: nivel ${c.scout} de 3.`;
  const risk = D2.fat > 10 ? (I.inj + (D2.risk || 0) + Math.max(0, st.fat - 55) / 80) * (s.fisio ? .55 : 1) : 0;
  let cancelled = false;
  if (R() < risk) {
    if (R() < .3) { cancelled = true; line += ' ¡Lesión grave! La pelea se cancela.'; }
    else { st.inj = 2; line += ' Lesión leve: llegarás tocado si no descansas.'; }
  }
  c.log.unshift(line); c.done++;
  advance(st, 2);
  if (st.phase === 'retired') return line;
  if (cancelled) {
    st.f[c.opp].booked = false; news(st, `${m.name} se lesiona y se cae de la pelea contra ${st.f[c.opp].name}.`);
    st.camp = null; st.phase = 'recovery'; st.recoverUntil = st.date + ri(8, 14); st.inj = 0; return line;
  }
  if (c.done >= c.blocks) st.phase = 'fightweek';
  return line;
}

/* ---------- fight week ---------- */
function weighIn(st) {
  const m = me(st), op = st.f[st.camp.opp], c = st.camp, s = c.setup, lim = DIV[m.div].kg;
  const cutM = Math.max(0, (c.cw - lim) / lim * 100), cutO = Math.max(0, (op.walk * .955 - lim) / lim * 100);
  const penM = Math.max(0, cutM - 4.5) * 1.4 * (s.nutri ? .5 : 1), penO = Math.max(0, cutO - 4.5) * 1.4 * .75;
  const missM = cutM > 7 && R() < (cutM - 7) * .18 * (s.nutri ? .5 : 1);
  c.wi = {lim, me: {from: c.cw, cut: r1(cutM), pen: r1(penM + (missM ? 2 : 0)), miss: missM, kg: missM ? r1(lim + .4 + R() * 1.2) : lim},
    op: {from: r1(op.walk * .955), cut: r1(cutO), pen: r1(penO), miss: false, kg: lim}};
  return c.wi;
}
function scoutInfo(st) {
  const c = st.camp, o = st.f[c.opp], m = me(st), lvl = c.scout, a = o.attr, notes = [];
  const word = v => v >= 85 ? 'Élite' : v >= 78 ? 'Muy bueno' : v >= 70 ? 'Bueno' : v >= 62 ? 'Normal' : 'Flojo';
  const attrs = ATTR.map(([k, n]) => ({k, n, v: lvl >= 3 ? Math.round(a[k]) : null, range: lvl === 2 ? [Math.round(a[k]) - 3, Math.round(a[k]) + 3] : null, word: lvl >= 1 ? word(a[k]) : null}));
  if (lvl >= 1) {
    const sorted = ATTR.map(([k, n]) => [k, n, a[k]]).sort((x, y) => y[2] - x[2]);
    notes.push(`Su mejor arma: ${sorted[0][1].toLowerCase()}. También destaca en ${sorted[1][1].toLowerCase()}.`);
    notes.push(`Su punto débil: ${sorted[7][1].toLowerCase()}.`);
    if (a.car < 66) notes.push('Se cansa: baja mucho el ritmo en los últimos rounds.');
    if (a.men < 66) notes.push('Mandíbula dudosa: lo han tumbado antes.');
    if (a.men > 82) notes.push('Mandíbula de hierro: muy difícil de noquear.');
    if (a.sue > 80) notes.push('Muy peligroso en el suelo: cuidado con las sumisiones.');
    if (a.luc > 80) notes.push('Gran luchador: te va a intentar derribar.');
  }
  if (lvl >= 2) notes.push(`Cómo suele pelear: ${{equilibrado:'mezcla todo sin arriesgar', presion:'sale a presionar y a cambiar golpes', contra:'espera atrás para contragolpear', suelo:'busca derribarte y controlarte', sumision:'busca derribarte y cazar la sumisión', ko:'va a por el KO desde el primer segundo'}[c.pref]}. Aunque a veces cambia de plan.`);
  if (lvl >= 3) notes.push(`Ha subido el volumen de trabajo con: ${aiPlan(o, m) === c.pref ? 'lo de siempre, no esperes sorpresas' : 'algo distinto a lo habitual'}.`);
  return {lvl, attrs, notes, last: o.last.filter(x => x && x.res)};
}
function fightOpts(st, plan) {
  const m = me(st), op = st.f[st.camp.opp], c = st.camp, [sa, sb] = sizeAdj(m, op), wi = c.wi;
  sa.car = (sa.car || 0) - wi.me.pen; sa.men = (sa.men || 0) - wi.me.pen * .6;
  sb.car = (sb.car || 0) - wi.op.pen; sb.men = (sb.men || 0) - wi.op.pen * .6;
  return {rounds: c.title ? 5 : 3, plans: [plan, c.oppPlan], mods: [S.fightMod(st.fat, st.inj > 0), 0], adj: [sa, sb], study: [c.scout * 1.3, 0]};
}
function finishFight(st, ft) {
  const r = ft.result, m = me(st), c = st.camp, op = st.f[c.opp], L = st.div[m.div];
  const win = r.winner === 0, draw = r.winner < 0, wasChamp = L.indexOf(m.id) === 0, title = c.title;
  op.booked = false; op.lastFoughtAt = st.date; op.fightAt = st.date + ri(16, 28);
  if (draw) { m.d++; op.d++; }
  else { const w = win ? m : op, l = win ? op : m; w.w++; l.l++; if (r.method === 'KO') w.ko++; if (r.method === 'SUM') w.sub++;
    w.last.unshift({res: 'V', m: r.method, opp: l.name}); l.last.unshift({res: 'D', m: r.method, opp: w.name}); applyRank(L, w.id, l.id, r.method);
    // a finish, or a long streak, earns an extra step up
    const k = L.indexOf(m.id); if (win && k > 1 && (r.method !== 'DEC' || st.streak >= 2)) { [L[k - 1], L[k]] = [L[k], L[k - 1]]; } }
  let pay = c.show + (win ? c.win : 0), bonus = 0, fine = 0;
  if (win && r.method !== 'DEC' && R() < .45) bonus = 50000;
  if (c.wi.me.miss) { fine = Math.round(c.show * .2); }
  const net = Math.round((pay + bonus - fine) * .9);
  st.money += net; st.earned += net;
  const hp = ft.f[0].hp, age = ageMe(st);
  // experience: every fight teaches something
  const exp = []; for (let i = 0; i < 3; i++) { const k = pick(['box','pat','luc','sue','def']); const g = r1(.6 * growF(age, m.div) * clamp((m.pot - m.attr[k]) / 12, .1, 1)); if (g > 0) { m.attr[k] = r1(Math.min(99, m.attr[k] + g)); exp.push(k); } }
  m.wear = r1(Math.min(100, m.wear + 1.5 + (100 - hp) * .08 + (!win && r.method === 'KO' ? 7 : 0)));
  if (!win && r.method === 'KO') m.attr.men = r1(Math.max(35, m.attr.men - 2));
  st.streak = win ? st.streak + 1 : 0;
  if (title && win) { if (wasChamp) st.defenses++; else { st.titles++; st.defenses = 0; } }
  if (title && !win && wasChamp) st.defenses = 0;
  const how = draw ? 'Empate' : r.method === 'DEC' ? r.kind : `${r.method === 'KO' ? 'KO/TKO' : 'Sumisión'}, R${r.round} ${Math.floor(r.time / 60)}:${String(r.time % 60).padStart(2, '0')}`;
  st.hist.unshift({date: st.date, oppId: op.id, opp: op.name, res: draw ? 'E' : win ? 'V' : 'D', how, title, net});
  news(st, title && win ? (wasChamp ? `${m.name} defiende el cinturón ante ${op.name}.` : `¡${m.name} es el nuevo campeón del ${DIV[m.div].name.toLowerCase()}!`) :
    draw ? `${m.name} y ${op.name} empatan.` : win ? `${m.name} vence a ${op.name} (${how}).` : `${op.name} vence a ${m.name} (${how}).`);
  const rec = 5 + ri(1, 4) + Math.round((100 - hp) / 18) + (!win && r.method === 'KO' ? 6 : 0);
  st.fat = 30; st.inj = 0; st.camp = null; st.phase = 'recovery'; st.recoverUntil = st.date + rec;
  return {net, pay, bonus, fine, rec, exp};
}
function finishRecovery(st) { advance(st, Math.max(0, st.recoverUntil - st.date) + ri(2, 5)); if (st.phase !== 'retired') genOffers(st); }
function changeDivision(st, dir) {
  const m = me(st), i = DIVS.findIndex(d => d.id === m.div), j = i + dir; if (j < 0 || j >= DIVS.length) return false;
  const from = st.div[m.div], idx = from.indexOf(m.id), to = st.div[DIVS[j].id];
  from.splice(idx, 1);
  if (idx === 0) news(st, `${m.name} deja vacante el cinturón del ${DIV[m.div].name.toLowerCase()}. ${st.f[from[0]].name} pasa a ser el campeón.`);
  const place = idx <= 5 ? 7 : idx <= 15 ? 13 : to.length;
  to.splice(Math.min(place, to.length), 0, m.id); m.div = DIVS[j].id;
  news(st, `${m.name} ${dir > 0 ? 'sube' : 'baja'} al ${DIVS[j].name.toLowerCase()}. Entra como ${rankLbl(to.indexOf(m.id))}.`);
  st.streak = 0; genOffers(st); return true;
}
function retire(st, why) { st.phase = 'retired'; st.retireWhy = why || 'Decides colgar los guantes.'; }

G.CAREER = {DIVS, DIV, COUNTRIES, NICKS, GYMS, DISC, STAFF, INTENS, LIVING, newWorld, createFighter, pickFighter, me, idxOf, rankLbl, ageOf, ageMe, dateLbl, yearOf,
  genOffers, canDecline, declineOffers, waitOffers, acceptOffer, campCost, startCamp, trainBlock, weighIn, scoutInfo, fightOpts, finishFight, finishRecovery,
  changeDivision, retire, aiPlan, sizeAdj, growF, purseFor, advance};
if (typeof module !== 'undefined') module.exports = G.CAREER;
})(typeof window !== 'undefined' ? window : globalThis);
