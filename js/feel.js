// Wings Over Thea - what it feels like to put your hands on things: a push, a weight behind it, something flying off, and a thump when it is done.
'use strict';
const FEEL = {
  tap: 0, p: null, k: 0, fv: 0, b: 0, bk: '', st: 0, wt: 0, kd: 0, reset() { this.tap = this.k = this.fv = this.b = this.st = this.kd = 0; this.p = null; },
  // what kind of thing is it
  of(u) { if (!u) return 'any'; if (u.hole) return u.hole.tank ? 'leak' : 'hole'; if (u.fire) return 'fire'; if (u.line) return 'air'; if (u.id === 'aid') return 'aid'; if (u.id === 'eng') return 'eng'; if (u.id === 'crank' || u.id === 'hang') return 'metal'; if (u.id === 'ammo') return 'metal'; return u.hold ? 'metal' : 'any'; },
  // a handful of something off the spot you are working on, towards you
  spray(kind, n, pw = 1) {
    const p = this.p; if (!p) return; const e = ICAM.position, d = V(e.x - p.x, e.y - p.y, e.z - p.z).normalize(); for (let i = 0; i < n; i++) { const sp = kind === 'hole' || kind === 'metal' || kind === 'eng' ? i % 3 !== 2 : 0, a = rnd(-1, 1), b = rnd(-.4, 1.1), c = rnd(-1, 1), q = pw * (sp ? rnd(1.2, 3.2) : rnd(.3, 1.0));
      if (sp) IN.puff(p.x, p.y, p.z, (d.x * .8 + a) * q, (d.y * .6 + b) * q, (d.z * .8 + c) * q, rnd(.16, .42), .010, 2, 6); else IN.puff(p.x + a * .04, p.y + b * .04, p.z + c * .04, (d.x + a) * q * .5, b * q * .5, (d.z + c) * q * .5, rnd(.35, .8), kind === 'aid' ? .018 : .034, kind === 'eng' || kind === 'air' || kind === 'leak' ? 0 : 1, .5); }
  },
  // one push of a button, one pull of a lever
  press(u) {
    if (!u || !u.p || u.id === 'talk') { this.kick(.35); return; } this.p = V(u.p.x, u.p.y, u.p.z); const near = this.p.distanceTo(ICAM.position); this.tap = near < 2.2 ? .42 : 0; GAME.ats.push({ t: GAME.t + .10, f: () => { this.kick(1); AU.tone('sine', 150, 62, .11, .22); AU.noise('bandpass', 1500, 500, .05, .22, { q: 1.4 }); if (GUNST[u.id] || u.id === 'pilot' || u.id === 'co') AU.clank(.5); else this.spray('dust', 5, .8); } });
  },
  kick(k) { this.k = Math.max(this.k, k); this.fv = Math.max(this.fv, k); },
  // finished: everything lets go at once
  done(u) {
    const kind = this.of(u); this.b = 1; this.bk = kind; this.kick(1.6); this.spray(kind, kind === 'aid' ? 12 : 30, 1.5); AU.tone('sine', 128, 44, .26, .42); AU.noise('lowpass', 900, 160, .14, .34); if (kind === 'aid') { AU.noise('bandpass', 2200, 700, .22, .12); } else if (kind === 'eng') AU.noise('lowpass', 300, 900, .8, .25); else { AU.clank(1); AU.noise('highpass', 3800, 2400, .07, .16, { at: .03 }); } AU.tone('triangle', 392, 392, .09, .05, { at: .05 }); AU.tone('triangle', 587, 587, .20, .06, { at: .13 });
  },
  tick(dt) {
    this.tap = Math.max(0, this.tap - dt); this.k = damp(this.k, 0, 9, dt); this.fv = damp(this.fv, 0, 7, dt); this.b = Math.max(0, this.b - dt * 2.1); const n = PL.near, on = GAME.state === 'play' && PL.hold > 0 && n && n.hold && n.hold < 1e6 && !PL.out && PL.mode === 'walk' && !PL.rope; if (on && n.p) this.p = V(n.p.x, n.p.y, n.p.z);
    { const e = $('#prompt'), q = !!KEY.KeyE && !!n; if (q !== this.q) { this.q = q; e.classList.toggle('dn', q); } }
    if (on && !n.fire) { const u = clamp(PL.hold / n.hold), kind = this.of(n); this.kd = damp(this.kd, .25 + .75 * u, 6, dt); if ((this.st -= dt) < 0) { this.st = lerp(.30, .13, u); this.spray(kind, 3 + u * 4 | 0, .8 + u * .6); this.k = Math.max(this.k, .22 + .35 * u); AU.tone('triangle', lerp(190, 430, u), lerp(170, 400, u), .05, .035); if (kind === 'hole' || kind === 'metal') AU.noise('bandpass', rnd(1700, 2600), 900, .05, .12, { q: 3 }); else if (kind === 'aid') AU.noise('bandpass', 1500, 800, .10, .07); else AU.noise('bandpass', 900, 500, .08, .10); } } else this.kd = damp(this.kd, 0, 8, dt);
    // and the others: you can see and hear a man working
    if ((this.wt -= dt) < 0 && GAME.state === 'play') { this.wt = .34; for (const c of CREW.men) { const j = c.job; if (!j || j.ph !== 'do' || !(j.k !== 'idle' || j.act) || 'man fly fire aid o2 ammo'.includes(j.k) || c.hum) continue; const s = j.h ? { x: j.h.x * .94, y: j.h.y, z: j.h.z } : { x: c.x - Math.sin(c.ry || 0) * .5, y: (c.y || FL) + 1.15, z: c.z - Math.cos(c.ry || 0) * .5 }, d = Math.hypot(s.x - PL.x, s.z - PL.z); if (d > 7) continue; for (let i = 0; i < 4; i++) IN.puff(s.x, s.y, s.z, rnd(-1.2, 1.2), rnd(-.3, 1.5), rnd(-1.2, 1.2), rnd(.16, .36), .009, 2, 6); if (rnd() < .7 && PL.inside) AU.clank(.34 * clamp(1 - d / 7)); } }
  },
  // leaning into it
  cam(C) { const q = (this.calm_ ?? (this.calm_ = PL.calm)) * 1, t = SEA.real || 0; if (this.k < .004 && this.kd < .004) return; C.translateZ(-.050 * this.k * q); C.rotateX(-.020 * this.k * q); C.rotateZ(Math.sin(t * 31) * .0035 * this.kd * q); C.rotateX(Math.sin(t * 23) * .0030 * this.kd * q); C.translateZ(-.045 * this.kd * q); },
  // a burst of short strokes round the middle when something is done
  draw(g, u, W, H) { const b = this.b; if (b < .02 || PL.out) return; const e = 1 - b, r0 = (16 + 34 * (1 - (1 - e) ** 3)) * u, l = 13 * b * u, x = W / 2, y = H / 2; g.save(); g.lineCap = 'butt'; for (const [c, w] of [['rgba(0,0,0,.5)', 5], ['#f0ad1d', 2.8]]) { g.strokeStyle = c; g.globalAlpha = Math.min(1, b * 1.6); g.lineWidth = w * u * (.4 + .6 * b); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .15, s = Math.sin(a), k = Math.cos(a); g.moveTo(x + k * r0, y + s * r0); g.lineTo(x + k * (r0 + l), y + s * (r0 + l)); } g.stroke(); } g.restore(); }
};
{ const use = PL.use, did = PL.did; PL.use = function (id, o) { if (o && GAME.state === 'play') FEEL.press(o); return use.call(this, id, o); }; PL.did = function (b) { FEEL.done(b); return did.call(this, b); }; }
