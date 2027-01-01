// Twenty-Five - the missions that begin in the middle, flown from our own runway and back to it.
'use strict';
// the weather closes in, and when it opens you are somewhere else. Nothing stops, nobody leaves his seat, and nothing goes black
const VEIL = {
  k: 0, to: 0, f: null, b: null, reset() { this.k = this.to = 0; this.f = null; this.b = null; },
  look() { const c = CLOUD.u.uCl.value; this.b = { fog: SKY.k.fog, c: [c.x, c.y, c.z, c.w], w: ENV.uCw.value.x, s: SKY.name }; },
  go(f) { if (this.f || this.to) return 0; this.f = f; this.to = 1; this.look(); return 1; },
  put(u) { const b = this.b, c = b.c, y = AC.y, q = smooth(.40, .95, u), f = u * u * u; ENV.uFog.value = b.fog + f * .010; const lo = lerp(c[0], y - 900, q), hi = lerp(c[1], y + 900, q); CLOUD.u.uCl.value.set(lo, hi, lerp(c[2], -.45, q), lerp(c[3], 2.2, q)); POST.occ.uCl.value.set(lo, hi, 0, 0); ENV.uCw.value.x = lerp(b.w, hi, q); },
  tick(dt) { if (!this.k && !this.to) return; if (this.b && this.b.s !== SKY.name) this.look(); this.k = step(this.k, this.to, dt / (this.to ? 7 : 6)); if (this.k >= 1 && this.f && PL.mode === 'walk' && !AC.dead && !AC.doom) { const f = this.f; this.f = null; f(); this.look(); this.hold = 1.6; } if (this.to && !this.f && (this.hold -= dt) < 0) this.to = 0; const b = this.b; if (!this.k && !this.to) { ENV.uFog.value = b.fog; CLOUD.u.uCl.value.set(...b.c); POST.occ.uCl.value.set(b.c[0], b.c[1], 0, 0); ENV.uCw.value.x = b.w; this.b = null; } else this.put(this.k); }
};
// handing one part of a mission over to the next while the aircraft keeps flying
const FLOW = {
  on: 0, same: 0, SP: {},
  // terrain takes a moment to work out, so do it a few rows at a time on the way there
  w: null, warm(t) { if (!t || t.grid || t.gen) return; const n = t.N, R = t.R; t.gen = { j: 0, H: new Float32Array((n + 1) * (n + 1)) }; this.w = t; }, work() { const t = this.w; if (!t) return; const n = t.N, R = t.R, s = R * 2 / n, G = t.gen, t0 = performance.now(); while (G.j <= n && performance.now() - t0 < 2.2) { const j = G.j++; for (let i = 0; i <= n; i++) G.H[j * (n + 1) + i] = LAND.hh(t, -R + i * s, -R + j * s); } if (G.j > n) { if (!t.grid) t.grid = { n, R, s, H: G.H }; t.gen = null; this.w = null; } },
  // into the cloud, and out of it on the other side
  cloud(f, t) { const go = () => f(); if (!VEIL.go(go)) return 0; GAME.tc = 1; CREW.say('nav', t || 'Thick cloud ahead. We go through it, and we should be nearly there on the other side.'); return 1; },
  into(f, keep) {
    const G = GAME, t = f.land(); this.same = LAND.th && t.id === LAND.th.id ? 1 : 0; Object.assign(G, { goals: [], on: {}, ats: [], whens: [], eachs: [], poi: null, tc: 1, ord: 0, run: 0, won: 0, fl: f }); if (!this.same) G.track = null; PHASE.reset(); RICH.reset(); if (keep) { SC.T = []; SC.H = []; SC.eye = SC.hud = SC.key = SC.beam = null; } else SC.clear(); for (const q of AIR.fs) if (q.hostile) q.set('leave'); AIR.shells = []; AIR.hot = false; BOARD.reset(); EV.reset(); DUEL.reset(); DIR.reset(); CALM.reset(); DOWN.cd = 40;
    // the clock of the mission starts again, so everything that remembers a time forgets it
    const d = G.t; G.t = 0; FILM.reset(); for (const k in SAYQ) delete SAYQ[k]; Object.assign(AC, { hT: -99, wT: 0, slT: 0, stw: 0, wps: null, route: null, q: 0, way: 0, man: 0, doorT: 0, cable: 0 }); Object.assign(PL, { hotT: 0, call: 0, gr: 0, warm: 0 }); AIR.rmU = AIR.rmF = AIR.nmT = 0; SLOW.next = (SEA.real || 0) + 25; for (const c of CREW.men) { c.ft = -9; c.wkT = 0; c.warm = c.warm ? Math.max(0, c.warm - d) : 0; } NAV.reset(); FOC.f = null;
    if (!this.same) { WING.clear(); AIR.clear(); LAND.use(t, OUT); SKY.set(f.sky); SEA.set(f.sea ?? .35, rnd(TAU)); FX.clear(); }
    this.on = 1; STAKE.reset(); LX.reset(); try { f.run(G.api()); } finally { this.on = 0; } STAKE.arm(G.api(), f);
  },
  // a real raid first, and what it is remembered for on the way back from it
  raid(i, id, run, o) {
    const sf = kind => ({ kind, m: null, sea: .35, b: [], run, land: () => FLIGHT('quick', i).land(), ...o, sp: id, whole: WH() ? 1 : 0 }); this.SP[id] = sf;
    return kind => { const f = FLIGHT(kind, i), r = f.run; f.sky = o.sky; f.ease = o.ease; f.run = g => { r(g); if (NET.on) return; const S = GAME.S, e0 = LAND.th.ec(0); let q = 0; f.pend = { x: e0 + o.lim + 300 };
      g.each(() => { if (q || GAME.S !== S || !S.home || S.ld || AC.ground || AC.doom || AC.dead || PL.mode !== 'walk' || PL.rope || PL.top || SC.eye && SC.eye.full || EV.a || BOARD.live() || S.drop > 1 && GAME.t - S.drop < 14 || AC.x > e0 + o.lim) return; q = 1; f.pend = null; const go = () => { const n = sf(kind); Object.assign(n, { st: f.st, t: f.t, date: f.date, i: f.i }); if (!o.group) WING.clear(); this.into(n); }; PHASE.clear(); if (o.group) go(); else { this.cloud(go, 'Cloud ahead, and a lot of it. Stay close to the others.'); g.at(6, () => CREW.say('rear', 'I can’t see the group any more.')); } }); }; return f; };
  }
};
const WHOLE = {
  HOME: () => FLIGHT('quick', 0).land(), sky(f) { const s = (STORY.L[f.st] || {}).field; return SKIES[s] ? s : 'day'; },
  wrap(f) { if (NET.on || f.m || f.sp) return f; f.whole = WH() ? 1 : 0; return { nx: f, kind: f.kind, st: f.st, t: f.t, date: f.date, m: null, b: [], sea: .35, sky: this.sky(f), land: this.HOME, run: g => this.out(g, f) }; },
  // up, away, and out over the sea
  out(g, f) {
    FIELD.base(); const P = LAND.th.pads[0], s = Math.sin(P.h), c = Math.cos(P.h), S = TRIP.open(g, {}), say = (h, t) => CREW.say(h, t); S.floor = 25; AC.reset({ x: P.x - s * (P.len / 2 - 90), z: P.z + c * (P.len / 2 - 90), h: P.h, ground: true, bombs: 8, lights: 1 }); PL.reset({ x: 0, z: .9, yaw: 0 }); HUD.card(f.t, 'You are on our own runway, with the engines off.'); GAME.track = [[P.x, P.z, 0, 'field'], [-7000, 600, 0, 'out to sea']];
    g.goal('eng', 'Press Enter and the co-pilot takes off. Or sit in the pilot’s seat and press 1, 2, 3 and 4 to start the engines yourself', { n: () => PL.st === 'pilot' ? `${AC.live()} of 4 turning` : '' }); g.when(() => AC.live() === 4, () => { g.ok('eng'); if (g.has('sea')) return; g.goal('to', `Hold W for full power. At 110 mph, ${OPT.yoke ? 'pull the mouse towards you' : 'move the mouse up'} to lift off`); });
    g.on('airborne', () => { g.ok('to'); if (g.has('sea')) return; PHASE.roll(g, ['raid', 'birds', 'ahead', 'prop']); g.at(6, () => PHASE.offer('go', 'Take-off', f.t, () => this.next(f))); g.goal('sea', 'Press G to raise the wheels, then fly out over the sea. Press X to make time run faster', { n: () => MI(Math.max(0, -7600 - AC.x)) }); say('co', 'Off the ground.'); }); g.on('landed', () => { if (g.has('sea')) this.next(f); });
    if (!f.go) { const t = f.land(); g.each(() => { if (g.has('sea')) FLOW.warm(t); }); }
    const go = () => { AC.hold(); AC.ap.alt = 1800; AC.route = [-6000, 600]; }; g.when(() => g.has('sea') && AC.agl() > 270 && AC.ap.on && AC.ap.m === 'hold', go); g.each(() => { if (g.has('sea') && !AC.ground && AC.agl() > 270 && AC.ap.on && AC.ap.m === 'hold' && !AC.route && PL.st !== 'pilot') go(); });
    g.when(() => g.has('sea') && AC.x > -7600, () => { g.ok('sea'); GAME.tc = 1; PHASE.clear(); say('nav', 'That’s our coast behind us.'); g.at(3, () => this.next(f)); });
  },
  next(f) { const was = GAME.fl; if (!f.go && !AC.ground) { const go = () => { f.whole = f.back ? 0 : f.whole; FLOW.into(f); }; if (SKIP.on) return setTimeout(() => { if (GAME.fl === was && GAME.state === 'play') go(); }, 0); if (VEIL.to) return; return FLOW.cloud(go, f.back ? 'Cloud between us and home. Hold her steady and we come out over our own sea.' : 0); } const on = () => { CLOCK.keep = 1; GAME.start(f); CLOCK.keep = 0; }; if (SKIP.on && !SKIP.d || GAME.manual && !SKIP.on || SKIP.on) return setTimeout(() => { if (GAME.fl === was && GAME.state === 'play') on(); }, 0); SKIP.go(f.back ? 'The mission' : 'Take-off', f.back ? 'The way home' : f.t, f.back ? 60 : 50, on); },
  // trying again goes straight back to where it went wrong
  again(f) { if (f.st === undefined) return f; if (f.sp && FLOW.SP[f.sp]) { const n = FLOW.SP[f.sp](f.kind), s = STORY.L[f.st], r = n.run; return Object.assign(n, { st: f.st, t: f.t, date: f.date, i: f.i, run: g => { r(g); HUD.card(s.t, s.w); } }); } const n = STORY.one(f.st, f.kind); if (n.m || f.nx) return STORY.flight(f.st, f.kind); n.whole = WH() ? 1 : 0; return n; },
  // a mission that ends in the air still has to come home
  home(won, R) {
    const f = GAME.fl; if (!f || !f.whole || f.back || !won || !f.go && AC.ground && AC.landed) return false; if (VEIL.to || VEIL.k) return true; const c = f.go ? null : { hull: AC.hull, holes: AC.holes, eng: AC.eng.map(e => ({ ...e, fire: 0 })), men: CREW.men.map(m => ({ hurt: m.hurt, hp: m.hp, ban: m.ban, dead: m.dead })) };
    this.next({ kind: f.kind, st: f.st, t: f.t, date: f.date, m: null, b: [], sea: .3, sky: this.sky(f), land: this.HOME, back: 1, run: g => this.in(g, f, R, c) }); return true;
  },
  in(g, f, R, c) {
    FIELD.base(); const S = TRIP.open(g, { x: -5200, y: 1500, z: 900, h: 268 * DEG, v: 72, bombs: 0, fuel: .2, alt: 1300 }); S.floor = 14; S.ok = 1; if (c && !FLOW.on) { AC.hull = Math.max(30, c.hull); AC.holes = c.holes; IN.holes(); AC.eng.forEach((e, i) => Object.assign(e, c.eng[i])); S.keep = 2; CREW.men.forEach((m, i) => { if (i) Object.assign(m, c.men[i]); }); }
    AC.route = [-12000, 900]; const end = t => { GAME.fl = f; f.whole = 0; if (t) R.t = `${R.t || ''} ${t}`; GAME.finish(1, R); }; this.leg(g, S, 'The way home'); g.on('landed', () => { g.ok('land'); end(); }); g.on('landing', () => end('You came the last few miles by parachute.')); g.on('lost_', () => end('The aircraft did not survive the landing, but you did.'));
  },
  // is home far enough off to be worth flying to?
  far() { const P = LAND.th.pads[0]; return !!GAME.fl.whole && P.x < -12000 && Math.hypot(P.x - AC.x, P.z - AC.z) > 3500; },
  leg(g, S, t) {
    const P = LAND.th.pads[0]; for (const q of AIR.fs) if (q.hostile) q.set('leave'); AIR.hot = false; HUD.card(t || 'Home', 'The fight is over. Fly home and land.'); g.goal('land', 'Fly home and land, or let the co-pilot do it. Press X to make time run faster', { n: () => MI(Math.hypot(AC.x - P.x, AC.z - P.z)) }); GAME.poi = [{ x: P.x, z: P.z, t: 'the field', r: 400 }];
    g.at(5, () => { if (!d && !S.ld) PHASE.offer('home', 'The fight', 'the landing', () => { S.ld = 1; d = 1; PHASE.final(); }); }); let d = 0; g.each(() => { if (AC.ground || AC.doom) return; if (d) PHASE.clear('home'); if (AC.ap.on && AC.ap.m === 'hold' && PL.st !== 'pilot' && AC.x > -10500 && (!AC.route || AC.ap.alt > 1300)) { AC.route = [-12000, P.z]; AC.ap.alt = Math.min(AC.ap.alt, 1300); } if (AC.x < -10500 && !d) { d = 1; S.ld = 1; GAME.tc = 1; CREW.say('nav', 'That’s our coast. I can see the church.'); } if (d && PL.st !== 'pilot' && AC.ap.on && AC.ap.m === 'hold') AC.land(); });
  }
};

// the take-off, told in three pictures. Enter skips it
const UPUP = {
  go() {
    const P = LAND.th.pads[0], sn = Math.sin(P.h), cs = Math.cos(P.h), at = (al, la, y) => V(P.x + sn * al + cs * la, P.y + y, P.z - cs * al + sn * la), put = (al, v) => { AC.x = P.x + sn * al; AC.z = P.z - cs * al; AC.h = P.h; AC.v = v; AC.y = LAND.g(AC.x, AC.z) + SHIP.S.H - SHIP.S.Z * Math.sin(AC.p); AC.sync(); }, T_ = 13.5; let sh = 0; if (PL.st) PL.leave(); PL.busy = 0; PL.busyF = null; GAME.ord = 0; for (const e of AC.eng) Object.assign(e, { st: 0, on: false }); AC.ap.on = false; HUD.cd = 0;
    [.3, .9, 1.5, 2.1].forEach((t, i) => GAME.ats.push({ t: GAME.t + t, f: () => { const e = AC.eng[[2, 1, 3, 0][i]]; if (e.on) return; e.on = true; e.n = .3; AU.noise('lowpass', 500, 120, 1.2, .7); AU.tone('sawtooth', 90, 200, .5, .05); const w = AC.toWorld(ENGX[[2, 1, 3, 0][i]], ENGY(3) - .5, 0); for (let k = 0; k < 18; k++) FX.add(w.x, w.y, w.z, rnd(-2, 2) - Math.sin(AC.h) * 7, rnd(0, 2), rnd(-2, 2) + Math.cos(AC.h) * 7, rnd(1.5, 4), 1, 2.6, '#9aa0a2', .45, 0, 0, .8); } })); CREW.say('co', 'All four engines are running. Brakes off. Here we go.', 1);
    const roll = () => { for (const e of AC.eng) Object.assign(e, { on: true, n: .95 }); Object.assign(AC.ap, { on: true, m: 'to', ph: 1, i: 0, t: 0 }); AC.thr = 1; AC.flaps = AC.flT = .5; }; let a0 = 0; const old = SC.key; SC.key = c => { if ('KeyE Enter Space Escape'.includes(c)) { SC.cut = 1; return 1; } return 0; };
    SC.cine(T_, (t, dt) => {
      const C = CAM; if (t < 4.6) { const c = AC.toWorld(-13 + t * .9, .6 + t * .15, -9.5 - t * .5), g = LAND.g(c.x, c.z) + .9; c.y = Math.max(c.y, g); C.position.copy(c); C.lookAt(AC.toWorld(-2, .4, -3)); }
      else if (t < 8.6) { if (sh < 1) { sh = 1; roll(); put(-P.len / 2 + 260, 26); a0 = -P.len / 2 + 260 + 78; } const c = at(a0, 15, 1.1); C.position.copy(c); C.lookAt(AC.x, AC.y + .4, AC.z); const j = clamp(1 - Math.hypot(AC.x - c.x, AC.z - c.z) / 60) * .10; C.position.x += rnd(-1, 1) * j; C.position.y += rnd(-1, 1) * j; }
      else { if (sh < 2) { sh = 2; roll(); put(20, 45); a0 = 235; } if (AC.ground) AC.v = Math.max(AC.v, 45); if (t > 10 && AC.ground) { AC.ground = false; AC.gam = .06; AC.y += .4; GAME.on.airborne && GAME.on.airborne(); } if (!AC.ground) { AC.gearT = 0; AC.v = Math.max(AC.v, 52); AC.y += dt * 3; } const c = at(a0, 9, 2.2); C.position.copy(c); C.lookAt(AC.x, AC.y, AC.z); const j = clamp(1 - Math.hypot(AC.x - c.x, AC.y - c.y, AC.z - c.z) / 90) * .16; C.position.x += rnd(-1, 1) * j; C.position.y += rnd(-1, 1) * j; }
    }, { fov: 46, end: () => { SC.key = old; SC.cut = 0; if (AC.ground) { roll(); put(330, 56); AC.ground = false; AC.gam = .06; GAME.on.airborne && GAME.on.airborne(); } for (const e of AC.eng) e.on = true; AC.gearT = 0; AC.gear = Math.min(AC.gear, .4); AC.y = Math.max(AC.y, P.y + 55); AC.v = Math.max(AC.v, 58); GAME.ats.push({ t: GAME.t + .1, f: () => { const g = GAME.goals.find(g => g.id === 'eng'); if (g && !g.s) g.s = 'ok'; } }); } });
  }
};
