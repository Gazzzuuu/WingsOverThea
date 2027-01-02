// Wings Over Thea - getting there. J runs the clock: you see her from outside, the country pours by underneath, and a few seconds later you are at the next thing.
'use strict';
const LAPSE = {
  on: 0, k: 1, c: null, rt: 0, u: 0, sh: 0,
  reset() { this.on = 0; this.k = 1; this.c = null; this.po = undefined; const e = $('#lapse'); if (e) e.hidden = true; },
  // a good moment for it: nobody shooting, nothing burning, nobody in the middle of something
  ok() { return GAME.state === 'play' && PL.mode === 'walk' && !AC.ground && !AC.doom && !AC.dead && !AC.spin && !EV.a && !PHASE.tm && !SKIP.on && !BOARD.live() && !(SC.eye && SC.eye.full) && !GAME.sleep && !(AC.live() < 2 && AC.agl() < 450 && AC.ap.m !== 'land') && !AIR.fs.some(f => f.hostile && f.hp > 0 && f.d < 5000); },
  // nothing in particular ahead: fly on a few miles
  on_() { const x = AC.x, z = AC.z, L = 5200, left = () => L - Math.hypot(AC.x - x, AC.z - z); this.go({ id: 'on', done: 'Flying on', going: 'Flying on', next: 'a few miles further', tc: 3, end: () => left() <= 0, left }); },
  // why it stopped before it got there
  why() { return AIR.fs.some(f => f.hostile && f.hp > 0 && f.d < 5000) ? 'Enemy fighters' : AC.live() < 2 && AC.agl() < 450 ? 'We are too low' : EV.a || PHASE.tm || BOARD.live() ? 'Trouble on board' : ''; },
  go(c) {
    // whoever has the wheel, the co-pilot holds the course while the clock runs
    if (!AC.ap.on || PL.st === 'pilot') { if (!AC.ap.on) AC.hold(); if (AC.ap.m !== 'land') NAV.resume(0); if (AC.agl() > 45 && AC.ap.m !== 'land') { AC.gearT = AC.flT = 0; if (GAME.S && GAME.S.ph < 2) AC.ap.alt = Math.max(AC.ap.alt, LAND.th.pads[0].y + 700); } if (AC.ap.m === 'hold' && !AC.route && GAME.S && GAME.S.ph >= 3 && GAME.poi && GAME.poi[0]) AC.route = [GAME.poi[0].x, GAME.poi[0].z]; }
    if (!NET.on) { this.po = PL.out; PL.out = 1; this.sn = (rnd(6) | 0); this.s0 = 9; } this.y0 = AC.y;
    const L = Math.max(600, c.left ? c.left() : 6000); Object.assign(this, { on: 1, k: 1, lt: '', c, rt: 0, L, u: 0, m0: CLOCK.m, n: PHASE.MIN[c.id] || clamp(L / 250, 12, 70), V: L > 17000 ? L / 10 : 1700, sky: null }); GAME.tc = 3; if (CHART.on) CHART.toggle(0);
    // the light belongs to the hour we arrive at
    if (c.sky && GAME.S && !GAME.S.cus && GAME.fl && !GAME.fl.nx) { const a = SKY.name, b = SKIP.sky(a, CLOCK.m + this.n); if (b !== a && SKIP.sky(a, CLOCK.m) !== b) this.sky = SKY.to(b); }
    const e = $('#lapse'), up = t => t ? t[0].toUpperCase() + t.slice(1) : ''; clearTimeout(this.of); e.classList.remove('out'); e.innerHTML = `<div class="lbar">${CLOCK.face()}<div class="lt"><b id="lpt"></b><p id="lpn"></p></div><p class="skw"><span>${esc(up(c.going || c.done))}</span><i></i><span class="to">${esc(up(c.next))}</span></p><small><kbd>J</kbd> stop here</small></div>`; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; this.ck = e.querySelector('.clk'); this.face(); AU.noise('bandpass', 160, 900, 1.6, .22, { brown: 1 }); AU.tone('triangle', 196, 392, .5, .05);
  },
  stop(done) {
    const c = this.c, y = this.y0 - AC.y, why = done ? '' : this.why(); this.on = 0; this.c = null; GAME.tc = 1; if (this.po !== undefined) { PL.out = this.po; this.po = undefined; } if (PL.st === 'pilot') { NAV.seat(); AC.route = null; AC.way = 0; } if (AC.live() < 2 && y > 150 && AC.ap.m !== 'land') CREW.say('nav', `That cost us ${(Math.round(y * 3.281 / 100) * 100).toLocaleString('en-US')} feet, Skipper. We have ${FT(Math.max(0, AC.agl()))} left.`, 1); if (why) { const q = $('#lapse .to'); if (q) { q.textContent = why; q.classList.add('no'); } } if (done) { this.u = 1; CLOCK.m = Math.max(CLOCK.m, this.m0 + this.n); this.face(); } { const e = $('#lapse'); e.classList.add('out'); clearTimeout(this.of); this.of = setTimeout(() => { if (!this.on) e.hidden = true; }, done || why ? 1100 : 380); e.classList.toggle('hold', !!(done || why)); } AU.noise('bandpass', 800, 140, 1.2, .2, { brown: 1 }); if (this.sky) this.sky(1); this.sky = null; if (done) { if (PHASE.cur === c) PHASE.cur = null; AU.tone('triangle', 520, 520, .14, .05); AU.tone('triangle', 780, 780, .25, .05, { at: .09 }); this.fill(); c.fin && c.fin(); }
  },
  face() { const t = CLOCK.hm(); CLOCK.set(this.ck, CLOCK.m, this.m0); if (t !== this.lt) { this.lt = t; $('#lpt').textContent = t; $('#lpn').textContent = this.u >= 1 ? `${CLOCK.words(this.n)} later` : `${CLOCK.words(Math.max(1, CLOCK.m - this.m0))} gone by`; } const i = $('#lapse .skw i'); if (i) i.style.setProperty('--u', this.u); },
  // somebody always has time to carry belts when nothing is happening
  fill() { let n = 0; for (const k in CREW.am) { const w = Math.round((AMMO0[k] || 500) * (TUFF.on ? .45 : .6)); if (CREW.am[k] < w) { CREW.am[k] = w; n++; } } if (n) CREW.say('radio', n > 2 ? 'I went round with fresh belts while it was quiet. All the guns are loaded again.' : 'I filled up the guns that were low.'); },
  tick(dt) {
    if (!this.on) { if (this.k > 1.01) this.move(dt, this.k = Math.max(1, damp(this.k, 1, 3, dt))); return; } const c = this.c; if (!this.ok()) return this.stop(0);
    // nothing new starts on the way. It is all waiting for you where you are going
    { const S = GAME.S, h = (o, n) => { if (o && o.cd < n) o.cd = n; }; if (S && S.tw !== undefined && S.tw < 5) S.tw = 5; h(EV, 5); h(RICH, 5); h(DOWN, 8); if (DIR.rest > 0 && DIR.rest < 5) DIR.rest = 5; if (WING.on && !WING.lead && S && !S.cus && S.ph >= 2 && !S.ld && AC.ap.on && AC.ap.m === 'hold' && !AC.strag && !AC.way && AC.live() > 1) { AC.ap.m = 'form'; AC.route = null; } } if (c.end()) return this.stop(1); this.rt += dt / (GAME.tc || 1); if (this.rt > 30) return this.stop(0);
    const l = c.left ? Math.max(0, c.left()) : 4000, W = WING.on && !WING.lead && AC.ap.on && AC.ap.m === 'form', w = W ? WING.wp[0] : AC.route, me = W ? WING : AC; let al = 1, d = 9e9; if (w) { d = Math.hypot(w[0] - me.x, w[1] - me.z); const e = wrap(bearing(w[0] - me.x, w[1] - me.z) - me.h), rt = dt / (GAME.tc || 1), t = Math.sign(e) * Math.min(Math.abs(e), rt * 1.9 * clamp(Math.abs(e) * 3, .25, 1)); if (this.rt > .3) this.veer(t, W, me, rt); al = clamp(1.15 - Math.abs(e) / 1.6, .55, 1); } else if (AC.ap.on && AC.ap.m !== 'form' && !NAV.flies()) { const rt = dt / (GAME.tc || 1), e = wrap(AC.ap.h - AC.h), t = Math.sign(e) * Math.min(Math.abs(e), rt * 1.9 * clamp(Math.abs(e) * 3, .25, 1)); if (this.rt > .3) this.veer(t, 0, AC, rt); al = clamp(1.15 - Math.abs(e) / 1.6, .55, 1); }
    { const s = c.k && !c.k() && !AC.strag; GAME.tc = s ? 8 : c.tc || 3; al *= s ? .75 : 1; if (s && c.tug && WING.on && !WING.lead && AC.ap.on && AC.ap.m === 'form') { const e = WING.slotErr(), q = Math.min(1, 260 * dt / Math.max(1, e.d)); AC.x += e.dx * q; AC.y += e.dy * q; AC.z += e.dz * q; } }
    const k = Math.min(this.V * al / (Math.max(45, me.v || 74) * GAME.tc), 1 + l / 60, 1 + d / 45, 1 + this.rt * 30); this.k = damp(this.k, Math.max(1, k), 5, dt); this.move(dt, this.k, c.low); this.u = Math.max(this.u, clamp(1 - l / this.L)); CLOCK.m = Math.max(CLOCK.m, this.m0 + this.n * this.u); if (this.sky) this.sky(this.u);
this.face(); if ((this.sh -= dt / GAME.tc) < 0) { this.sh = .55; AU.noise('bandpass', 240 + this.k * 14, 180, .9, clamp(this.k / 60, .03, .16), { brown: 1 }); }
  },
  // ---- what you see meanwhile: from outside, a new angle every couple of seconds ----
  // [right, up, behind] from, to; what it looks at, in the same terms; lens; how long
  SHOT: [
    [[19, -2, -30], [11, .5, -25], [0, 0, 2], 38, 2.6], [[-34, 17, 62], [-20, 12, 50], [2, 0, -14], 50, 2.8], [[-17, 2.4, 9], [-15.5, 2.0, 5], [6, -.5, -16], 56, 2.4],
    [[5, 92, 16], [-4, 78, 8], [0, 0, -4], 40, 2.4], [[88, 7, -16], [84, 4, 12], [0, 0, 1], 19, 2.8], [[8, -10, 20], [-6, -9, 12], [0, 1, -5], 52, 2.4], [[-9, 4.5, 27], [-4, 5.2, 24], [0, 2, -30], 58, 2.6]
  ],
  film(dt) {
    MOU.dx = MOU.dy = 0; const rt = dt / (GAME.tc || 1); let S = this.SHOT[this.sn % 7]; this.s0 = (this.s0 ?? 9) + rt; if (this.s0 > S[4]) { this.s0 = this.s0 > 8 ? rt : 0; this.sn = (this.sn + 1 + (rnd(2) | 0)) % 7; S = this.SHOT[this.sn]; this.h0 = AC.h; }
    const u = clamp(this.s0 / S[4]), e = u * u * (3 - 2 * u) * .6 + u * .4; this.h0 = wrap2((this.h0 ?? AC.h) + wrap(AC.h - (this.h0 ?? AC.h)) * Math.min(1, rt * 3)); const s = Math.sin(this.h0), c = Math.cos(this.h0), at = (x, y, z) => V(AC.x + x * c - z * s, AC.y + y, AC.z + x * s + z * c), q = i => lerp(S[0][i], S[1][i], e), p = at(q(0), q(1), q(2)), l = at(...S[2]), t = SEA.real || 0, C = CAM; p.y = Math.max(p.y, LAND.g(p.x, p.z) + 3); C.position.copy(p); C.up.set(0, 1, 0); C.lookAt(l); const w = .0016 * PL.calm * (30 / S[3] + .4); C.rotateZ(Math.sin(t * 1.3) * w * 3); C.rotateX((vnoise(t * 5, 2) - .5) * w * 2); C.rotateY((vnoise(t * 4.3, 9) - .5) * w * 2); C.near = .8; C.updateMatrixWorld(); PL.near = null; return { out: 1, ins: 0, hull: 1, fov: S[3], exp: SKY.k.exp };
  },
  // round a corner: nose, wings and everybody flying with us, together
  veer(t, W, me, rt) {
    const o = [me.x, me.z], s = Math.sin(t), c = Math.cos(t), R = q => { const x = q.x - o[0], z = q.z - o[1]; q.x = o[0] + x * c - z * s; q.z = o[1] + x * s + z * c; }; me.h = wrap2(me.h + t); if (W) { R(AC); AC.h = wrap2(AC.h + t); } else if (WING.on) { R(WING); WING.h = wrap2(WING.h + t); } if (WING.on) for (const q of WING.ships) if (q.st === 'ok') { R(q); q.h = wrap2((q.h || 0) + t); q.r = damp(q.r || 0, clamp(t / Math.max(rt, .001) * .42, -.8, .8), 5, rt); }
    AC.r = damp(AC.r, clamp(t / Math.max(rt, .001) * .42, -.85, .85), 5, rt); AC.cr = AC.r;
  },
  // everybody who is flying moves the same way, so the group stays a group
  move(dt, k, low) {
    const e = (k - 1) * dt; if (e < 1e-4) return; const W = WING.on && !WING.lead && AC.ap.on && AC.ap.m === 'form', v = W ? WING.vel() : AC.vel(), vy = W ? WING.vy : v.y, alt = W ? WING.alt : AC.ap.alt, y0 = W ? WING.y : AC.y, up = low ? 1 : clamp(Math.abs(alt - y0) / 170, .0, 1), dx = v.x * e, dz = v.z * e; let dy = vy * e * up;
    if (!low) { const h = Math.hypot(v.x, v.z) || 1, r = h * k * 1.4; let g = -99; for (let q = .1; q <= 1; q += .15) g = Math.max(g, LAND.g(AC.x + v.x / h * r * q, AC.z + v.z / h * r * q)); const need = g + 150 - AC.y; if (need > 0 && AC.live() > 1) dy = Math.max(dy, need * Math.min(1, dt * 2.5)); }
    AC.x += dx; AC.y += dy; AC.z += dz; if (WING.on) { WING.x += dx; WING.y += dy; WING.z += dz; for (const s of WING.ships) if (s.st === 'ok') { s.x += dx; s.y += dy; s.z += dz; } } for (const f of AIR.fs) if (!f.hostile) { f.x += dx; f.y += dy; f.z += dz; } AC.sync();
  }
};
