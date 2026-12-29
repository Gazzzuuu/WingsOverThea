// Twenty-Five - what the co-pilot was supposed to be doing before you interfered, and how he gets back to it.
'use strict';
const NAV = {
  plan: null, i: 0, u: 0, log: [], idle: 0, reset() { this.plan = null; this.i = this.u = this.idle = 0; this.log = []; },
  mine() { return PL.st === 'pilot' || NET.at('pilot') || AC.way || AC.man > GAME.t || PL.lk || AC.ap.ret || AC.ap.m === 'cork'; },
  // somebody has the wheel, and nobody else touches it. Only films are excused
  hands() { return PL.st === 'pilot' && PL.mode === 'walk' && !NET.cl && !(SC.eye && SC.eye.full) && !GAME.sleep; },
  // the same, but also true when it is somebody on another page who has it
  flies() { return this.hands() || !!NET.on && !!NET.host && !!NET.at('pilot') && !(SC.eye && SC.eye.full) && !GAME.sleep; },
  jump() { this.plan = null; this.idle = 0; this.log = []; AC.way = 0; const T_ = GAME.track; if (!T_ || !T_.length) return; let b = 1e18, i0 = this.i; for (let k = i0; k < T_.length - 1; k++) { const a = T_[k], c = T_[k + 1], dx = c[0] - a[0], dz = c[1] - a[1], u = clamp(((AC.x - a[0]) * dx + (AC.z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(a[0] + dx * u - AC.x, a[1] + dz * u - AC.z); if (d < b - 60) { b = d; this.i = k; this.u = u; } } },
  seat() { if (PL.st === 'pilot') { AC.yx = AC.yy = 0; AC.thr = Math.max(AC.thr, .55); } },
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
