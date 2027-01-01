// Wings Over Thea - getting there. J does not move you: it makes the hours run, and you watch the world go by until the next thing happens.
'use strict';
const LAPSE = {
  on: 0, k: 1, c: null, rt: 0, u: 0, sh: 0,
  reset() { this.on = 0; this.k = 1; this.c = null; const e = $('#lapse'); if (e) e.hidden = true; },
  // a good moment for it: nobody shooting, nothing burning, nobody in the middle of something
  ok() { return GAME.state === 'play' && PL.mode === 'walk' && !AC.ground && !AC.doom && !AC.dead && !AC.spin && !EV.a && !PHASE.tm && !SKIP.on && !BOARD.live() && !(SC.eye && SC.eye.full) && !GAME.sleep && !AIR.fs.some(f => f.hostile && f.hp > 0 && f.d < 5000); },
  go(c) {
    const L = Math.max(600, c.left ? c.left() : 6000); Object.assign(this, { on: 1, k: 1, lt: '', c, rt: 0, L, u: 0, m0: CLOCK.m, n: PHASE.MIN[c.id] || clamp(L / 250, 12, 70), top: clamp(L / 950, 2.5, c.top || 30), sky: null }); GAME.tc = 3; if (CHART.on) CHART.toggle(0);
    // the light belongs to the hour we arrive at
    if (c.sky && GAME.S && !GAME.S.cus && GAME.fl && !GAME.fl.nx) { const a = SKY.name, b = SKIP.sky(a, CLOCK.m + this.n); if (b !== a && SKIP.sky(a, CLOCK.m) !== b) this.sky = SKY.to(b); }
    const e = $('#lapse'); e.innerHTML = `<b id="lpt"></b><p>${esc(c.going || 'Flying to ' + c.next)}</p><s><i></i></s><small><kbd>J</kbd> back to normal speed</small>`; e.hidden = false; AU.noise('bandpass', 160, 900, 1.6, .22, { brown: 1 }); AU.tone('triangle', 196, 392, .5, .05);
  },
  stop(done) {
    const c = this.c; this.on = 0; this.c = null; GAME.tc = 1; $('#lapse').hidden = true; AU.noise('bandpass', 800, 140, 1.2, .2, { brown: 1 }); if (this.sky) this.sky(1); this.sky = null; if (done) { if (PHASE.cur === c) PHASE.cur = null; AU.tone('triangle', 520, 520, .14, .05); AU.tone('triangle', 780, 780, .25, .05, { at: .09 }); this.fill(); c.fin && c.fin(); }
  },
  // somebody always has time to carry belts when nothing is happening
  fill() { let n = 0; for (const k in CREW.am) { const w = Math.round((AMMO0[k] || 500) * .6); if (CREW.am[k] < w) { CREW.am[k] = w; n++; } } if (n) CREW.say('radio', n > 2 ? 'I went round with fresh belts while it was quiet. All the guns are loaded again.' : 'I filled up the guns that were low.'); },
  tick(dt) {
    if (!this.on) { if (this.k > 1.01) this.move(dt, this.k = Math.max(1, damp(this.k, 1, 3, dt))); return; } const c = this.c; if (!this.ok()) return this.stop(0); if (c.end()) return this.stop(1); this.rt += dt / (GAME.tc || 1); if (this.rt > 30) return this.stop(0);
    const l = c.left ? Math.max(0, c.left()) : 4000, W = WING.on && !WING.lead && AC.ap.on && AC.ap.m === 'form', w = W ? WING.wp[0] : AC.route, me = W ? WING : AC; let al = 1, d = 9e9; if (w) { d = Math.hypot(w[0] - me.x, w[1] - me.z); al = clamp(1.15 - Math.abs(wrap(bearing(w[0] - me.x, w[1] - me.z) - me.h)) / .32); }
    { const s = c.k && !c.k(); GAME.tc = s || al < .35 ? 8 : c.tc || 3; if (s && c.tug && WING.on && !WING.lead && AC.ap.on && AC.ap.m === 'form') { const e = WING.slotErr(), q = Math.min(1, 260 * dt / Math.max(1, e.d)); AC.x += e.dx * q; AC.y += e.dy * q; AC.z += e.dz * q; } }
    const k = Math.min(1 + (this.top - 1) * al * clamp((c.k ? c.k() : 1)), 1 + l / 210, 1 + d / 110, 1 + this.rt * 11); this.k = damp(this.k, Math.max(1, k), 3, dt); this.move(dt, this.k, c.low); this.u = Math.max(this.u, clamp(1 - l / this.L)); CLOCK.m = Math.max(CLOCK.m, this.m0 + this.n * this.u); if (this.sky) this.sky(this.u);
    const t = CLOCK.hm(); if (t !== this.lt) { this.lt = t; $('#lpt').textContent = t; } $('#lapse s i').style.width = `${(this.u * 100).toFixed(1)}%`; if ((this.sh -= dt / GAME.tc) < 0) { this.sh = .55; AU.noise('bandpass', 240 + this.k * 14, 180, .9, clamp(this.k / 60, .03, .16), { brown: 1 }); }
  },
  // everybody who is flying moves the same way, so the group stays a group
  move(dt, k, low) {
    const e = (k - 1) * dt; if (e < 1e-4) return; const W = WING.on && !WING.lead && AC.ap.on && AC.ap.m === 'form', v = W ? WING.vel() : AC.vel(), vy = W ? WING.vy : v.y, alt = W ? WING.alt : AC.ap.alt, y0 = W ? WING.y : AC.y, up = low ? 1 : clamp(Math.abs(alt - y0) / 170, .0, 1), dx = v.x * e, dz = v.z * e; let dy = vy * e * up;
    if (!low) { const h = Math.hypot(v.x, v.z) || 1, r = h * k * 1.4; let g = -99; for (let q = .1; q <= 1; q += .15) g = Math.max(g, LAND.g(AC.x + v.x / h * r * q, AC.z + v.z / h * r * q)); const need = g + 150 - AC.y; if (need > 0) dy = Math.max(dy, need * Math.min(1, dt * 2.5)); }
    AC.x += dx; AC.y += dy; AC.z += dz; if (WING.on) { WING.x += dx; WING.y += dy; WING.z += dz; for (const s of WING.ships) if (s.st === 'ok') { s.x += dx; s.y += dy; s.z += dz; } } for (const f of AIR.fs) if (!f.hostile) { f.x += dx; f.y += dy; f.z += dz; } AC.sync();
  }
};
