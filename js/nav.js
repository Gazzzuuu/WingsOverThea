// Twenty-Five - what the co-pilot was supposed to be doing before you interfered, and how he gets back to it.
'use strict';
const NAV = {
  plan: null, i: 0, u: 0, log: [], idle: 0, reset() { this.plan = null; this.i = this.u = this.idle = 0; this.log = []; },
  mine() { return PL.st === 'pilot' || NET.at('pilot') || AC.way || AC.man > GAME.t || PL.lk || AC.ap.ret || AC.ap.m === 'cork'; },
  // somebody has the wheel, and nobody else touches it. Only films are excused
  hands() { return PL.st === 'pilot' && PL.mode === 'walk' && !LAPSE.on && !NET.cl && !(SC.eye && SC.eye.full) && !GAME.sleep; },
  // the same, but also true when it is somebody on another page who has it
  flies() { return this.hands() || !!NET.on && !!NET.host && !!NET.at('pilot') && !(SC.eye && SC.eye.full) && !GAME.sleep; },
  jump() { this.plan = null; this.idle = 0; this.log = []; AC.way = 0; const T_ = GAME.track; if (!T_ || !T_.length) return; let b = 1e18, i0 = this.i; for (let k = i0; k < T_.length - 1; k++) { const a = T_[k], c = T_[k + 1], dx = c[0] - a[0], dz = c[1] - a[1], u = clamp(((AC.x - a[0]) * dx + (AC.z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(a[0] + dx * u - AC.x, a[1] + dz * u - AC.z); if (d < b - 60) { b = d; this.i = k; this.u = u; } } },
  seat() { if (PL.st === 'pilot') { AC.yx = AC.yy = 0; HELM.reset(); AC.thr = Math.max(AC.thr, .55); } },
  tick(dt) {
    const a = AC.ap, S = GAME.S; if (AC.ground || AC.dead || AC.doom || !S) return; this.prog(dt); if (AC.way && !AC.route) { AC.way = 0; return this.resume(1); } if (!a.on) return;
    const m = this.mine(); if (!m && (a.m === 'form' || a.m === 'hold' && (AC.route || !this.plan || this.plan.m === 'hold' && !this.plan.r))) this.plan = { m: a.m, r: AC.route && AC.route.slice(), h: a.h, alt: a.alt, w: AC.wps, n: AC.wps && AC.wps.length };
    // nobody asked for this heading, so go back to the one that was asked for
    const lost = !m && a.m === 'hold' && !AC.route && this.plan && (this.plan.m === 'form' || this.plan.r) && PL.st !== 'sight' && (this.plan.m === 'form' || !(S.ph === 5 && !S.drop)) && !(AC.wps && AC.wps.length); this.idle = lost ? this.idle + dt : 0; if (this.idle > 3) this.resume(1);
  },
  resume(say) {
    if (NET.cl) { NET.ev('cv'); return; } const p = this.plan, S = GAME.S, a = AC.ap; AC.way = 0; AC.man = 0; this.idle = 0; if (AC.ground || AC.dead || AC.doom || !S || PL.st === 'pilot' && !say) { if (AC.ground || AC.dead || !S) return; } if (!CREW.flown() && !NET.george() && !CREW.on('co')) return;
    if (S.ld) { AC.route = null; if (a.m !== 'land') AC.land(); return; } if (!a.on) AC.hold(); if (WING.on && !WING.lead && (!p || p.m === 'form')) { a.m = 'form'; AC.route = null; } else if (AC.wps && WING.lead) { a.m = 'hold'; AC.route = p && p.r && p.w === AC.wps && p.n === AC.wps.length ? p.r.slice() : null; if (AC.route) AC.q = 1; if (p) a.alt = p.alt; } else if (p) { a.m = 'hold'; AC.route = p.r ? p.r.slice() : null; a.h = p.r ? a.h : p.h; a.alt = p.alt; } else return; if (say) once('nvr', 8, () => CREW.say('co', a.m === 'form' ? 'Going back to the formation.' : 'Back on our route.'));
  },
  cancel() { if (!AC.way) return; AC.route = null; AU.click(); HUD.pop('Detour cancelled'); this.resume(1); },
  // how much of the pencil line is behind us
  prog(dt) { const T_ = GAME.track; if (!T_ || T_.length < 2) return; const L = this.log, l = L[L.length - 1]; if (!l || Math.hypot(l[0] - AC.x, l[1] - AC.z) > 350) { L.push([AC.x, AC.z]); if (L.length > 500) L.splice(0, 100); } const near = i => { const a = T_[i], b = T_[i + 1]; if (!b) return null; const dx = b[0] - a[0], dz = b[1] - a[1], u = clamp(((AC.x - a[0]) * dx + (AC.z - a[1]) * dz) / (dx * dx + dz * dz || 1)); return { u, d: Math.hypot(a[0] + dx * u - AC.x, a[1] + dz * u - AC.z) }; }; if (!this.set) { this.set = 1; } let q = near(this.i); if (!q) return; if (!this.u && !this.i) { let b = q.d; for (let k = 1; k < T_.length - 1 && AC.x > -10000 && k < T_.length / 2; k++) { const n = near(k); if (n && n.d < b - 200) { b = n.d; this.i = k; } } q = near(this.i); } const n = near(this.i + 1); if (n && (q.u > .97 || n.u > .06 && n.d < q.d && q.u > .7)) { this.i++; this.u = n.u; } else if (q.d < 5000) this.u = Math.max(this.u, q.u); },
  draw(g, u, C) {
    const T_ = GAME.track, L = this.log; if (L.length > 1) { g.save(); g.setLineDash([2, 5]); g.strokeStyle = 'rgba(166,42,27,.75)'; g.lineWidth = 1.6 * u; g.beginPath(); L.forEach((q, i) => { const [a, b] = C.map(q[0], q[1]); i ? g.lineTo(a, b) : g.moveTo(a, b); }); const [x, y] = C.map(AC.x, AC.z); g.lineTo(x, y); g.stroke(); g.restore(); }
    if (!this.i && !this.u) return; const a = T_[this.i], b = T_[this.i + 1] || a, e = [lerp(a[0], b[0], this.u), lerp(a[1], b[1], this.u)]; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(47,122,58,.85)'; g.lineWidth = 6 * u; g.beginPath(); for (let k = 0; k <= this.i; k++) { const [x, y] = C.map(T_[k][0], T_[k][1]); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.lineTo(...C.map(...e)); g.stroke(); g.strokeStyle = '#2f7a3a'; g.lineWidth = 3 * u; for (let k = 1; k <= this.i; k++) { const [x, y] = C.map(T_[k][0], T_[k][1]); g.beginPath(); g.moveTo(x + 8 * u, y + 4 * u); g.lineTo(x + 12 * u, y + 9 * u); g.lineTo(x + 20 * u, y - 3 * u); g.stroke(); } g.restore();
  }
};

// flying by hand. You put a mark where you want to go; the wheel, the bank and the levelling-out follow from that
const HELM = {
  h: 0, p: 0, t: -9, lh: 0, lt: -9, own: 1, ox: 0, oy: 0,
  reset() { this.h = this.lh = AC.h; this.p = clamp(AC.gam, -1.05, .5); this.ox = this.oy = 0; },
  // where it is, compared with where we are going
  ex() { return wrap(this.h - AC.h); }, ey() { return this.p - AC.gam; },
  step(dt, dx, dy) {
    const now = SEA.real || 0, tr = AC.ground || CHART.on ? 0 : (KEY.KeyD ? 1 : 0) - (KEY.KeyA ? 1 : 0); if (dx || dy || tr) this.t = now; if (now - this.lt > .5 || Math.abs(wrap(AC.h - this.lh)) > .3) this.reset(); this.lt = now; this.lh = AC.h;
    // a guest whose friend is also at the controls lets go when he stops steering
    const mate = NET.on && NET.at('pilot'); if (mate && NET.cl && now - this.t > 3) { this.reset(); AC.yx = AC.yy = 0; return; }
    if (!OPT.yoke) {
      if (AC.ground) { this.h = AC.h; this.p = clamp(this.p - dy, 0, .2); AC.yx = 0; AC.yy = clamp(this.p / .12); }
      else { const q = 1 - .6 * clamp(Math.abs(this.ex()) / .62); this.h = wrap2(AC.h + clamp(this.ex() + dx * .8 * (Math.sign(dx) === Math.sign(this.ex()) ? q : 1), -.72, .72)); this.p = clamp(this.p - dy * .8, -1.05, .52); if (tr) this.h = wrap2(this.h + (AC.rud || 0) * .17 * dt); AC.yx = clamp(this.ex() * 4.2, -.95, .95) / 1.05; const top = clamp((AC.v - 47) / 22) * .52, p = Math.min(this.p, top); AC.yy = clamp((p + (p - AC.gam) * .5) / .42, -2.7, 1.4); }
    } else { AC.yx = clamp(AC.yx + dx * 1.15 + tr * dt * .9, -1, 1); AC.yy = clamp(AC.yy + dy * 1.25, -1, 1); if (!dx && !tr) AC.yx = damp(AC.yx, 0, Math.abs(AC.yx) < .12 ? 2 : .12, dt); if (!dy && Math.abs(AC.yy) < .06) AC.yy = damp(AC.yy, 0, 2, dt); }
    const k = OPT.yoke || AC.ground ? 0 : 1; this.ox = damp(this.ox, k * clamp(this.ex(), -.62, .62) * .42, 5, dt); this.oy = damp(this.oy, k * clamp(this.ey(), -.4, .4) * .35, 5, dt);
  },
  // both of you up front: whoever moved last has her
  both(q) { const now = SEA.real || 0, on = Math.abs(q.yx) + Math.abs(q.yy) > .03; if (on && now - this.t > 1) { this.own = 0; this.reset(); return q; } if (!this.own) { this.own = 1; if (now - this.t > 1) this.reset(); } return null; },
  level() { this.t = SEA.real || 0; this.h = AC.h; this.p = 0; AC.yx = AC.yy = 0; AU.click(); },
  draw(g, u) {
    if (OPT.yoke) return; const far_ = Math.abs(this.ex()) + Math.abs(this.ey()), f0 = this.fa = damp(this.fa ?? 1, clamp((far_ - .035) / .07) || ((SEA.real || 0) - this.t < .8 ? .55 : 0), 5, .016); if (f0 < .02) return; g.save(); g.globalAlpha = f0; const c = Math.cos(this.p) * 60, P = CAM.position, q = HUD.pt(P.x + Math.sin(this.h) * c, P.y + Math.sin(this.p) * 60, P.z - Math.cos(this.h) * c), v = AC.vel(), p = AC.ground ? null : HUD.pt(P.x + v.x * 40, P.y + v.y * 40, P.z + v.z * 40); if (!q) { g.restore(); return; } const r = 15 * u;
    if (p) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > r + 14) { const a = (q[0] - p[0]) / d, b = (q[1] - p[1]) / d; g.save(); g.setLineDash([3 * u, 6 * u]); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,216,115,.5)'; g.beginPath(); g.moveTo(p[0] + a * 10, p[1] + b * 10); g.lineTo(q[0] - a * r, q[1] - b * r); g.stroke(); g.restore(); } }
    for (const [k, w] of [['rgba(0,0,0,.5)', 4.4], ['#ffd873', 2.2]]) { g.strokeStyle = k; g.lineWidth = w * Math.max(1, u); g.beginPath(); g.arc(q[0], q[1], r, 0, TAU); g.stroke(); } g.fillStyle = '#ffd873'; g.beginPath(); g.arc(q[0], q[1], 2 * Math.max(1, u), 0, TAU); g.fill(); g.restore();
  }
};
