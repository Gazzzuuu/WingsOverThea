// Twenty-Five - a mission in long phases. When one is done you are offered the next, and you can take it or stay and fly.
'use strict';
const PHASE = {
  cur: null, tm: null, q: 0, reset() { this.cur = null; this.tm = null; this.q = 0; this.shown = 0; const e = $('#phase'); if (e) e.hidden = true; },
  // id, what is behind you, what comes next, how to get there
  MIN: { go: 50, sea: 35, coast: 55, run: 40, home: 95, round: 12, again: 8, on: 9 }, offer(id, done, next, go, o) { if (this.cur && this.cur.id === id || LAPSE.on) return; this.cur = { id, done, next, go, t: 0, ...o }; }, clear(id) { if (this.cur && (!id || this.cur.id === id)) this.cur = null; },
  can() { return !!this.cur && !LAPSE.on && (!!this.cur.go || !NET.on) && !NET.cl && !AC.spin && !this.tm && !SKIP.on && GAME.state === 'play' && PL.mode === 'walk' && !PL.rope && !PL.top && !(AC.live() < 2 && AC.agl() < 600) && PL.busy <= 0 && !GAME.sleep && !AC.ground && !AC.doom && !AC.dead && !EV.a && !BOARD.live() && !(SC.eye && SC.eye.full) && !AIR.fs.some(f => f.hostile && f.hp > 0 && f.d < 5000); },
  take() { if (LAPSE.on) { LAPSE.stop(0); return 1; } const c = this.cur; if (!this.can()) return 0; if (c.end && !NET.on) { AU.click(); LAPSE.go(c); return 1; } this.cur = null; GAME.tc = 1; AU.click(); if (CHART.on) CHART.toggle(0); SKIP.go(c.done, c.next, this.MIN[c.id] || 45, () => { c.go(); NAV.jump(); LAPSE.fill(); }); return 1; },
  tick(dt) {
    const T_ = this.tm; if (T_) { T_.t -= dt; if (T_.ok()) { this.tm = null; T_.win && T_.win(); } else if (T_.t <= 0) { this.tm = null; T_.fail(); } }
    const c = this.cur, on = this.can() && !CHART.on; if (on) { c.t += dt / Math.max(1, GAME.tc || 1); if (OPT.auto && c.t > 6) this.take(); } const e = $('#phase'), k = on ? c.id + c.next : ''; if (k === this.sg) return; this.sg = k; e.hidden = !k; if (!k) return; e.innerHTML = `<kbd>J</kbd><p><small>Skip ahead to</small>${esc(c.next)}</p>`; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; if (c.t < .2 && AU.on) { AU.tone('triangle', 520, 520, .14, .05); AU.tone('triangle', 780, 780, .25, .05, { at: .09 }); }
  },
  // the long straight bit down to the runway, if the co-pilot has her
  near() { if (this.cur || !AC.ap || !AC.ap.on || AC.ap.m !== 'land' || AC.ground || LX.st > 1) return; const P = LAND.th.pads[0], al = () => (AC.x - P.x) * Math.sin(P.h) - (AC.z - P.z) * Math.cos(P.h), left = () => AC.ap.ph === 1 ? -P.len / 2 - 3700 - al() : 9000; if (left() < 1200) return; this.offer('last', 'The way home', 'the last two miles', null, { going: 'Lining up with the runway', top: 7, low: 1, k: () => AC.ap.ph === 1 ? 1 : 0, end: () => AC.ap.m !== 'land' || AC.ap.ph === 1 && left() < 0, left: () => Math.max(0, AC.ap.ph === 1 ? left() : Math.hypot(P.x - Math.sin(P.h) * (P.len / 2 + 5000) - AC.x, P.z + Math.cos(P.h) * (P.len / 2 + 5000) - AC.z) + 1300) }); },
  // on the last mile, wheels down, runway ahead
  final() {
    const P = LAND.th.pads[0], sn = Math.sin(P.h), cs = Math.cos(P.h), o = P.len / 2 + LX.plan(); BOARD.reset(); for (const q of AIR.fs) q.end(); AIR.fs = []; Object.assign(AC, { x: P.x - sn * o, z: P.z + cs * o, y: P.y + 3.9 + (o - P.len / 2 + 90) * .068, h: P.h, r: 0, p: 0, v: 64, gam: -.05, wps: null, route: null, cable: 0 }); if (!AC.gearJam) { AC.gear = AC.gearT = 1; AC.flaps = AC.flT = .5; } NAV.seat(); AC.ap.on = true; AC.land(); AC.ap.ph = 1; AC.sync(); FX.clear(); if (AC.gearJam) { AC.gearT = 1; CREW.tt.crank = 14; } HUD.card('Our own airfield', AC.gearJam ? 'The landing gear is stuck. Go to the back of the bomb bay and turn the hand crank!' : PL.st === 'pilot' ? 'The runway is straight ahead. You are flying, so land the aircraft.' : 'The runway is straight ahead. The co-pilot is landing.');
  },

  // ---- things that go wrong on the way ----
  bad(n, ck = 0, far = 2300) { const L = []; for (let i = 0; i < n; i++) { const a = AC.h + ck + (i - (n - 1) / 2) * .16, q = AIR.fighter('axis', AC.x + Math.sin(a) * far, AC.y + 260 + i * 50, AC.z - Math.cos(a) * far, wrap2(a + PI), { day: 1, k: 'jager' }); q.st = 'form'; q.v = 150; q.hp = Math.min(q.hp, 6); q.t = -i * .8; L.push(q); } return L; },
  EVT: {
    // they knew when you were leaving
    raid(g) {
      const n = 2 + (OPT.hard > 1 ? 1 : 0); AU.tone('sine', 420, 760, 1.6, .05); CREW.say('radio', 'Tower to all aircraft! Enemy fighters over the airfield! They followed somebody home!', 1); let L = [];
      g.at(3, () => { L = PHASE.bad(n, pick([.6, -.6, 2.6])); GAME.tc = 1; g.goal('raid', 'Enemy fighters are attacking the airfield. Use any gun and shoot them down', { opt: 1, n: () => `${L.filter(q => q.hp <= 0).length} of ${n}` }); for (let i = 0; i < 4; i++) g.at(1 + i * .7, () => { const P = LAND.th.pads[0], x = P.x + rnd(-260, 260), z = P.z + rnd(-200, 200); FX.boom(x, LAND.g(x, z), z, .8); AU.boom(.2); }); });
      let d = 0; g.when(() => L.length && !d && L.every(q => q.hp <= 0 || !AIR.fs.includes(q)), () => { d = 1; const k = L.some(q => q.hp <= 0); g[k ? 'ok' : 'bad']('raid'); if (k) { HUD.pop('Airfield is safe'); CREW.say('radio', 'Tower says thank you. Tower says it twice.'); } }); g.at(75, () => { for (const q of L) if (q.hp > 0) q.set('leave'); });
    },
    // a few hundred gulls and one bomber
    birds(g) {
      CREW.say(CREW.on('bomb') ? 'bomb' : 'co', 'Birds! Birds! Dead ahead! PULL UP!', 1); g.at(1.7, () => {
        AC.shake = Math.max(AC.shake, 1.2); for (let i = 0; i < 7; i++) g.at(i * .13, () => { AU.clank(.8); AU.noise('lowpass', 700, 120, .16, .5); }); for (let i = 0; i < 70; i++) { const w = AC.toWorld(rnd(-12, 12), rnd(-3, 4), rnd(-70, -8)), v = AC.vel(); FX.add(w.x, w.y, w.z, v.x * .25 + rnd(-4, 4), rnd(-2, 3), v.z * .25 + rnd(-4, 4), rnd(.8, 2.2), rnd(.25, .5), .5, '#e9e9e4', .9); }
        const h = SKIN.hole(-9.8, -8.2, .5, 1.5, 0, .9, 1.3); if (h) { AC.holes.push(h); SMK.burst(h); IN.holes(); } const c = CREW.on('bomb') || CREW.on('nav'); if (c) { CREW.wound(c, 34); g.at(2, () => SAY(STN[c.home].n, 'One came straight through the glass. I’ve got feathers in my mouth. And blood.', 1)); } const i = pick([1, 2]), e = AC.eng[i]; if (e.on) { e.hp = Math.min(e.hp, 55); g.at(4, () => CREW.say('top', `Engine ${i + 1} swallowed a bird. It’s coughing, but it’s still running.`)); } g.goal('birds', 'Birds broke the nose window. Go to the nose, patch the hole and bandage the wounded man', { opt: 1 }); let H = h; g.when(() => (!H || !AC.holes.includes(H)) && (!c || !c.hurt || c.ban || c.dead), () => { g.ok('birds'); HUD.pop('Good as new'); });
      });
    },
    // a propeller that will not listen
    prop(g) {
      const i = rnd(4) | 0, e = AC.eng[i]; if (!e.on || e.fire > 0) return PHASE.EVT.birds(g); AU.tone('sawtooth', 180, 620, 5, .05); const t = CREW.on('top'); CREW.say('top', `Engine ${i + 1}’s out of control! The propeller’s spinning too fast! Switch it off before it catches fire!`, 1); g.goal('prop', `Switch off engine ${i + 1} before it catches fire. The engine panel is on the right wall, behind the co-pilot`, { opt: 1 }); GAME.tc = 1; let hp = e.hp, help = 0;
      const T_ = PHASE.tm = { t: 26, T: 26, l: `ENGINE ${i + 1} OUT OF CONTROL`, s: 'Use the engine panel: right wall, behind the co-pilot', e: i, ok: () => { if (rnd() < .3) AC.shake = Math.max(AC.shake, .25 + .5 * (1 - T_.t / 26)); if (T_.t < 5 && !help) { help = 1; if (t && CREW.able(t) && rnd() < .45) { e.on = false; SAY(STN[t.home].n, 'Got it! It’s off. I couldn’t wait any longer, Skipper.'); } } return !e.on || AC.ground; }, win: () => { g.ok('prop'); HUD.pop('Engine off'); g.at(16, () => { if (!e.on && !(e.fire > 0) && e.hp > 20 && !AC.ground) { e.on = true; CREW.say('top', `I’ve fixed the propeller on engine ${i + 1}. Starting it again, gently.`); } }); }, fail: () => { g.bad('prop'); e.hp = Math.min(e.hp, 60); e.fire = .01; AU.boom(.8); AC.shake = 1.4; AC.hit(.12); CREW.say('top', `Engine ${i + 1}’s torn itself apart! It’s on fire!`, 1); } };
    },
    // a pair of them, looking for somebody alone
    patrol(g) { CREW.say('top', 'Two of them, low over the water. They’ve seen us.', 1); const L = PHASE.bad(2, pick([.9, -.9, 0]), 2600); GAME.tc = 1; g.goal('patrol', 'Two enemy fighters on patrol. Use any gun and shoot them down', { opt: 1, n: () => `${L.filter(q => q.hp <= 0).length} of 2` }); let d = 0; g.when(() => !d && L.every(q => q.hp <= 0 || !AIR.fs.includes(q)), () => { d = 1; const k = L.some(q => q.hp <= 0); g[k ? 'ok' : 'bad']('patrol'); if (k) HUD.pop('Patrol beaten'); }); g.at(70, () => { for (const q of L) if (q.hp > 0) q.set('leave'); }); }
  },
  last: '', busy: 0, roll(g, L, after = 5) { if (NET.on) return; const k = pick(L.filter(k => k !== this.last)); this.last = k; this.busy = 1; g.at(after + rnd(-2, 4), () => { g.at(12, () => { this.busy = 0; }); if (AC.ground || AC.doom || GAME.sleep) return; this.EVT[k](g); }); }
};
