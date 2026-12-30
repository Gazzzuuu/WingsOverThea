// Wings Over Thea - your own rounds off your own wings, and enemy pilots who come close enough to look at.
'use strict';
const RICO = {
  n: 0, i: 0, cnt: 0,
  // what part of our own aircraft is here, and which way does its skin face
  part(x, y, z) {
    const a = Math.abs(x); if (a > 1.95 && a < 15.7) { const z0 = -4.3 + a * .135, z1 = 2.3 - a * .075, yb = -1.07 + a * .1, yt = .12 + a * .055; if (z > z0 && z < z1 && y > yb - .24 && y < yt + .14) { const c = (yb + yt) / 2, e = (z - z0) / (z1 - z0); return { k: 'wing', n: V(-Math.sign(x) * .06, y > c ? 1 : -1, e < .12 ? -.8 : e > .9 ? .5 : 0).normalize(), y: y > c ? yt : yb }; } }
    for (let i = 0; i < 4; i++) { const dx = x - ENGX[i], dy = y - ENGY(ENGX[i]), r = Math.hypot(dx, dy); if (r < .80 && z > ENGZ[i] - .4 && z < ENGZ[i] + 3.2) return { k: 'eng', e: i, n: V(dx, dy, 0).normalize() }; }
    if (a < 6.45 && z > 10.4 + a * .21 && z < 14.3 - a * .12 && Math.abs(y - .68 - a * .034) < .24) return { k: 'tail', n: V(0, y > .68 + a * .034 ? 1 : -1, 0) };
    if (a < .22 && y > 1.5 && y < 4.6 && z > 10 + (y - 1.6) * .9 && z < 14.3) return { k: 'fin', n: V(Math.sign(x) || 1, 0, 0) }; return null;
  },
  hit(b, px, py, pz) {
    if (!b.pl || b.a > .09 || AC.dead || AC.ground || PL.mode !== 'walk' || !GUNST[PL.st]) return 0; const L0 = AC.toLocal(px, py, pz), L1 = AC.toLocal(b.x, b.y, b.z), D = L1.clone().sub(L0), len = D.length(), G = GUNST[PL.st], N = Math.min(60, Math.ceil(len / .32));
    for (let i = 0; i <= N; i++) { const t = i / N, x = lerp(L0.x, L1.x, t), y = lerp(L0.y, L1.y, t), z = lerp(L0.z, L1.z, t); if (Math.hypot(x - G.p[0], y - G.p[1], z - G.p[2]) < 2.2) continue; const q = this.part(x, y, z); if (!q) continue; this.off(b, V(x, y, z), D.divideScalar(len || 1), q); return 1; } return 0;
  },
  off(b, l, d, q) {
    const w = AC.toWorld(l.x, l.y, l.z), av = AC.vel(), M = ACG.matrixWorld, n = q.n, graze = 1 - Math.abs(d.dot(n)), r = d.clone().addScaledVector(n, -2 * d.dot(n)).add(V(rnd(-.16, .16), rnd(-.12, .16), rnd(-.16, .16))).normalize(), rw = r.clone().transformDirection(M), nw = n.clone().transformDirection(M); this.cnt++; this.t = GAME.t;
    AIR.tr.push({ x: w.x, y: w.y, z: w.z, vx: rw.x * 430 + av.x, vy: rw.y * 430 + av.y, vz: rw.z * 430 + av.z, side: 'us', k: 0, l: rnd(.25, .7), a: .2, by: 0, dud: 1 }); // off it goes, with a howl
    for (let i = 0; i < 13; i++) { const s = rnd(8, 34); FX.add(w.x, w.y, w.z, av.x * .97 + rw.x * s + rnd(-6, 6), av.y + rw.y * s + rnd(-4, 7), av.z * .97 + rw.z * s + rnd(-6, 6), rnd(.12, .5), rnd(.035, .10), 0, pick([[9, 5.5, 1.8], [8, 3.4, .7], [9, 8, 5]]), 1, 1, 9.8); } FX.add(w.x, w.y, w.z, av.x, av.y, av.z, .06, .75, 5, [9, 6, 2.6], 1, 1); for (let i = 0; i < 3; i++) FX.add(w.x, w.y, w.z, av.x * .8 + nw.x * 3 + rnd(-1.5, 1.5), av.y + nw.y * 3, av.z * .8 + nw.z * 3 + rnd(-1.5, 1.5), rnd(.5, 1.1), .16, 1.5, '#8d8a82', .42);
    if (rnd() < .4) FX.add(w.x, w.y, w.z, av.x * .85 + rnd(-5, 5), rnd(1, 7), av.z * .85 + rnd(-5, 5), rnd(1, 2.2), .11, 0, '#4b5140', 1, 0, 9);
    const D = Math.hypot(w.x - CAM.position.x, w.y - CAM.position.y, w.z - CAM.position.z), v = clamp(1.15 - D / 22, .25, 1); if (AU.on && (GAME.t - (this.st || -9)) > .055) { this.st = GAME.t; AU.clank(.45 * v); if (rnd() < .55 + graze * .35) { const f = rnd(1500, 2900); AU.tone('sine', f, f * rnd(.32, .5), rnd(.22, .5), .055 * v, { a: .004 }); AU.tone('triangle', f * 1.51, f * .6, rnd(.15, .3), .018 * v, { a: .004 }); } }
    this.scar(l, n); PL.hm = Math.max(PL.hm, .05);
    if (!GAME.god && !NET.cl) { AC.hull = Math.max(4, AC.hull - .10); if (q.k === 'eng') { const e = AC.eng[q.e]; e.hp -= 1; if (e.hp < 30 && e.on && !(e.fire > 0) && rnd() < .05) { e.fire = 1; CREW.say('top', `You’ve set engine ${q.e + 1} on fire, Skipper! That was YOU!`, 1); } } }
    if (this.cnt > 2) once('own', 14, () => { this.cnt = 0; CREW.say(pick(['co', 'top', 'rear', 'port']), q.k === 'eng' ? pick(['That’s our ENGINE! Stop!', 'You’re shooting our own engine!']) : q.k === 'wing' ? pick(['You’re hitting our own wing!', 'Hey! We need that wing!', 'Whose side is that gun on?']) : pick(['That’s our tail you’re chewing up!', 'Easy! I live back here!', 'You’re shooting our own tail off!']), 1); });
  },
  // the mark it leaves
  scar(l, n) {
    if (!this.m) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.translate(32, 32); g.fillStyle = 'rgba(190,196,196,.9)'; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = i % 2 ? 13 : 25; g.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r); } g.fill(); g.fillStyle = 'rgba(12,12,12,.95)'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); const t = new T.CanvasTexture(c); this.m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: T.DoubleSide, color: '#9a9a94' }), 70); this.m.count = 0; this.m.frustumCulled = false; ACG.add(this.m); }
    const q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n), s = rnd(.13, .24); q.multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), rnd(TAU))); this.m.setMatrixAt(this.i, new T.Matrix4().compose(l.clone().addScaledVector(n, .05), q, V(s * rnd(1, 1.8), s, 1))); this.i = (this.i + 1) % 70; this.n = Math.min(70, this.n + 1); this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true;
  },
  reset() { this.n = this.i = this.cnt = 0; if (this.m) this.m.count = 0; }
};
// ---- the moments people remember. He throttles back, slides alongside, and for a few seconds you can see his face ----
// x to our right, y up, z behind; sp: how fast he goes past us, in metres a second
const DRIFT = (far, slow, w = 200) => p => lerp(slow, far, smooth(26, w, Math.abs(p.z)));
Object.assign(FIGURE, {
  beside: s => ({ k: 'beside', v: 96, film: 1, sp: DRIFT(96, 11), p: [[s * 150, 60, 640], [s * 60, 22, 230], [s * 28, 4, 52], [s * 24.5, 1.6, 10], [s * 25, 2.4, -22], [s * 33, 9, -70], [s * 90, 60, -210], [s * 330, 190, -520]] }),
  over: s => ({ k: 'over', v: 100, film: 1, inv: 1, sp: DRIFT(100, 15), p: [[s * 70, 110, 640], [s * 24, 48, 230], [s * 5, 18, 62], [s * 1, 13.5, 8], [-s * 2, 13.5, -26], [-s * 9, 24, -80], [-s * 80, 80, -230], [-s * 330, 150, -540]] }),
  rise: s => ({ k: 'rise', v: 92, film: 1, sp: p => lerp(13, 92, smooth(22, 150, Math.abs(p.y) + Math.abs(p.z) * .4)), p: [[s * 70, -210, 420], [s * 34, -90, 120], [s * 26, -34, 26], [s * 24, -4, 4], [s * 25, 24, -12], [s * 34, 66, -44], [s * 110, 130, -150], [s * 330, 150, -480]] }),
  cross: s => ({ k: 'cross', v: 84, film: 1, sp: p => lerp(34, 92, smooth(40, 220, Math.abs(p.x))), p: [[s * 420, 70, 60], [s * 190, 34, -52], [s * 70, 15, -58], [0, 9, -54], [-s * 70, 10, -62], [-s * 190, 34, -120], [-s * 430, 110, -330]] })
});
const FILM = {
  t: 0, last: '', reset() { this.t = GAME.t + rnd(8, 20); this.last = ''; },
  // is there room on that side, or is one of our own in the way
  room(s) { if (!WING.on) return 1; const S = Math.sin(AC.h), C = Math.cos(AC.h); return !WING.ships.some(q => { if (q.st !== 'ok') return 0; const x = q.x - AC.x, z = q.z - AC.z, u = x * C + z * S, w = -(x * S - z * C); return u * s > 4 && u * s < 62 && Math.abs(w) < 95 && Math.abs(q.y - AC.y) < 26; }); },
  // asked by every fighter as he plans his next pass. One at a time, and not too often
  want(f) {
    if (GAME.t < this.t || f.o.kind === 'heavy' || f.o.kind === 'komet' || f.ace || f.force || f.ram || f.bl || f.big || GAME.run || AIR.fs.some(q => q.fig && q.fig.film && q.hp > 0 && q !== f)) return null; const a = this.room(1), b = this.room(-1), L = ['over', 'cross', ...(a || b ? ['beside', 'beside', 'rise'] : [])].filter(k => k !== this.last), k = pick(L); this.last = k; this.t = GAME.t + rnd(14, 28); return [k, a && b ? pick([-1, 1]) : a ? 1 : b ? -1 : pick([-1, 1])];
  },
  tick(dt, f, d, w) {
    const D = Math.hypot(w.x, w.y, w.z); if (D > 900) return; const v = f.tv(), n = f.hp < f.m.hp * .6 ? 1 : 0; f.sk_ = (f.sk_ || 0) + dt; while (f.sk_ > .015) { f.sk_ -= .015; const o = V(rnd(-.25, .25), -.35, 2.6).applyMatrix4(f.g.matrixWorld).addScaledVector(v, -f.sk_); FX.add(o.x, o.y, o.z, v.x * .55 + rnd(-1, 1), v.y * .4 + rnd(-.6, 1.2), v.z * .55 + rnd(-1, 1), rnd(1.7, 2.8), 1.0, rnd(2.2, 3.4), n ? '#1c1917' : pick(['#77746e', '#8b8881', '#5d5a55']), n ? .60 : .44); }
    if (n && rnd() < dt * 22) { const o = V(0, -.2, -1.2).applyMatrix4(f.g.matrixWorld); FX.add(o.x, o.y, o.z, v.x * .94, v.y, v.z * .94, .3, .9, 1.6, [5, 2, .4], .85, 1); }
    if (D < 60 && !f.seen) { f.seen = 1; once('film', 30, () => CREW.say(pick(f.fig.k === 'over' ? ['top', 'co'] : ['port', 'star', 'co', 'top']), f.fig.k === 'over' ? pick(['He’s UPSIDE DOWN! Right over our heads!', 'Look up! LOOK UP!']) : f.fig.k === 'cross' ? pick(['Right across the nose! Did you see that?', 'He nearly took the paint off!']) : pick(['He’s right beside us! I can see his face!', 'Look at him! He’s just sitting there, looking at us!', 'What is he doing? He’s flying formation with us!']), 1)); AU.noise('bandpass', 900, 260, 2.6, .30, { a: .5 }); AU.noise('lowpass', 420, 120, 2.8, .34, { a: .5, brown: 1 }); }
  }
};
