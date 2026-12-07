/* Golpe Final: the world and the career. Plain JS (no DOM): runs in the browser and under node. */
(function (G) {
'use strict';
const S = G.SIM, {ATTR, STYLES, PLANS, Fight, ovr, clamp} = S;
const AN = Object.fromEntries(ATTR);
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[R() * a.length | 0];
const gauss = () => (R() + R() + R() - 1.5) * 1.4;
const r1 = v => Math.round(v * 10) / 10;
const mm = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* peak: last age at full physical level. h: usual height range (cm) in the division. */
const DIVS = [
  {id:'gallo', name:'Peso gallo', kg:61, peak:31, h:[160,176]}, {id:'pluma', name:'Peso pluma', kg:66, peak:31, h:[163,180]},
  {id:'ligero', name:'Peso ligero', kg:70, peak:32, h:[166,184]}, {id:'welter', name:'Peso wélter', kg:77, peak:33, h:[170,189]},
  {id:'medio', name:'Peso medio', kg:84, peak:34, h:[175,194]}];
const DIV = Object.fromEntries(DIVS.map(d => [d.id, d]));
/* four promotions, from the local circuit to the best in the world. Levels are the average rating of each part of the roster. */
const ORGS = [
  {id:'circuito', name:'Circuito Regional', tier:0, lvl:'Baja', size:18, ranked:8, champ:64, top:61, bot:55, rest:[46,54], purse:.06, min:1500,
    desc:'Veladas pequeñas en pabellones. Aquí empieza casi todo el mundo.'},
  {id:'jaula', name:'Jaula de Hierro', tier:1, lvl:'Normal', size:20, ranked:10, champ:69, top:66, bot:59, rest:[49,57], purse:.14, min:3000,
    desc:'Promotora nacional con televisión. Buen escaparate para dar el salto.'},
  {id:'dominio', name:'Dominio MMA', tier:2, lvl:'Alta', size:22, ranked:12, champ:77, top:74, bot:64, rest:[53,61], purse:.35, min:6000,
    desc:'La segunda liga del mundo. Muchos de sus campeones acaban en Olimpo.'},
  {id:'olimpo', name:'Olimpo FC', tier:3, lvl:'Muy alta', size:26, ranked:15, champ:85, top:82.5, bot:67.8, rest:[57,66], purse:1, min:10000,
    desc:'La mejor organización del planeta. Su cinturón es el más importante.'}];
const ORG = Object.fromEntries(ORGS.map(o => [o.id, o]));
const LK = (org, div) => org + '/' + div;
const NAMES = {
  'España': [['Iker','Álvaro','Sergio','Pablo','Rubén','Adrián','Hugo','Marcos','Javier','Raúl'],['Salazar','Romero','Navarro','Gil','Serrano','Molina','Ortega','Iglesias','Vidal','Prieto']],
  'México': [['Diego','Jorge','Luis','Ricardo','Emilio','Raúl','Iván','Héctor','Omar','Saúl'],['Medina','Castañeda','Ruiz','Vargas','Ríos','Mendoza','Aguilar','Salinas','Treviño','Lozano']],
  'Brasil': [['Rafael','Lucas','Thiago','Mateus','Bruno','Caio','Felipe','Gustavo','Vitor','Renan'],['Duarte','Moreira','Rocha','Barbosa','Carvalho','Teixeira','Lima','Pereira','Nogueira','Freitas']],
  'EE. UU.': [['Tyler','Jamal','Marcus','Cody','Derek','Austin','Trevor','Darius','Kyle','Shane'],['Brooks','Carter','Bell','Hayes','Coleman','Fletcher','Reed','Walsh','Porter','Grady']],
  'Rusia': [['Ruslan','Artem','Dmitri','Kirill','Timur','Magomed','Arsen','Ilya','Said','Rustam'],['Bekov','Sokolov','Volkov','Karimov','Abdulaev','Gusev','Orlov','Zaitsev','Umarov','Tagirov']],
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
  'Colombia': [['Andrés','Camilo','Sebastián','Julián'],['Castillo','Restrepo','Ospina','Quintero']],
  'Turquía': [['Yusuf','Emre','Burak','Kerem'],['Demir','Yılmaz','Kaya','Aydın']],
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
  {id:'pro', name:'Gimnasio profesional', cost:6000, mult:.75, desc:'Buenos compañeros de sparring.'},
  {id:'top', name:'Gimnasio top', cost:25000, mult:.95, desc:'Entrenadores de nivel mundial.'},
  {id:'elite', name:'Centro de alto rendimiento', cost:70000, mult:1.15, desc:'Lo mejor que se puede pagar.'}];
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
  coach:{name:'Entrenador especialista', cost:6000, desc:'Por disciplina: +30 % de mejora en ella.'},
  nutri:{name:'Nutricionista', cost:5000, desc:'Bajas mejor de peso y el corte te debilita la mitad.'},
  fisio:{name:'Fisioterapeuta', cost:6000, desc:'Menos lesiones y menos desgaste.'},
  analista:{name:'Analista de vídeo', cost:4000, desc:'Cada semana de estudio del rival rinde el doble.'}};
const INTENS = {suave:{name:'Suave', g:.6, f:.55, inj:0, wear:0}, normal:{name:'Normal', g:1, f:1, inj:.015, wear:.2}, duro:{name:'Duro', g:1.35, f:1.6, inj:.05, wear:.8}};
const LIVING = 800; // monthly
/* representatives: they take a cut of every purse, negotiate better money and get the bigger promotions to call */
const AGENTS = {
  local:{name:'Representante local', cut:.10, q:1, bonus:0, desc:'Conoce a los promotores de la zona.'},
  nacional:{name:'Agencia nacional', cut:.15, q:2, bonus:.12, desc:'Bolsas un 12 % más altas y más contactos.', req:'3 victorias o estar en Jaula de Hierro o más arriba'},
  inter:{name:'Agencia internacional', cut:.20, q:3, bonus:.25, desc:'Bolsas un 25 % más altas y llamadas de las grandes.', req:'estar en Dominio MMA u Olimpo FC, o en el top 3 de Jaula de Hierro'}};
/* investments */
const PROPS = [
  {id:'piso', name:'Piso pequeño', price:90000, rent:.06, vac:.08, desc:'Fácil de alquilar.'},
  {id:'centro', name:'Piso en el centro', price:220000, rent:.05, vac:.06, desc:'Se revaloriza bien.'},
  {id:'local', name:'Local comercial', price:300000, rent:.075, vac:.22, desc:'Renta alta, pero a veces se queda vacío.'},
  {id:'casa', name:'Casa con jardín', price:420000, rent:.045, vac:.08, desc:'Inquilinos estables.'},
  {id:'edificio', name:'Edificio de apartamentos', price:1500000, rent:.06, vac:.03, desc:'Varios pisos: casi nunca se queda sin renta.'},
  {id:'villa', name:'Villa de lujo', price:3000000, rent:.04, vac:.15, desc:'Alquiler de temporada para famosos.'}];
const CARS = [
  {id:'util', name:'Utilitario', price:15000}, {id:'berlina', name:'Berlina alemana', price:48000}, {id:'suv', name:'SUV de lujo', price:95000},
  {id:'deportivo', name:'Deportivo', price:180000}, {id:'super', name:'Superdeportivo', price:420000}, {id:'hiper', name:'Hiperdeportivo', price:1400000}];
function growF(age, div) {
  const a = age - (DIV[div].peak - 31);
  return a <= 23 ? 1.2 : a <= 26 ? 1.05 : a <= 29 ? .85 : a <= 31 ? .6 : a <= 33 ? .4 : .2;
}
/* purse table of Olimpo FC; the smaller promotions pay a fraction of it */
function purseFor(org, idx, title, defenses) {
  const o = ORG[org], RK = o.ranked, j = idx === 0 ? 0 : idx > RK ? 16 : Math.max(1, Math.round(idx * 15 / RK));
  let t;
  if (title && j === 0) t = [500000 + 100000 * defenses, 200000];
  else if (title) t = [300000, 150000];
  else if (j === 1) t = [180000, 120000];
  else if (j <= 5) t = [100000, 100000];
  else if (j <= 10) t = [50000, 50000];
  else if (j <= 15) t = [25000, 25000];
  else t = [10000, 10000];
  return t.map(v => Math.max(o.min, Math.round(v * o.purse / 500) * 500));
}
/* height the body can have at the division's walking weight (body mass index 21.5 to 28) */
function heightRange(div) {
  const walk = DIV[div].kg * 1.09;
  return [Math.max(150, Math.ceil(100 * Math.sqrt(walk / 28))), Math.min(203, Math.floor(100 * Math.sqrt(walk / 21.5)))];
}
const cmLbl = cm => (cm / 100).toFixed(2).replace('.', ',') + ' m';

/* ---------- world generation ---------- */
function mkName(st, country) {
  const [fn, ln] = NAMES[country];
  for (let i = 0; i < 40; i++) { const n = `${pick(fn)} ${pick(ln)}`; if (!st.names[n]) { st.names[n] = 1; return n; } }
  for (const c of [...COUNTRIES].sort(() => R() - .5)) { const [a, b] = NAMES[c]; for (let i = 0; i < 20; i++) { const n = `${pick(a)} ${pick(b)}`; if (!st.names[n]) { st.names[n] = 1; st.lastCountry = c; return n; } } }
  return `${pick(fn)} ${pick(ln)} ${ri(2, 9)}`;
}
function body(f) {
  const D = DIV[f.div], mid = (D.h[0] + D.h[1]) / 2;
  f.cm = Math.round(clamp(mid + gauss() * 3.4, D.h[0], D.h[1]));
  f.reach = Math.round(f.cm + 2 + gauss() * 2.6);
  return (f.cm - mid) / (D.h[1] - D.h[0]);
}
function genFighter(st, org, div, level, age, potBonus) {
  st.lastCountry = null; const c0 = pick(COUNTRIES), name = mkName(st, c0), country = st.lastCountry || c0; delete st.lastCountry;
  const style = pick(STYLE_BIAS[country] || Object.keys(STYLES)), sb = STYLES[style], attr = {};
  for (const [k] of ATTR) attr[k] = r1(clamp(level + sb[k] + gauss() * 3, 30, 96));
  const pot = Math.round(age < 26 ? level + 6 + R() * 12 + (potBonus || 0) : age < 30 ? level + 2 + R() * 6 : level + R() * 2);
  const w = Math.max(0, Math.round((age - 21) * 1.1 + (level - 55) / 3 + R() * 4)), l = Math.round(R() * 3.5 + (level < 66 ? R() * 3 : 0));
  const id = 'f' + (st.seq++);
  const f = {id, name, nick: R() < .4 ? pick(NICKS) : '', country, style, org, div, attr, pot,
    bw: st.date - age * 52 - ri(0, 51), wear: r1(clamp((age - 22) * 2.2 + R() * 10, 0, 60)),
    w, l, d: 0, ko: Math.round(w * (style === 'Pegador' ? .6 : .33)), sub: Math.round(w * (style === 'Jiu-jitsu' ? .5 : .14)),
    last: [], fightAt: st.date + ri(0, 26), booked: false, injUntil: 0};
  const tall = body(f);
  f.walk = r1(DIV[div].kg * (1.075 + tall * .06 + R() * .035));
  return f;
}
function levelAt(o, i) {
  if (i === 0) return o.champ + R() * 2;
  if (i <= o.ranked) return o.top - (i - 1) * (o.top - o.bot) / Math.max(1, o.ranked - 1) + gauss();
  return o.rest[0] + R() * (o.rest[1] - o.rest[0]);
}
function fillList(st, o, d) {
  const L = [];
  for (let i = 0; i < o.size; i++) {
    const level = levelAt(o, i), age = i === 0 ? ri(27, 33) : i <= o.ranked ? ri(24, 34) : R() < .55 ? ri(20, 25) : ri(27, 35);
    const f = genFighter(st, o.id, d.id, level, age); st.f[f.id] = f; L.push(f.id);
  }
  st.div[LK(o.id, d.id)] = L;
}
function newWorld() {
  const st = {v: 3, date: 0, f: {}, div: {}, seq: 0, names: {}, news: [], hist: [], me: null, money: 0, phase: 'offer', offers: [],
    camp: null, fat: 15, inj: 0, recoverUntil: 0, streak: 0, defenses: 0, titles: 0, champTier: -1, bestTier: 0, earned: 0, declined: 0,
    sel: 'boxeo', inten: 'normal', agent: 'local', assets: [], replays: [], seenReplay: 0, mode: 'fighter', contract: null};
  for (const o of ORGS) for (const d of DIVS) fillList(st, o, d);
  return st;
}
/* old saves (one single league) become Olimpo FC, and the other three promotions are created around it */
function migrate(st) {
  if (!st || st.v === 3) return st;
  if (st.v !== 2) return null;
  const old = st.div; st.div = {};
  for (const d of DIVS) st.div[LK('olimpo', d.id)] = old[d.id] || [];
  for (const f of Object.values(st.f)) { f.org = 'olimpo'; if (!f.cm) body(f); }
  for (const o of ORGS) if (o.id !== 'olimpo') for (const d of DIVS) fillList(st, o, d);
  Object.assign(st, {v: 3, champTier: st.titles > 0 ? 3 : -1, bestTier: 3, agent: 'local', assets: [], replays: [], seenReplay: 0, mode: 'fighter', contract: null});
  return st;
}
/* the player's own new fighter: 25 years old, 0-0, in the local circuit */
function createFighter(st, {name, nick, country, style, div, cm}) {
  const sb = STYLES[style], attr = {}, [hMin, hMax] = heightRange(div);
  for (const [k] of ATTR) attr[k] = r1(clamp(58 + sb[k] * .8 + gauss() * 2, 40, 80));
  const id = 'f' + (st.seq++), h = Math.round(clamp(cm || (hMin + hMax) / 2, hMin, hMax));
  const f = {id, name, nick: nick || '', country, style, org: 'circuito', div, attr, pot: Math.round(86 + R() * 8), bw: -25 * 52 - ri(0, 20),
    cm: h, reach: h + ri(-1, 6), walk: r1(DIV[div].kg * 1.09), wear: 2, w: 0, l: 0, d: 0, ko: 0, sub: 0, last: [], fightAt: 1e9, booked: false, injUntil: 0, me: true};
  st.f[id] = f; st.div[LK('circuito', div)].push(id); st.names[name] = 1;
  setMe(st, id, 20000);
  return f;
}
function pickFighter(st, id) {
  const f = st.f[id], i = idxOf(st, id), t = ORG[f.org].tier, RK = ORG[f.org].ranked; f.me = true; f.fightAt = 1e9;
  const table = [[15000, 15000, 15000], [40000, 25000, 15000], [100000, 50000, 20000], [250000, 120000, 20000]][t];
  setMe(st, id, i <= 5 ? table[0] : i <= RK ? table[1] : table[2]);
}
function setMe(st, id, money) {
  st.me = id; st.money = money; const f = st.f[id];
  st.bestTier = ORG[f.org].tier;
  news(st, `${f.name} empieza su carrera como ${rankLbl(idxOf(st, id), f.org).toLowerCase()} del ${DIV[f.div].name.toLowerCase()} en ${ORG[f.org].name}.`);
  genOffers(st);
}

/* ---------- helpers ---------- */
const me = st => st.f[st.me];
const listOf = (st, f) => st.div[LK(f.org, f.div)];
const idxOf = (st, id) => listOf(st, st.f[id]).indexOf(id);
const rankLbl = (i, org) => i === 0 ? 'Campeón' : i <= ORG[org || 'olimpo'].ranked ? '#' + i : 'Sin ranking';
const ageMe = st => ageOf(me(st), st.date);
const halted = st => st.phase === 'retired' || st.phase === 'coachpick' || st.phase === 'coachend';
const topN = org => Math.min(5, Math.ceil(ORG[org].ranked / 3));
function news(st, s) { st.news.unshift(`${dateLbl(st.date)}: ${s}`); st.news.length = Math.min(st.news.length, 50); }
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
/* a fight run step by step and kept, so the player can watch it later */
function record(ft) {
  const steps = [];
  while (!ft.done) {
    const stamp = `R${ft.round} ${mm(ft.t + 10)}`, ev = ft.step();
    steps.push([stamp, ev.map(e => ({k: e.k, by: e.by, hit: e.hit, big: e.big, text: e.text})), ...ft.f.map(x => Math.round(x.hp)), ...ft.f.map(x => Math.round(x.stam)), ft.round, ft.t]);
  }
  return steps;
}
function aiFight(st, key, aId, bId, title) {
  const a = st.f[aId], b = st.f[bId], [adjA, adjB] = sizeAdj(a, b), L = st.div[key], [org, d] = key.split('/');
  const ft = new Fight(a, b, {rounds: title ? 5 : 3, plans: [aiPlan(a, b), aiPlan(b, a)], adj: [adjA, adjB]});
  const m = me(st), watch = title && m && m.org === org;
  const pre = watch ? {a: {id: a.id, name: a.name, nick: a.nick, rec: `${a.w}-${a.l}${a.d ? '-' + a.d : ''}`}, b: {id: b.id, name: b.name, nick: b.nick, rec: `${b.w}-${b.l}${b.d ? '-' + b.d : ''}`}, champ: L[0] === a.id ? 0 : 1} : null;
  const steps = watch ? record(ft) : null;
  const r = watch ? ft.result : ft.runAll();
  for (const [x, X] of [[a, ft.f[0]], [b, ft.f[1]]]) { x.wear = r1(Math.min(100, x.wear + 1.5 + (100 - X.hp) * .08)); x.fightAt = st.date + ri(16, 30); x.lastFoughtAt = st.date; }
  if (watch) {
    st.rseq = (st.rseq || 0) + 1;
    st.replays.unshift({id: st.rseq, org, div: d, date: st.date, ...pre, rounds: ft.rounds, steps, res: r, tot: ft.f.map(x => x.tot)});
    st.replays.length = Math.min(st.replays.length, 6);
  }
  if (r.winner < 0) { a.d++; b.d++; a.last.unshift('E'); b.last.unshift('E'); return; }
  const w = r.winner === 0 ? a : b, l = r.winner === 0 ? b : a;
  w.w++; l.l++; if (r.method === 'KO') { w.ko++; l.wear = Math.min(100, l.wear + 6); l.attr.men = Math.max(35, l.attr.men - 1.5); l.fightAt += ri(6, 14); } if (r.method === 'SUM') w.sub++;
  w.last.unshift({res: 'V', m: r.method, opp: l.name}); l.last.unshift({res: 'D', m: r.method, opp: w.name});
  w.last.length = Math.min(w.last.length, 5); l.last.length = Math.min(l.last.length, 5);
  const wasChamp = L.indexOf(l.id) === 0;
  applyRank(L, w.id, l.id, r.method);
  const how = r.method === 'DEC' ? 'por decisión' : r.method === 'KO' ? `por KO en el round ${r.round}` : `por sumisión en el round ${r.round}`;
  const mine = m && m.org === org, myDiv = mine && m.div === d;
  if (title && (mine || org === 'olimpo')) news(st, `${ORG[org].name}: ` + (wasChamp ? `¡${w.name} es el nuevo campeón del ${DIV[d].name.toLowerCase()}! Gana a ${l.name} ${how}.` : `${w.name} retiene el cinturón del ${DIV[d].name.toLowerCase()} ante ${l.name} ${how}.`));
  else if (myDiv && Math.min(L.indexOf(w.id), L.indexOf(l.id)) <= ORG[org].ranked) news(st, `${w.name} vence a ${l.name} ${how}.`);
}
function aiWeek(st) {
  const m = me(st), mKey = m ? LK(m.org, m.div) : '', mIdx = m ? idxOf(st, m.id) : 99;
  for (const key of Object.keys(st.div)) {
    const L = st.div[key];
    const due = L.filter((id, i) => { const f = st.f[id]; if (f.me || f.booked || f.fightAt > st.date || f.injUntil > st.date) return false;
      if (i === 0 && key === mKey && mIdx <= 2) return false; // the champion waits for you
      return true; });
    const used = new Set();
    for (const id of due) {
      if (used.has(id)) continue;
      const i = L.indexOf(id); let best = null;
      for (const id2 of due) { if (id2 === id || used.has(id2)) continue; const dist = Math.abs(i - L.indexOf(id2)); if (dist <= 4 && (!best || dist < best[1])) best = [id2, dist]; }
      if (!best) { st.f[id].fightAt = st.date + ri(2, 5); continue; }
      used.add(id); used.add(best[0]);
      const [hi, lo] = i < L.indexOf(best[0]) ? [id, best[0]] : [best[0], id];
      aiFight(st, key, lo, hi, L.indexOf(hi) === 0);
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
  st.money -= LIVING;
}
/* each year the best of each promotion get signed by the one above, and the one above lets someone go */
function transfers(st) {
  const m = me(st);
  for (let t = 0; t < 3; t++) for (const d of DIVS) {
    const lo = ORGS[t], up = ORGS[t + 1], Lo = st.div[LK(lo.id, d.id)], Up = st.div[LK(up.id, d.id)];
    const free = id => { const f = st.f[id]; return f && !f.me && !f.booked; };
    let p = null;
    if (free(Lo[0]) && R() < .55) p = Lo[0]; else if (free(Lo[1]) && R() < .45) p = Lo[1]; else if (free(Lo[2]) && R() < .2) p = Lo[2];
    if (!p) continue;
    let q = null; for (let j = Up.length - 1; j > up.ranked; j--) if (free(Up[j])) { q = Up[j]; break; }
    if (!q) continue;
    const wasChamp = Lo[0] === p, P = st.f[p], Q = st.f[q];
    Lo.splice(Lo.indexOf(p), 1); Up.splice(Up.indexOf(q), 1);
    Up.push(p); P.org = up.id; Lo.splice(Math.min(Lo.length, Math.ceil(lo.ranked / 2)), 0, q); Q.org = lo.id;
    if (m && m.div === d.id && (m.org === lo.id || m.org === up.id)) {
      news(st, `${P.name} ficha por ${up.name}${wasChamp ? ` y deja vacante el cinturón de ${lo.name}` : ''}. ${Q.name} baja a ${lo.name}.`);
      if (wasChamp && m.org === lo.id && Lo[0] !== m.id) news(st, `${st.f[Lo[0]].name} es el nuevo campeón del ${d.name.toLowerCase()} de ${lo.name}.`);
    }
  }
}
function yearly(st) {
  news(st, `Empieza ${yearOf(st.date)}.`);
  const m0 = me(st);
  for (const key of Object.keys(st.div)) {
    const L = st.div[key], [org, div] = key.split('/'), o = ORG[org], d = DIV[div];
    for (const id of [...L]) {
      const f = st.f[id]; if (f.me || f.booked) continue;
      const age = ageOf(f, st.date), losing = f.last.slice(0, 3).filter(x => x && x.res === 'D').length === 3;
      let p = age < 33 ? (losing ? .08 : 0) : (age - 32) * .09 + f.wear / 250 + (losing ? .15 : 0);
      if (age >= 40) p = 1;
      if (R() < p) {
        const i = L.indexOf(id); L.splice(i, 1); delete st.f[id];
        const near = m0 && m0.div === div && (m0.org === org || org === 'olimpo');
        if (near && i <= o.ranked) news(st, `${f.name} anuncia su retirada a los ${age} años (${f.w}-${f.l}${f.d ? '-' + f.d : ''}).`);
        if (near && i === 0) news(st, `El cinturón del ${d.name.toLowerCase()} de ${o.name} pasa a ${st.f[L[0]].name}.`);
        const nf = genFighter(st, org, div, o.rest[0] - 2 + R() * (o.rest[1] - o.rest[0]), ri(21, 24), 2);
        nf.w = ri(1, 3 + o.tier * 2); nf.l = ri(0, 2); nf.ko = Math.round(nf.w * .4); nf.sub = 0;
        st.f[nf.id] = nf; L.push(nf.id);
      }
    }
  }
  transfers(st);
  yearlyAssets(st);
  const m = me(st); if (!m) return; const age = ageMe(st);
  // the body: the older and more worn, the likelier the doctors stop it
  let p = age < 33 ? 0 : (age - 33) * .07 + Math.max(0, m.wear - 50) / 120;
  if (m.wear >= 100 || age >= 41) p = 1;
  if (p > 0 && R() < p) {
    const why = m.wear >= 70 ? `Los médicos obligan a ${m.name} a retirarse por el desgaste acumulado (${Math.round(m.wear)}/100).` : `Con ${age} años, el cuerpo de ${m.name} dice basta.`;
    if (st.mode === 'coach') { news(st, why); traineeGone(st, true); }
    else { st.phase = 'retired'; st.retireWhy = why; }
  }
  else if (p > .08) news(st, `Los médicos avisan: con ${age} años y un desgaste de ${Math.round(m.wear)}/100, el final de la carrera de ${m.name} se acerca.`);
}
function advance(st, weeks) {
  for (let i = 0; i < weeks && !halted(st); i++) {
    st.date++; aiWeek(st);
    if (st.date % 4 === 0) monthly(st);
    if (st.date % 52 === 0) yearly(st);
    if (st.mode === 'coach' && st.coach && st.date >= st.coach.until && !halted(st)) endCoaching(st, 'Se cumplen tus diez años como entrenador.');
  }
}

/* ---------- investments ---------- */
const assetInfo = a => a.k === 'prop' ? PROPS.find(p => p.id === a.id) : CARS.find(c => c.id === a.id);
function buyAsset(st, k, id) {
  const it = (k === 'prop' ? PROPS : CARS).find(x => x.id === id); if (!it || st.money < it.price) return false;
  st.money -= it.price; st.assets.push({k, id, value: it.price, price: it.price, at: st.date, rent: 0});
  news(st, `Compras: ${it.name.toLowerCase()} por ${it.price.toLocaleString('es-ES')} €.`); return true;
}
function sellAsset(st, i) {
  const a = st.assets[i]; if (!a) return 0;
  const got = Math.round(a.value * (a.k === 'prop' ? .95 : 1)); st.money += got; st.assets.splice(i, 1);
  news(st, `Vendes: ${assetInfo(a).name.toLowerCase()} por ${got.toLocaleString('es-ES')} €.`); return got;
}
function yearlyAssets(st) {
  if (!st.assets || !st.assets.length) return;
  let rent = 0, upkeep = 0, empty = 0;
  for (const a of st.assets) {
    const it = assetInfo(a);
    if (a.k === 'prop') {
      a.rent = R() < it.vac ? 0 : Math.round(a.value * it.rent * (.9 + R() * .2));
      if (!a.rent) empty++;
      rent += a.rent; a.value = Math.round(a.value * (1 - .03 + R() * .09));
    } else { upkeep += Math.round(a.price * .03); a.value = Math.round(a.value * .84); }
  }
  st.money += rent - upkeep; st.rentTotal = (st.rentTotal || 0) + rent;
  if (rent || upkeep) news(st, `Inversiones del año: ${rent.toLocaleString('es-ES')} € de alquileres${empty ? ` (${empty} sin inquilino)` : ''}${upkeep ? ` y ${upkeep.toLocaleString('es-ES')} € de mantenimiento de coches` : ''}.`);
}
const assetsValue = st => (st.assets || []).reduce((s, a) => s + a.value, 0);

/* ---------- representatives and contracts ---------- */
function agentOk(st, id) {
  const m = me(st), t = ORG[m.org].tier;
  if (id === 'nacional') return m.w >= 3 || t >= 1;
  if (id === 'inter') return t >= 2 || (t === 1 && idxOf(st, m.id) <= 3);
  return true;
}
function setAgent(st, id) {
  if (!AGENTS[id] || !agentOk(st, id) || st.agent === id) return false;
  st.agent = id; news(st, `${me(st).name} firma con ${AGENTS[id].name.toLowerCase()}.`); return true;
}
/* after a win a bigger promotion may call: the better the record and the representative, the likelier */
function promoChance(st) {
  const m = me(st), o = ORG[m.org]; if (o.tier >= 3) return 0;
  const i = idxOf(st, m.id), nx = ORGS[o.tier + 1], q = AGENTS[st.agent].q + (st.mode === 'coach' ? Math.min(2, (st.coach.rep || 0) / 4) : 0);
  const p = .02 + .05 * Math.min(st.streak, 4) + (i === 0 ? .35 : i <= 3 ? .14 : i <= o.ranked ? .04 : 0) + q * .05 + (ovr(m) - nx.bot) / 34;
  return clamp(p, 0, .85);
}
function moveOrg(st, f, org) {
  const L = listOf(st, f), i = L.indexOf(f.id), from = ORG[f.org];
  L.splice(i, 1);
  if (i === 0) news(st, `El cinturón del ${DIV[f.div].name.toLowerCase()} de ${from.name} queda vacante: ${st.f[L[0]].name} pasa a ser el campeón.`);
  f.org = org; const T = listOf(st, f), o = ORG[org];
  T.splice(i === 0 && o.tier === from.tier + 1 ? Math.min(T.length, o.ranked + 1) : T.length, 0, f.id);
}
function acceptContract(st) {
  const c = st.contract, m = me(st); if (!c) return false;
  const from = ORG[m.org].name; moveOrg(st, m, c.org); st.contract = null; st.bestTier = Math.max(st.bestTier, ORG[c.org].tier);
  news(st, `${m.name} deja ${from} y firma con ${ORG[c.org].name}. Entra como ${rankLbl(idxOf(st, m.id), c.org).toLowerCase()}.`);
  genOffers(st); return true;
}
function declineContract(st) { if (st.contract) news(st, `${me(st).name} rechaza la oferta de ${ORG[st.contract.org].name}.`); st.contract = null; }

/* ---------- offers ---------- */
function available(st, id) { const f = st.f[id]; return f && !f.me && !f.booked && f.injUntil <= st.date && st.date - (f.lastFoughtAt || -99) >= 8; }
function rematchOk(st, id) {
  const h = st.hist;
  if (h[0] && h[1] && h[0].oppId === id && h[1].oppId === id) return false;   // never three in a row
  if (h[0] && h[0].oppId === id) return true;                                  // one immediate rematch is fine
  return !h.some(x => x.oppId === id && st.date - x.date < 78);                // otherwise wait ~18 months
}
function genOffers(st) {
  const m = me(st), L = listOf(st, m), i = L.indexOf(m.id), o = ORG[m.org], RK = o.ranked, top = i <= topN(m.org), out = [];
  const no = st.refused || {}, ok = id => id !== m.id && available(st, id) && rematchOk(st, id) && !(no[id] > st.date);
  const mk = (id, title) => { const [show, win] = purseFor(m.org, i, title, st.defenses); return {opp: id, title, weeks: title ? 10 : 8, show, win}; };
  if (i === 0) { for (let j = 1; j < 7 && out.length < 3; j++) if (ok(L[j])) out.push(mk(L[j], true)); }
  else {
    if ((i <= 2 || (i <= 4 && st.streak >= 3)) && ok(L[0])) out.push(mk(L[0], true));
    const lo = i > RK ? Math.max(RK - 4, i - 7) : Math.max(1, i - 4), hi = Math.min(L.length - 1, i + (i > RK ? 4 : 2));
    const cands = [];
    for (let j = lo; j <= hi; j++) if (j !== i && ok(L[j])) cands.push([L[j], j < i ? 0 : 1, R()]);
    const fresh = i > RK && m.w + m.l < 3, xp = id => st.f[id].w + st.f[id].l;
    cands.sort((a, b) => fresh ? xp(a[0]) - xp(b[0]) : a[1] - b[1] || (st.streak >= 2 ? L.indexOf(a[0]) - L.indexOf(b[0]) : a[2] - b[2]));
    for (const [id] of cands) { if (out.length >= (top ? 3 : 1)) break; out.push(mk(id, false)); }
  }
  if (!top) out.length = Math.min(out.length, 1);
  if (st.contract && st.contract.until < st.date) st.contract = null;
  st.offers = out; st.phase = 'offer';
  return out;
}
function canDecline(st) { return idxOf(st, st.me) <= topN(me(st).org); }
function declineOffers(st) {
  st.refused = st.refused || {}; for (const o of st.offers) st.refused[o.opp] = st.date + 16;
  st.offers = []; st.declined++; advance(st, 4);
  if (!halted(st)) { news(st, 'Rechazas las ofertas. La organización te propondrá otras.'); genOffers(st); }
}
function waitOffers(st) { advance(st, 3); if (!halted(st)) genOffers(st); }
function acceptOffer(st, k) {
  const o = st.offers[k], op = st.f[o.opp], m = me(st);
  op.booked = true;
  const pref = aiPlan(op, m), plan = R() < .7 ? pref : pick(Object.keys(PLANS).filter(p => p !== pref));
  st.camp = {...o, fightDate: st.date + o.weeks, blocks: o.weeks / 2, done: 0, log: [], scout: 0, setup: null, cw: m.walk, startW: m.walk, pref, oppPlan: plan, wi: null};
  st.offers = []; st.phase = 'setup'; st.contract = null;
  news(st, `${m.name} firma para pelear contra ${op.name}${o.title ? ' por el cinturón' : ''} en ${dateLbl(st.camp.fightDate)}.`);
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
  const m = me(st), c = st.camp, s = c.setup, I = INTENS[inten] || INTENS.normal, age = ageMe(st);
  const gym = GYMS.find(g => g.id === s.gym).mult, n = c.done + 1;
  let line, gains = {};
  if (st.inj > 0 && key !== 'descanso' && key !== 'estudio') { key = 'descanso'; }
  const D2 = DISC[key], spec = st.mode === 'coach' && st.coach && st.coach.spec;
  for (const [k, w] of Object.entries(D2.gain)) {
    const coach = (s.coaches.includes(key) ? 1.3 : 1) * (spec === key ? 1.2 : 1);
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
    else { st.inj = 2; line += ' Lesión leve: llegará tocado si no descansa.'; }
  }
  c.log.unshift(line); c.done++;
  advance(st, 2);
  if (halted(st)) return line;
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
  const dr = o.reach - m.reach;
  notes.push(`Mide ${cmLbl(o.cm)} con ${o.reach} cm de envergadura: ${Math.abs(dr) < 3 ? 'un alcance parecido al tuyo' : dr > 0 ? `${dr} cm más de alcance que tú` : `${-dr} cm menos de alcance que tú`}.`);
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
  const r = ft.result, m = me(st), c = st.camp, op = st.f[c.opp], L = listOf(st, m), o = ORG[m.org];
  const win = r.winner === 0, draw = r.winner < 0, wasChamp = L.indexOf(m.id) === 0, title = c.title;
  op.booked = false; op.lastFoughtAt = st.date; op.fightAt = st.date + ri(16, 28);
  if (draw) { m.d++; op.d++; }
  else { const w = win ? m : op, l = win ? op : m; w.w++; l.l++; if (r.method === 'KO') w.ko++; if (r.method === 'SUM') w.sub++;
    w.last.unshift({res: 'V', m: r.method, opp: l.name}); l.last.unshift({res: 'D', m: r.method, opp: w.name}); applyRank(L, w.id, l.id, r.method);
    // a finish, or a long streak, earns an extra step up
    const k = L.indexOf(m.id); if (win && k > 1 && (r.method !== 'DEC' || st.streak >= 2)) { [L[k - 1], L[k]] = [L[k], L[k - 1]]; } }
  const ag = AGENTS[st.agent] || AGENTS.local, coach = st.mode === 'coach';
  const pay = Math.round((c.show + (win ? c.win : 0)) * (1 + ag.bonus));
  let bonus = 0, fine = 0;
  if (win && r.method !== 'DEC' && R() < .45) bonus = Math.max(o.min, Math.round(50000 * o.purse / 500) * 500);
  if (c.wi.me.miss) { fine = Math.round(c.show * .2); }
  const gross = pay + bonus - fine, cut = coach ? .30 : 1 - ag.cut, net = Math.round(gross * cut);
  st.money += net; st.earned += net;
  const hp = ft.f[0].hp, age = ageMe(st);
  // experience: every fight teaches something
  const exp = []; for (let i = 0; i < 3; i++) { const k = pick(['box','pat','luc','sue','def']); const g = r1(.6 * growF(age, m.div) * clamp((m.pot - m.attr[k]) / 12, .1, 1)); if (g > 0) { m.attr[k] = r1(Math.min(99, m.attr[k] + g)); exp.push(k); } }
  m.wear = r1(Math.min(100, m.wear + 1.5 + (100 - hp) * .08 + (!win && r.method === 'KO' ? 7 : 0)));
  if (!win && r.method === 'KO') m.attr.men = r1(Math.max(35, m.attr.men - 2));
  st.streak = win ? st.streak + 1 : 0;
  if (title && win) { if (wasChamp) st.defenses++; else { st.titles++; st.defenses = 0; } st.champTier = Math.max(st.champTier, o.tier); }
  if (title && !win && wasChamp) st.defenses = 0;
  if (coach) { const k = st.coach; if (win) { k.w++; k.rep += title ? 3 : .5; if (title && !wasChamp) k.titles++; } else if (!draw) { k.l++; k.rep = Math.max(0, k.rep - .2); } }
  const how = draw ? 'Empate' : r.method === 'DEC' ? r.kind : `${r.method === 'KO' ? 'KO/TKO' : 'Sumisión'}, R${r.round} ${Math.floor(r.time / 60)}:${String(r.time % 60).padStart(2, '0')}`;
  st.hist.unshift({date: st.date, oppId: op.id, opp: op.name, res: draw ? 'E' : win ? 'V' : 'D', how, title, net, org: m.org});
  news(st, title && win ? (wasChamp ? `${m.name} defiende el cinturón de ${o.name} ante ${op.name}.` : `¡${m.name} es el nuevo campeón del ${DIV[m.div].name.toLowerCase()} de ${o.name}!`) :
    draw ? `${m.name} y ${op.name} empatan.` : win ? `${m.name} vence a ${op.name} (${how}).` : `${op.name} vence a ${m.name} (${how}).`);
  const rec = 5 + ri(1, 4) + Math.round((100 - hp) / 18) + (!win && r.method === 'KO' ? 6 : 0);
  st.fat = 30; st.inj = 0; st.camp = null; st.phase = 'recovery'; st.recoverUntil = st.date + rec;
  // the promotions move: a call from above after a win, or the door after a bad run
  let contract = null, cutFrom = null;
  if (win && R() < promoChance(st)) {
    const q = AGENTS[st.agent].q, i = L.indexOf(m.id);
    const up = o.tier + 1 < 3 && R() < .06 * q + (i === 0 ? .15 : 0) ? 2 : 1;
    contract = ORGS[Math.min(3, o.tier + up)].id; st.contract = {org: contract, until: st.date + rec + 12};
    news(st, `¡${ORG[contract].name} quiere fichar a ${m.name}!`);
  }
  if (!win && o.tier > 0 && L.indexOf(m.id) > o.ranked && st.hist.slice(0, 3).filter(h => h.res === 'D' && h.org === m.org).length === 3) {
    cutFrom = o.name; moveOrg(st, m, ORGS[o.tier - 1].id); st.contract = null;
    news(st, `${o.name} no renueva a ${m.name} tras tres derrotas seguidas. Vuelve a ${ORG[m.org].name}.`);
  }
  return {net, pay, bonus, fine, rec, exp, gross, cut: coach ? .30 : ag.cut, coach, contract, cutFrom};
}
function finishRecovery(st) { advance(st, Math.max(0, st.recoverUntil - st.date) + ri(2, 5)); if (!halted(st)) genOffers(st); }
function changeDivision(st, dir) {
  const m = me(st), i = DIVS.findIndex(d => d.id === m.div), j = i + dir; if (j < 0 || j >= DIVS.length) return false;
  const from = listOf(st, m), idx = from.indexOf(m.id), o = ORG[m.org];
  from.splice(idx, 1);
  if (idx === 0) news(st, `${m.name} deja vacante el cinturón del ${DIV[m.div].name.toLowerCase()}. ${st.f[from[0]].name} pasa a ser el campeón.`);
  m.div = DIVS[j].id; const to = listOf(st, m);
  const place = idx <= 5 ? Math.ceil(o.ranked / 2) : idx <= o.ranked ? o.ranked - 2 : to.length;
  to.splice(Math.min(place, to.length), 0, m.id);
  news(st, `${m.name} ${dir > 0 ? 'sube' : 'baja'} al ${DIVS[j].name.toLowerCase()}. Entra como ${rankLbl(to.indexOf(m.id), m.org).toLowerCase()}.`);
  st.streak = 0; genOffers(st); return true;
}
function retire(st, why) { st.phase = 'retired'; st.retireWhy = why || 'Decides colgar los guantes.'; }

/* ---------- after the gloves: ten years as a coach ---------- */
const BEST_DISC = {box:'boxeo', pat:'muay', luc:'lucha', sue:'bjj', car:'fisico', pot:'fisico', def:'muay', men:'fisico'};
function coachGrade(st) { return st.champTier >= 2 ? 2 : st.champTier >= 0 || st.bestTier >= 2 ? 1 : 0; }
function startCoaching(st) {
  const m = me(st), grade = coachGrade(st);
  const best = ATTR.map(([k]) => [k, m.attr[k]]).filter(([k]) => k !== 'men').sort((a, b) => b[1] - a[1])[0][0];
  st.coach = {from: st.date, until: st.date + 520, rep: [0, 4, 8][grade], grade, w: 0, l: 0, titles: 0, n: 0, spec: BEST_DISC[best],
    legacy: {name: m.name, rec: `${m.w}-${m.l}${m.d ? '-' + m.d : ''}`, titles: st.titles, champTier: st.champTier, bestTier: st.bestTier, earned: st.earned}};
  const L = listOf(st, m); L.splice(L.indexOf(m.id), 1); delete st.f[m.id];
  st.mode = 'coach'; st.me = null; st.camp = null; st.offers = []; st.contract = null;
  news(st, `${st.coach.legacy.name} empieza su etapa como entrenador.`);
  st.reports = genReports(st); st.phase = 'coachpick';
}
/* prospects the coach can sign: a weak past (or a weak reputation) only brings one weak prospect */
function genReports(st) {
  const k = st.coach, g = k.rep >= 8 ? 2 : k.rep >= 4 ? 1 : 0, n = g === 0 && k.n === 0 ? 1 : 3, out = [];
  for (let i = 0; i < n; i++) {
    const org = g === 2 ? pick(['jaula', 'dominio']) : g === 1 ? pick(['circuito', 'jaula']) : 'circuito', d = pick(DIVS).id;
    const level = g === 2 ? 57 + R() * 6 : g === 1 ? 52 + R() * 5 : 47 + R() * 4, age = ri(20, 23);
    const f = genFighter(st, org, d, level, age);
    f.pot = Math.round(g === 2 ? 84 + R() * 9 : g === 1 ? 74 + R() * 10 : 62 + R() * 9);
    f.w = ri(1, 4 + g * 2); f.l = ri(0, 2); f.ko = Math.round(f.w * .4); f.sub = Math.round(f.w * .15); f.wear = r1(R() * 6);
    st.f[f.id] = f; const L = st.div[LK(org, d)]; L.push(f.id); out.push(f.id);
  }
  return out;
}
function takeTrainee(st, id) {
  const f = st.f[id]; if (!f) return false;
  f.me = true; f.fightAt = 1e9; f.booked = false; st.me = id; st.coach.n++;
  Object.assign(st, {hist: [], streak: 0, defenses: 0, titles: 0, fat: 15, inj: 0, camp: null, contract: null, reports: null, agent: 'local'});
  st.bestTier = ORG[f.org].tier; st.champTier = -1;
  news(st, `Empiezas a entrenar a ${f.name} (${f.w}-${f.l}) en ${ORG[f.org].name}.`);
  genOffers(st); return true;
}
/* the trainee leaves: released back to the world, or retired for good */
function traineeGone(st, retired) {
  const m = me(st); if (!m) return;
  if (st.camp) { const op = st.f[st.camp.opp]; if (op) op.booked = false; }
  if (retired) { const L = listOf(st, m); L.splice(L.indexOf(m.id), 1); delete st.f[m.id]; }
  else { m.me = false; m.fightAt = st.date + ri(4, 10); }
  st.me = null; st.camp = null; st.offers = []; st.contract = null;
  st.reports = genReports(st); st.phase = 'coachpick';
}
function releaseTrainee(st) { const m = me(st); if (m) news(st, `Dejas de entrenar a ${m.name}.`); traineeGone(st, false); }
function endCoaching(st, why) {
  const m = me(st); if (m) { m.me = false; m.fightAt = st.date + ri(4, 10); if (st.camp) { const op = st.f[st.camp.opp]; if (op) op.booked = false; } }
  st.me = null; st.camp = null; st.phase = 'coachend'; st.retireWhy = why || 'Decides dejar los entrenamientos.';
}

G.CAREER = {DIVS, DIV, ORGS, ORG, LK, COUNTRIES, NICKS, GYMS, DISC, STAFF, INTENS, LIVING, AGENTS, PROPS, CARS,
  newWorld, migrate, createFighter, pickFighter, me, listOf, idxOf, rankLbl, ageOf, ageMe, dateLbl, yearOf, halted, heightRange, cmLbl, topN,
  genOffers, canDecline, declineOffers, waitOffers, acceptOffer, campCost, startCamp, trainBlock, weighIn, scoutInfo, fightOpts, finishFight, finishRecovery,
  changeDivision, retire, aiPlan, sizeAdj, growF, purseFor, advance, agentOk, setAgent, promoChance, acceptContract, declineContract,
  buyAsset, sellAsset, assetInfo, assetsValue, startCoaching, genReports, takeTrainee, releaseTrainee, endCoaching, coachGrade};
if (typeof module !== 'undefined') module.exports = G.CAREER;
})(typeof window !== 'undefined' ? window : globalThis);
