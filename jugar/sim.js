/* Golpe Final: fight simulation and data. Plain JS, no engine: runs in the browser and under node. */
(function (G) {
'use strict';
const ATTR = [['box','Boxeo'],['pat','Patadas'],['luc','Lucha'],['sue','Suelo'],['def','Defensa'],['men','Mandíbula'],['car','Cardio'],['pot','Potencia']];
const STYLES = {
  'Boxeador':  {box:9,pat:-4,luc:-6,sue:-7,def:5,men:2,car:0,pot:5},
  'Kickboxer': {box:3,pat:10,luc:-6,sue:-6,def:3,men:0,car:2,pot:2},
  'Luchador':  {box:-4,pat:-6,luc:11,sue:4,def:0,men:2,car:7,pot:0},
  'Jiu-jitsu': {box:-5,pat:-4,luc:3,sue:13,def:-1,men:0,car:2,pot:-3},
  'Completo':  {box:3,pat:2,luc:3,sue:2,def:2,men:0,car:2,pot:0},
  'Pegador':   {box:6,pat:1,luc:-4,sue:-7,def:-4,men:4,car:-4,pot:13},
};
const DIVS = [
  {id:'pluma', name:'Peso pluma', kg:66, roster:[
    ['Rafael Duarte','El Halcón','Brasil','Completo',30],['Iker Salazar','El Martillo','España','Pegador',27],
    ['Levan Gelashvili','','Georgia','Luchador',29],['Tomás Ferreyra','El Gaucho','Argentina','Kickboxer',31],
    ['Kenji Morita','','Japón','Jiu-jitsu',28],['Jamal Carter','Smooth','EE. UU.','Boxeador',26],
    ['Callum Byrne','','Irlanda','Kickboxer',25],['Diego Ortega','Diablo','México','Boxeador',24],
    ['Yusuf Demir','','Turquía','Luchador',23],['Artem Sokolov','','Rusia','Jiu-jitsu',22]]},
  {id:'ligero', name:'Peso ligero', kg:70, roster:[
    ['Ruslan Bekov','El Oso','Rusia','Luchador',31],['Lucas Moreira','Anaconda','Brasil','Jiu-jitsu',29],
    ['Nico Bianchi','','Italia','Kickboxer',28],['Jorge Medina','Toro','México','Pegador',30],
    ['Tyler Brooks','','EE. UU.','Completo',27],['Omar Haddad','','Francia','Boxeador',26],
    ['Erik Lindqvist','El Vikingo','Suecia','Luchador',28],['Kaito Shimizu','','Japón','Kickboxer',24],
    ['Andrés Castillo','','Colombia','Pegador',25],['Samir Karimov','','Azerbaiyán','Luchador',22]]},
  {id:'pesado', name:'Peso pesado', kg:120, roster:[
    ['Viktor Draganov','La Montaña','Bulgaria','Pegador',33],['Marcus Bell','','EE. UU.','Luchador',31],
    ['Tevita Fonua','','Tonga','Pegador',30],['Cédric Ndiaye','','Francia','Completo',29],
    ['Mateus Rocha','','Brasil','Jiu-jitsu',32],['Bogdan Petrenko','','Ucrania','Kickboxer',30],
    ['Jonas Weber','','Alemania','Boxeador',28],['Dante Russo','','EE. UU.','Pegador',27],
    ['Hiroshi Tanaka','','Japón','Jiu-jitsu',26],['Aleksandr Morozov','','Rusia','Luchador',24]]},
];
const PLANS = {
  equilibrado: {name:'Equilibrado', desc:'Un poco de todo. Sin riesgos especiales.', aggr:1, s:1, k:1, t:1, sub:1, drain:1, counter:0},
  presion:     {name:'Presión de pie', desc:'Ir hacia delante y pegar mucho. Gasta más cardio.', aggr:1.4, s:1.3, k:1.15, t:.5, sub:.8, drain:1.3, counter:0},
  contra:      {name:'Contragolpe', desc:'Esperar el error y castigarlo. Bueno contra los que atacan mucho.', aggr:.7, s:1, k:.8, t:.5, sub:1, drain:.85, counter:.75},
  suelo:       {name:'Llevarlo al suelo', desc:'Derribos y control desde arriba. Gana rounds a los jueces.', aggr:1, s:.6, k:.45, t:1.8, sub:1.1, drain:1.1, counter:0},
  sumision:    {name:'Cazar la sumisión', desc:'Derribar y buscar la llave. Si no la encuentras, te vacías de cardio.', aggr:.95, s:.55, k:.45, t:1.7, sub:1.8, drain:1.1, counter:0},
  ko:          {name:'Buscar el KO', desc:'Ir a por el golpe definitivo. Más golpes potentes, pero dejas huecos para la contra y gastas mucho cardio.', aggr:1.35, s:1.3, k:1.1, t:.35, sub:.6, drain:1.35, counter:0, pw:1.9, exp:7},
  piernas:     {name:'Patadas a las piernas', desc:'Castigar los muslos con patadas bajas. Cada una frena al rival: se mueve peor, pega más flojo y defiende peor los derribos.', aggr:1.05, s:.8, k:2, kl:4, kh:.3, t:.4, sub:.8, drain:1.05, counter:0},
  altas:       {name:'Patadas altas', desc:'Buscar la patada a la cabeza. Puede acabar la pelea de golpe, pero si la fallas te pueden atrapar la pierna y derribarte.', aggr:1.1, s:.7, k:2, kl:.4, kh:3.5, t:.35, sub:.8, drain:1.25, counter:0, exp:4},
  clinch:      {name:'Clinch contra la jaula', desc:'Pegarlo a la valla con rodillazos y golpes cortos. Le cansa y gana rounds, pero hace poco daño. Va mejor con buena lucha.', aggr:1.05, s:.6, k:.5, t:.8, c:2.4, sub:.8, drain:1.1, counter:0},
  gnp:         {name:'Derribar y machacar', desc:'Llevarlo al suelo y golpear desde arriba. Con buen cardio y buen suelo lo tendrás abajo mucho rato.', aggr:1, s:.55, k:.4, t:1.9, sub:.45, gp:1.4, ctl:1.2, drain:1.15, counter:0},
};

const L = x => 1 / (1 + Math.exp(-x));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ovr = f => Math.round(ATTR.reduce((s, [k]) => s + f.attr[k], 0) / ATTR.length);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.4;

function genFighter(div, i) {
  const [name, nick, country, style, age] = div.roster[i];
  const base = 83 - i * 2.1, st = STYLES[style], attr = {};
  for (const [k] of ATTR) attr[k] = Math.round(clamp(base + st[k] + gauss() * 3, 40, 97));
  const wins = Math.round(11 + (9 - i) * 1.2 + Math.random() * 5), losses = Math.round(Math.random() * 3 + i * .25);
  return {id: div.id + i, name, nick, country, style, age, attr, pot: Math.round(base + 7 + (age < 27 ? 6 : 0) + Math.random() * 4),
    w: wins, l: losses, d: 0, ko: Math.round(wins * (style === 'Pegador' ? .6 : .35)), sub: Math.round(wins * (style === 'Jiu-jitsu' ? .5 : .15))};
}

/* ---------- the fight ---------- */
const TICK = 10, ROUND_S = 300;
const STRIKES = ['un directo', 'un jab', 'un gancho', 'un uppercut', 'una combinación', 'un cruzado'];
const KICKS = {low: ['una patada baja', 'una patada al muslo', 'una patada a la pantorrilla'], body: ['una patada al cuerpo', 'un rodillazo', 'una patada al hígado'], high: ['una patada alta', 'una patada a la cabeza']};
const KNEES = ['un rodillazo al cuerpo', 'un rodillazo', 'golpes cortos', 'un codazo'];
const SUBS = ['un mataleón', 'una guillotina', 'una palanca de brazo', 'un triángulo', 'una kimura'];

class Fight {
  /* a, b: fighters. opts: {rounds, plans:[p,p], mods:[n,n] (penalty or bonus to all), adj:[{attr:n},{}] (per attribute), study:[edge,edge]} */
  constructor(a, b, opts = {}) {
    this.rounds = opts.rounds || 3;
    const mods = (opts.mods || [0, 0]).map(m => m + gauss() * 3.6), study = opts.study || [0, 0], adj = opts.adj || [{}, {}];
    this.f = [a, b].map((F, i) => {
      const at = {}; for (const [k] of ATTR) at[k] = clamp(F.attr[k] + mods[i] + (adj[i][k] || 0), 20, 100);
      return {F, at, cm: F.cm || 178, reach: F.reach || F.cm || 180, hp: 100, stam: 100, maxStam: 100, leg: 0, legNote: false, plan: (opts.plans || [])[i] || 'equilibrado', study: study[i],
        tot: {sig: 0, sigAtt: 0, td: 0, tdAtt: 0, kd: 0, subAtt: 0, ctrl: 0, dmg: 0}, r: null};
    });
    this.round = 1; this.t = 0; this.pos = 'pie'; this.top = -1; this.done = false; this.result = null;
    this.cards = []; this.newRound();
  }
  newRound() { for (const x of this.f) x.r = {sig: 0, sigAtt: 0, td: 0, kd: 0, subAtt: 0, ctrl: 0, dmg: 0}; }
  nm(i) { return this.f[i].F.short || this.f[i].F.name.split(' ').slice(-1)[0]; }
  mult(i) { const x = this.f[i]; return (.62 + .38 * x.stam / 100) * (.75 + .25 * x.hp / 100) * (1 - Math.min(.3, x.leg * .012)); }
  P(i) { return PLANS[this.f[i].plan]; }
  // a matching study gives a small edge: you know their habits
  edge(i) { const s = this.f[i].study; return s === true ? 4 : (s || 0); }
  drain(i, v) { const x = this.f[i]; x.stam = clamp(x.stam - v * (135 - x.at.car) / 65 * this.P(i).drain, 0, x.maxStam); }
  hurt(att, def, dmg) {
    const d = this.f[def]; const real = dmg * (112 - d.at.men) / 58;
    d.hp = Math.max(0, d.hp - real); this.f[att].tot.dmg += real; this.f[att].r.dmg += real; return real;
  }
  finish(winner, method, text) {
    this.done = true; this.pos = 'pie';
    this.result = {winner, method, round: this.round, time: this.t, text};
    return {k: method === 'SUM' ? 'subwin' : 'ko', by: winner, text};
  }
  /* kick: false (hands), 'low', 'body' or 'high' */
  kickType(a) {
    const p = this.P(a), wl = .45 * (p.kl || 1), wb = .3, wh = .25 * (p.kh || 1), r = Math.random() * (wl + wb + wh);
    return r < wl ? 'low' : r < wl + wb ? 'body' : 'high';
  }
  strike(a, d, kick, counter) {
    const A = this.f[a], D = this.f[d], ev = [];
    if (kick === true) kick = this.kickType(a);
    const skill = kick ? A.at.pat : A.at.box;
    A.tot.sigAtt++; A.r.sigAtt++; this.drain(a, kick === 'high' ? 2.8 : kick ? 2 : 1.3);
    // reach: the longer arms land more from range (counters happen up close, so they don't count)
    const reach = counter ? 0 : clamp((A.reach - D.reach) / 36, -.28, .28);
    const off = {low: .1, body: -.35, high: -.5}[kick] ?? -.15;
    const acc = L((skill + this.edge(a) - D.at.def + (this.P(d).exp || 0)) / 24 + off + (counter ? .5 : 0) + reach) * this.mult(a) * 1.05;
    const what = kick ? pick(KICKS[kick]) : pick(STRIKES);
    if (Math.random() > acc) {
      ev.push({k: kick ? 'kick' : 'strike', by: a, hit: false, text: `${this.nm(d)} esquiva ${what} de ${this.nm(a)}.`});
      // a missed high kick can be caught and turned into a takedown
      if (kick === 'high' && !counter && Math.random() < .14 * D.at.luc / 75) {
        D.tot.td++; D.r.td++; this.pos = 'suelo'; this.top = d; this.drain(a, 1.5);
        ev.push({k: 'td', by: d, hit: true, text: `¡${this.nm(d)} atrapa la pierna y derriba a ${this.nm(a)}!`});
        return ev;
      }
      const cc = (this.P(d).counter + D.at.def / 400) * .5;
      if (!counter && Math.random() < cc) ev.push(...this.strike(d, a, false, true));
      return ev;
    }
    A.tot.sig++; A.r.sig++;
    let dmg = (2.3 + A.at.pot / 19) * rnd(.6, 1.35) * ({low: .75, body: 1.15, high: 1.9}[kick] || 1) * this.mult(a);
    const power = Math.random() < .07 * (A.at.pot / 75) * (counter ? 2 : 1) * (this.P(a).pw || 1) * (kick === 'high' ? 3.4 : kick === 'low' ? .3 : 1);
    if (kick === 'low') {
      D.leg += .9 + A.at.pot / 100;
      if (!D.legNote && D.leg > 11) { D.legNote = true; ev.push({k: 'note', by: a, text: `A ${this.nm(d)} le cuesta apoyar la pierna: las patadas bajas le están pasando factura.`}); }
    }
    if (kick === 'body') this.drain(d, 2.5);
    if (power) dmg *= 2.3;
    const real = this.hurt(a, d, dmg);
    ev.push({k: kick ? 'kick' : 'strike', by: a, hit: true, big: power,
      text: power ? `¡${this.nm(a)} conecta ${what} durísimo${counter ? ' a la contra' : ''}!` : `${this.nm(a)} conecta ${what}${counter ? ' a la contra' : ''}.`});
    if (D.hp <= 0) return ev.concat(this.finish(a, 'KO', `¡${this.nm(d)} no puede seguir! ${this.nm(a)} gana por KO técnico.`));
    if (power) {
      const kdP = (1 - D.hp / 100) * .45 + (A.at.pot - D.at.men) / 250 + .16;
      if (Math.random() < kdP) {
        A.tot.kd++; A.r.kd++;
        if (Math.random() < .3 + (1 - D.hp / 100) * .5) return ev.concat(this.finish(a, 'KO', `¡${this.nm(d)} cae y el árbitro para la pelea! KO de ${this.nm(a)}.`));
        ev.push({k: 'kd', by: a, text: `¡${this.nm(d)} se va a la lona! ${this.nm(a)} va a por él.`});
        D.hp = Math.max(1, D.hp - 6);
        if (Math.random() < .5) { this.pos = 'suelo'; this.top = a; ev.push({k: 'gnd', by: a, text: `${this.nm(a)} se lanza encima.`}); }
      }
    }
    return ev;
  }
  takedown(a, d) {
    const A = this.f[a], D = this.f[d];
    A.tot.tdAtt++; this.drain(a, 3);
    // the shorter man gets under the hips more easily
    // better cardio (and fresher lungs right now) makes the shot easier; damaged legs can't sprawl
    const lungs = (A.at.car - D.at.car) / 45 + (A.stam - D.stam) / 110, legs = Math.min(.45, D.leg * .018);
    const p = L((A.at.luc + this.edge(a) - D.at.luc) / 20 - .55 + clamp((D.cm - A.cm) / 60, -.15, .15) + lungs + legs) * this.mult(a) * 1.05;
    if (Math.random() < p) {
      A.tot.td++; A.r.td++; this.pos = 'suelo'; this.top = a; this.drain(d, 1.5);
      return [{k: 'td', by: a, hit: true, text: `¡Derribo de ${this.nm(a)}! ${this.nm(d)} está de espaldas.`}];
    }
    this.drain(a, 1.5);
    return [{k: 'td', by: a, hit: false, text: `${this.nm(d)} defiende el derribo de ${this.nm(a)}.`}];
  }
  clinch(a, d) {
    const A = this.f[a], D = this.f[d]; this.drain(a, 1.6);
    if (Math.random() > L((A.at.luc - D.at.luc) / 22 + .35) * this.mult(a)) { this.drain(a, .8); return [{k: 'strike', by: a, hit: false, text: `${this.nm(d)} se separa del clinch de ${this.nm(a)}.`}]; }
    A.tot.ctrl += TICK; A.r.ctrl += TICK; this.drain(d, 1.8);
    // from the fence: a trip, or knees and short shots
    if (A.at.luc > D.at.luc && Math.random() < .2) {
      A.tot.td++; A.r.td++; this.pos = 'suelo'; this.top = a;
      return [{k: 'td', by: a, hit: true, text: `¡${this.nm(a)} barre a ${this.nm(d)} contra la jaula y cae encima!`}];
    }
    A.tot.sigAtt++; A.r.sigAtt++;
    const what = pick(KNEES);
    if (Math.random() < L((A.at.pat + A.at.luc - D.at.def - D.at.luc) / 40 + .5) * this.mult(a)) {
      A.tot.sig++; A.r.sig++; this.hurt(a, d, (1.6 + A.at.pot / 28) * rnd(.6, 1.3) * this.mult(a));
      const ev = [{k: 'kick', by: a, hit: true, text: `${this.nm(a)} aprieta a ${this.nm(d)} contra la jaula: ${what}.`}];
      if (D.hp <= 0) ev.push(this.finish(a, 'KO', `¡${this.nm(d)} no puede seguir! ${this.nm(a)} gana por KO técnico.`));
      return ev;
    }
    return [{k: 'ctrl', by: a, text: `${this.nm(a)} tiene a ${this.nm(d)} contra la jaula.`}];
  }
  ground() {
    const t = this.top, b = 1 - t, T = this.f[t], B = this.f[b], ev = [];
    T.tot.ctrl += TICK; T.r.ctrl += TICK; this.drain(t, .5); this.drain(b, 1.1);
    // a top man with lungs and a ground game keeps you there; a tired one gets reversed
    const hold = (T.at.luc + T.at.sue * .6 + T.at.car * .5) - (B.at.luc + B.at.sue * .6 + B.at.car * .5);
    const esc = L(-hold / 24 + (55 - T.stam) / 70) * .34 * this.mult(b) / (this.P(t).ctl || 1) + .025;
    if (Math.random() < esc) { this.pos = 'pie'; this.top = -1; return [{k: 'up', by: b, text: `${this.nm(b)} consigue levantarse.`}]; }
    if (B.at.sue > T.at.sue + 8 && Math.random() < .1) {
      B.tot.subAtt++; B.r.subAtt++; const s = pick(SUBS);
      const p = L((B.at.sue - T.at.sue) / 9 - 2.6) * (1.3 - T.hp / 250);
      if (Math.random() < p) return [{k: 'sub', by: b, text: `¡${this.nm(b)} engancha ${s} desde abajo!`}, this.finish(b, 'SUM', `¡${this.nm(t)} golpea la lona! Sumisión de ${this.nm(b)}.`)];
      return [{k: 'sub', by: b, text: `${this.nm(b)} busca ${s} desde la guardia, pero ${this.nm(t)} se libra.`}];
    }
    const subW = .13 * (T.at.sue / 75) * this.P(t).sub;
    const r = Math.random();
    if (r < subW) {
      T.tot.subAtt++; T.r.subAtt++; this.drain(t, 2); const s = pick(SUBS);
      const p = L((T.at.sue + this.edge(t) - B.at.sue) / 16 - 2.2) * (1.25 - B.hp / 200) * (1.2 - B.stam / 250) * this.mult(t);
      ev.push({k: 'sub', by: t, text: `${this.nm(t)} busca ${s}...`});
      if (Math.random() < p) return ev.concat(this.finish(t, 'SUM', `¡${this.nm(b)} se rinde! Sumisión de ${this.nm(t)}.`));
      ev.push({k: 'subx', by: b, text: `...pero ${this.nm(b)} aguanta y se libera.`});
      if (Math.random() < .3) { this.pos = 'pie'; this.top = -1; ev.push({k: 'up', by: b, text: `Se vuelven a poner de pie.`}); }
      return ev;
    }
    const gpW = Math.min(.8, .62 * (this.P(t).gp || 1));
    if (r < subW + gpW) {
      T.tot.sigAtt++; T.r.sigAtt++;
      if (Math.random() < .62 * this.mult(t)) {
        T.tot.sig++; T.r.sig++;
        this.hurt(t, b, (1.8 + T.at.pot / 26) * rnd(.6, 1.3) * this.mult(t) * (this.P(t).gp ? 1.06 : 1));
        ev.push({k: 'gnp', by: t, hit: true, text: `${this.nm(t)} castiga desde arriba.`});
        if (B.hp <= 0 || (B.hp < 22 && Math.random() < .25)) return ev.concat(this.finish(t, 'KO', `¡El árbitro detiene la pelea! ${this.nm(t)} gana por KO técnico con golpes en el suelo.`));
      } else ev.push({k: 'gnp', by: t, hit: false, text: `${this.nm(b)} se cubre bien desde abajo.`});
      return ev;
    }
    return [{k: 'ctrl', by: t, text: `${this.nm(t)} controla desde arriba.`}];
  }
  standing() {
    const ev = [];
    if (Math.random() > .8) {
      for (const x of this.f) x.stam = Math.min(x.maxStam, x.stam + 1.5);
      return [{k: 'idle', text: pick(['Estudio mutuo en el centro de la jaula.', 'Los dos se miden con fintas.', 'Ritmo bajo en este momento.'])}];
    }
    const w = this.f.map((x, i) => this.P(i).aggr * (x.at.box + x.at.pat + x.at.luc) * (.5 + .5 * x.stam / 100) * (1 - Math.min(.3, x.leg * .01)));
    const a = Math.random() * (w[0] + w[1]) < w[0] ? 0 : 1, d = 1 - a, A = this.f[a], D = this.f[d], p = this.P(a);
    const wantTd = A.at.luc > D.at.luc + 5 ? 1.2 : .75;
    // the fresher man with better lungs looks for the takedown more
    const gas = 1 + clamp((A.at.car - D.at.car) / 60 + (A.stam - D.stam) / 150, -.3, .5);
    const ws = A.at.box * p.s, wk = A.at.pat * p.k * .7, wt = A.at.luc * p.t * .28 * wantTd * gas, wc = A.at.luc * (p.c || .15) * .25;
    const r = Math.random() * (ws + wk + wt + wc);
    if (r < ws) ev.push(...this.strike(a, d, false));
    else if (r < ws + wk) ev.push(...this.strike(a, d, true));
    else if (r < ws + wk + wt) ev.push(...this.takedown(a, d));
    else ev.push(...this.clinch(a, d));
    return ev;
  }
  step() {
    if (this.done) return [];
    this.t += TICK;
    const ev = this.pos === 'pie' ? this.standing() : this.ground();
    for (const x of this.f) x.stam = Math.min(x.maxStam, x.stam + .5);
    if (!this.done && this.t >= ROUND_S) ev.push(...this.endRound());
    return ev;
  }
  scoreRound() {
    const pts = this.f.map(x => x.r.sig + x.r.td * 3 + x.r.ctrl / 25 + x.r.kd * 8 + x.r.subAtt * 1.5 + x.r.dmg * .25);
    const card = [0, 1, 2].map(() => {
      const d = pts[0] - pts[1] + (Math.random() - .5) * 5;
      const big = Math.abs(d) > 22 && (this.f[0].r.kd + this.f[1].r.kd) > 0;
      return d >= 0 ? [10, big ? 8 : 9] : [big ? 8 : 9, 10];
    });
    this.cards.push(card); return card;
  }
  endRound() {
    const card = this.scoreRound();
    this.pos = 'pie'; this.top = -1;
    const ev = [{k: 'bell', round: this.round, card, text: `¡Suena la campana! Fin del round ${this.round}.`}];
    if (this.round >= this.rounds) { ev.push(this.decision()); return ev; }
    this.round++; this.t = 0; this.newRound();
    for (const x of this.f) { x.maxStam = Math.max(55, x.maxStam - (8 - x.at.car / 20)); x.stam = Math.min(x.maxStam, x.stam + 30); x.hp = Math.min(100, x.hp + 6); }
    return ev;
  }
  decision() {
    const tot = [0, 1, 2].map(j => this.cards.reduce((s, c) => [s[0] + c[j][0], s[1] + c[j][1]], [0, 0]));
    const v = tot.map(([a, b]) => a > b ? 0 : b > a ? 1 : -1);
    const w0 = v.filter(x => x === 0).length, w1 = v.filter(x => x === 1).length;
    let winner = -1, kind = 'Empate';
    if (w0 > w1) winner = 0; else if (w1 > w0) winner = 1;
    if (winner >= 0) { const wn = winner === 0 ? w0 : w1; kind = wn === 3 ? 'Decisión unánime' : (w0 && w1) ? 'Decisión dividida' : 'Decisión mayoritaria'; }
    this.done = true;
    this.result = {winner, method: 'DEC', kind, round: this.round, time: ROUND_S, scores: tot};
    const txt = tot.map(([a, b]) => `${a}-${b}`).join(', ');
    return {k: 'decision', by: winner, text: winner < 0 ? `¡Empate! Tarjetas: ${txt}.` : `${kind} para ${this.nm(winner)} (${txt}).`};
  }
  runAll() { while (!this.done) this.step(); return this.result; }
}

/* ---------- training ---------- */
const TRAIN = {
  boxeo:   {name:'Boxeo', gain:{box:1, pot:.35}, fat:16, desc:'Golpes con las manos y algo de pegada.'},
  muay:    {name:'Muay thai', gain:{pat:1, def:.35}, fat:17, desc:'Patadas, rodillas y defensa de pie.'},
  lucha:   {name:'Lucha', gain:{luc:1, car:.3}, fat:19, desc:'Derribos y defensa de derribos.'},
  bjj:     {name:'Jiu-jitsu', gain:{sue:1, luc:.25}, fat:14, desc:'Sumisiones y escapes en el suelo.'},
  fisico:  {name:'Físico y cardio', gain:{car:1, pot:.45}, fat:18, desc:'Aguantar los 3 o 5 rounds a tope.'},
  sparring:{name:'Sparring duro', gain:{box:.45, pat:.45, def:.6, luc:.3}, fat:26, risk:.08, desc:'Un poco de todo, pero desgasta y puede lesionar.'},
  estudio: {name:'Estudiar al rival', gain:{}, fat:4, study:true, desc:'Ver sus peleas: ventaja táctica el día del combate.'},
  descanso:{name:'Descanso', gain:{}, fat:-30, desc:'Recuperarte. Clave la última semana.'},
};
/* gain for one week. hard: x1.5 gain, x1.7 fatigue */
function train(f, key, hard, fatigue) {
  const T = TRAIN[key], out = {};
  for (const [k, w] of Object.entries(T.gain)) {
    const room = Math.max(0, f.pot + 4 - f.attr[k]);
    const g = 4.5 * w * Math.min(1, room / 22 + .12) * (hard ? 1.5 : 1) * (fatigue > 70 ? .6 : 1);
    const before = f.attr[k];
    f.attr[k] = Math.min(99, +(f.attr[k] + g).toFixed(1));
    out[k] = +(f.attr[k] - before).toFixed(1);
  }
  const fat = T.fat > 0 ? T.fat * (hard ? 1.7 : 1) : T.fat;
  return {gains: out, fat};
}
/* attribute penalty on fight night from fatigue (and bonus when fresh) */
const fightMod = (fatigue, injured) => (fatigue < 25 ? 1 : -Math.max(0, fatigue - 40) * .14) - (injured ? 6 : 0);

G.SIM = {ATTR, STYLES, DIVS, PLANS, TRAIN, Fight, genFighter, ovr, train, fightMod, clamp, pick};
if (typeof module !== 'undefined') module.exports = G.SIM;
})(typeof window !== 'undefined' ? window : globalThis);
