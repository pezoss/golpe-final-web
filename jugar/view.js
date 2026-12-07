/* Golpe Final: the cage viewer (Phaser 4). It only shows what the simulation decided. */
(function () {
'use strict';
const W = 960, H = 540, FLOOR = 452, S = 1.25, HIPY = FLOOR - 86 * S;
const P = {
  guard:{hip:[0,0],nk:[4,-70],hd:[8,-93],e1:[-4,-46],h1:[16,-68],e2:[22,-44],h2:[32,-70],k1:[-14,40],f1:[-26,86],k2:[18,40],f2:[26,86]},
  jab:{hip:[6,0],nk:[16,-68],hd:[22,-90],e1:[2,-46],h1:[20,-72],e2:[50,-66],h2:[82,-72],k1:[-12,40],f1:[-30,86],k2:[24,40],f2:[34,86]},
  kick:{hip:[-4,-6],nk:[-18,-70],hd:[-24,-92],e1:[-20,-40],h1:[-6,-62],e2:[2,-44],h2:[-30,-36],k1:[-10,40],f1:[-12,86],k2:[42,-22],f2:[90,-40]},
  block:{hip:[0,2],nk:[2,-66],hd:[4,-86],e1:[12,-50],h1:[22,-86],e2:[24,-48],h2:[30,-82],k1:[-14,42],f1:[-28,86],k2:[16,42],f2:[24,86]},
  hurt:{hip:[-6,0],nk:[-20,-66],hd:[-30,-86],e1:[-26,-44],h1:[-14,-66],e2:[-4,-44],h2:[6,-60],k1:[-18,40],f1:[-28,86],k2:[12,42],f2:[20,86]},
  td:{hip:[0,26],nk:[46,-22],hd:[64,-26],e1:[48,0],h1:[76,8],e2:[58,4],h2:[86,14],k1:[-8,56],f1:[-44,86],k2:[32,82],f2:[2,86]},
  down:{hip:[0,74],nk:[-68,76],hd:[-92,74],e1:[-50,62],h1:[-30,58],e2:[-46,84],h2:[-20,84],k1:[34,62],f1:[66,84],k2:[36,72],f2:[76,86]},
  top:{hip:[0,40],nk:[36,-14],hd:[52,-24],e1:[40,10],h1:[62,34],e2:[48,14],h2:[70,38],k1:[-6,84],f1:[-42,86],k2:[24,84],f2:[-12,86]},
  gnp:{hip:[0,36],nk:[30,-24],hd:[44,-36],e1:[40,12],h1:[62,34],e2:[26,-46],h2:[48,-66],k1:[-6,84],f1:[-42,86],k2:[24,84],f2:[-12,86]},
  subT:{hip:[0,46],nk:[40,-4],hd:[52,-12],e1:[56,22],h1:[86,40],e2:[60,28],h2:[92,46],k1:[-6,84],f1:[-42,86],k2:[24,84],f2:[-12,86]},
  win:{hip:[0,0],nk:[2,-70],hd:[4,-94],e1:[-18,-92],h1:[-22,-124],e2:[22,-94],h2:[26,-126],k1:[-14,40],f1:[-26,86],k2:[18,40],f2:[26,86]}};
const KEYS = Object.keys(P.guard);
const ease = t => 1 - (1 - t) * (1 - t);
const shade = (c, k) => (((c >> 16 & 255) * k | 0) << 16) | (((c >> 8 & 255) * k | 0) << 8) | ((c & 255) * k | 0);
const lp = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];

function arena(sc) {
  const g = sc.add.graphics(); let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t | 0), rgb = c => c[0] << 16 | c[1] << 8 | c[2];
  for (let i = 0; i < 30; i++) { g.fillStyle(rgb(mix([9,11,18],[26,30,44],i/29)),1); g.fillRect(0,i*15,W,16); }
  for (let row = 0; row < 4; row++) { const y = 165 + row * 36; for (let x = -10; x < W + 20; x += 24 + R() * 10) { g.fillStyle([0x1c2030,0x242a3b,0x161a26,0x2c2333][R()*4|0],1); g.fillCircle(x,y,10); g.fillRect(x-13,y+8,26,34); } }
  g.fillStyle(0xffffff,.7); for (let i = 0; i < 14; i++) g.fillCircle(R()*W,170+R()*110,1.6);
  for (const x of [170,480,790]) { g.fillStyle(0xfff1c4,.045); g.fillTriangle(x,-10,x-180,450,x+180,450); }
  g.lineStyle(1.2,0xaab4c8,.17); for (let x = -300; x < W + 300; x += 20) { g.lineBetween(x,152,x+288,440); g.lineBetween(x,152,x-288,440); }
  g.fillStyle(0x0d0f15,1); g.fillRect(0,140,W,12); g.fillStyle(0xe1252f,1); g.fillRect(0,150,W,3);
  for (const x of [36,330,630,924]) { g.fillStyle(0x0d0f15,1); g.fillRect(x-9,140,18,300); g.fillStyle(0xe1252f,1); g.fillRect(x-9,250,18,40); }
  g.fillStyle(0x0d0f15,1); g.fillRect(0,432,W,14);
  for (let i = 0; i < 10; i++) { g.fillStyle(rgb(mix([233,227,212],[178,170,156],i/9)),1); g.fillRect(0,446+i*10,W,11); }
  g.fillStyle(0xe1252f,.16); g.fillEllipse(480,496,470,76); g.lineStyle(3,0xe1252f,.35); g.strokeEllipse(480,496,470,76);
  sc.add.text(480,496,'GOLPE FINAL',{fontFamily:'Anton, Impact, sans-serif',fontSize:'56px',color:'#e1252f'}).setOrigin(.5).setScale(1,.42).setAlpha(.4);
}

/* a fighter on screen: a current pose blending towards a target pose */
function mkF(look, x, face) {
  return {look, x, tx: x, face, cur: JSON.parse(JSON.stringify(P.guard)), pose: 'guard', hold: 0, after: 'guard', flash: 0, mode: 'stand'};
}
function setPose(f, pose, hold, after) { f.pose = pose; f.hold = hold || 0; f.after = after || f.after; }

function drawF(g, f, now) {
  g.clear(); const p = f.cur, fc = f.face, o = f.look;
  const J = k => [f.x + p[k][0] * S * fc, HIPY + p[k][1] * S];
  const fl = f.flash > 0, WH = 0xffffff;
  const skin = fl ? WH : o.skin, sk2 = fl ? WH : shade(o.skin, .78), gl = fl ? WH : o.glove, gl2 = fl ? WH : shade(o.glove, .72), sh = o.shorts, sh2 = shade(o.shorts, .72);
  const seg = (A, B, w, c) => { g.lineStyle(w, c, 1); g.lineBetween(A[0], A[1], B[0], B[1]); g.fillStyle(c, 1); g.fillCircle(A[0], A[1], w / 2); g.fillCircle(B[0], B[1], w / 2); };
  const low = f.mode === 'bottom' || f.mode === 'ko';
  g.fillStyle(0x000000, .32); g.fillEllipse(f.x - (low ? 20 * fc : 0), FLOOR + 3, low ? 230 : 120, 16);
  const H = J('hip'), N = J('nk'), HD = J('hd'), E1 = J('e1'), H1 = J('h1'), E2 = J('e2'), H2 = J('h2'), K1 = J('k1'), F1 = J('f1'), K2 = J('k2'), F2 = J('f2');
  seg(H,K1,17,sk2); seg(K1,F1,13,sk2); g.fillStyle(sk2,1); g.fillEllipse(F1[0]+6*fc,F1[1]+3,22,8);
  seg(H,lp(H,K1,.55),21,sh2);
  seg(N,E1,13,sk2); seg(E1,H1,11,sk2); g.fillStyle(gl2,1); g.fillCircle(H1[0],H1[1],10.5);
  seg(H,N,30,skin); seg(N,HD,11,skin);
  seg(H,K2,17,skin); seg(K2,F2,13,skin); g.fillStyle(skin,1); g.fillEllipse(F2[0]+6*fc,F2[1]+3,22,8);
  seg(H,lp(H,K2,.55),22,sh); g.fillStyle(sh,1); g.fillCircle(H[0],H[1],17);
  g.fillStyle(skin,1); g.fillCircle(HD[0],HD[1],15);
  g.fillStyle(o.hair,1); g.fillEllipse(HD[0]-4*fc,HD[1]-9,29,14);
  if (o.beard) g.fillEllipse(HD[0]+4*fc,HD[1]+9,20,10);
  g.fillStyle(0x111111,1); g.fillCircle(HD[0]+8*fc,HD[1]-2,2);
  seg(N,E2,13,skin); seg(E2,H2,11,skin); g.fillStyle(gl,1); g.fillCircle(H2[0],H2[1],11.5);
  g.fillStyle(0xffffff,.22); g.fillCircle(H2[0]-3,H2[1]-4,4);
}

class Ring extends Phaser.Scene {
  constructor() { super('ring'); }
  create() {
    arena(this);
    this.gs = [this.add.graphics(), this.add.graphics()];
    this.F = null; this.trauma = 0; this.shT = 0; this.speed = 1; this.reduce = false;
    VIEW.ready = true; if (VIEW.pending) { VIEW.setup(...VIEW.pending); VIEW.pending = null; }
  }
  burst(x, y, n, col) {
    for (let i = 0; i < n; i++) {
      const c = this.add.circle(x, y, 2 + Math.random() * 3.5, col).setDepth(8);
      this.tweens.add({targets: c, x: x + (Math.random() - .5) * 180, y: y + (Math.random() - .65) * 110, alpha: 0, scale: .3, duration: 300 + Math.random() * 260, ease: 'Cubic.easeOut', onComplete: () => c.destroy()});
    }
  }
  update(time, delta) {
    const dt = Math.min(delta / 1000, .05), now = time / 1000;
    if (!this.F) return;
    const [A, B] = this.F;
    // standing distance breathes; ground and finishes place them together
    if (A.mode === 'stand' && B.mode === 'stand') {
      const mid = 480 + Math.sin(now * .35) * 90, gap = 150 + Math.sin(now * 1.3) * 22;
      A.tx = mid - gap / 2; B.tx = mid + gap / 2;
      if (A.pose !== 'guard' && A.pose !== 'block' && A.pose !== 'hurt') A.tx = B.x - 105;
      if (B.pose !== 'guard' && B.pose !== 'block' && B.pose !== 'hurt') B.tx = A.x + 105;
      A.face = 1; B.face = -1;
    }
    for (const f of this.F) {
      f.x += (f.tx - f.x) * Math.min(1, dt * 8 * this.speed);
      f.flash = Math.max(0, f.flash - dt);
      if (f.hold > 0) { f.hold -= dt * this.speed; if (f.hold <= 0) f.pose = f.after; }
      const tg = P[f.pose], k = Math.min(1, dt * 14 * Math.min(this.speed, 2.5));
      const bob = f.mode === 'stand' && f.pose === 'guard' ? Math.sin(now * 5 + f.face) * .5 : 0;
      for (const key of KEYS) { const c = f.cur[key]; c[0] += (tg[key][0] - c[0]) * k; c[1] += (tg[key][1] + (key[0] !== 'f' && key[0] !== 'k' ? bob : 0) - c[1]) * k; }
    }
    this.trauma = Math.max(0, this.trauma - 1.4 * dt); this.shT += dt * 30;
    const sh = this.trauma * this.trauma; this.cameras.main.setScroll(12 * sh * Math.sin(this.shT * 1.7), 8 * sh * Math.sin(this.shT * 2.3));
    const lowA = A.mode === 'bottom' || A.mode === 'ko';
    this.gs[0].setDepth(lowA ? 1 : 2); this.gs[1].setDepth(lowA ? 2 : 1);
    drawF(this.gs[0], A, now); drawF(this.gs[1], B, now);
  }
}

const VIEW = window.VIEW = {
  game: null, ready: false, pending: null,
  /* The canvas keeps its 960x540 drawing size and the page's CSS scales it (width:100%). Phaser's own FIT scaling
     collapsed to 0x0 when the window changed size while the fight screen was hidden: that was the black screen.
     If the phone drops the WebGL context (app sent to background), the game is rebuilt for the next fight. */
  boot(parent) {
    if (!window.Phaser) return;
    if (this.game && this.lost) { try { this.game.destroy(true); } catch (e) {} this.game = null; this.ready = false; }
    if (this.game) return;
    this.lost = false;
    this.game = new Phaser.Game({type: Phaser.AUTO, parent, width: W, height: H, backgroundColor: '#0b0e16',
      scale: {mode: Phaser.Scale.NONE}, scene: [Ring]});
    const cv = this.game.canvas;
    if (cv) cv.addEventListener('webglcontextlost', () => { VIEW.lost = true; }, false);
  },
  sc() { return this.game && this.ready && this.game.scene.getScene('ring'); },
  refresh() {},
  setup(lookA, lookB, reduce) {
    if (!this.ready) { this.pending = [lookA, lookB, reduce]; return; }
    const s = this.sc(); s.F = [mkF(lookA, 400, 1), mkF(lookB, 560, -1)]; s.reduce = reduce; s.trauma = 0;
  },
  speed(v) { const s = this.sc(); if (s) s.speed = v; },
  /* show one simulation event. i = 0 (your fighter) or 1 */
  play(e) {
    const s = this.sc(); if (!s || !s.F) return;
    const [A, B] = s.F, F = s.F, by = e.by, me = F[by], op = F[1 - by], k = s.reduce ? .35 : 1;
    const hitFx = (f, big) => { f.flash = .09; s.trauma = Math.min(1, s.trauma + (big ? .7 : .3) * k); s.burst(f.x, HIPY - (f.mode === 'bottom' ? -60 : 100), big ? 18 : 7, 0xfff3d6); };
    const standUp = () => { for (const f of F) { f.mode = 'stand'; setPose(f, 'guard', 0, 'guard'); } };
    const ground = (t) => { const T = F[t], Bt = F[1 - t]; Bt.mode = 'bottom'; setPose(Bt, 'down', 0, 'down'); T.mode = 'top'; T.face = -Bt.face; T.tx = Bt.x - Bt.face * 6; setPose(T, 'top', 0, 'top'); };
    switch (e.k) {
      case 'strike': case 'kick':
        setPose(me, e.k === 'kick' ? 'kick' : 'jab', .32, 'guard');
        if (e.hit) { setPose(op, 'hurt', .3, 'guard'); hitFx(op, e.big); } else setPose(op, 'block', .3, 'guard');
        break;
      case 'td':
        setPose(me, 'td', .35, 'guard');
        if (e.hit) setTimeout(() => ground(by), 250 / s.speed);
        break;
      case 'kd': op.mode = 'bottom'; setPose(op, 'down', 0, 'down'); hitFx(op, true); setTimeout(() => { if (op.mode === 'bottom' && me.mode === 'stand') standUp(); }, 900 / s.speed); break;
      case 'gnd': ground(by); break;
      case 'gnp': if (me.mode === 'top') { setPose(me, 'gnp', .18, 'top'); if (e.hit) setTimeout(() => hitFx(op, false), 120 / s.speed); } break;
      case 'sub': if (me.mode === 'top') setPose(me, 'subT', 1, 'top'); break;
      case 'up': case 'bell': standUp(); break;
      case 'ko': case 'subwin':
        if (e.k === 'ko' && me.mode === 'stand') hitFx(op, true);
        op.mode = 'ko'; setPose(op, 'down', 0, 'down');
        setTimeout(() => { me.mode = 'win'; me.tx = me.x - me.face * 60; setPose(me, 'win', 0, 'win'); }, 700 / s.speed);
        break;
      case 'decision': if (by >= 0) { standUp(); setPose(me, 'win', 0, 'win'); } break;
    }
  },
};
})();
