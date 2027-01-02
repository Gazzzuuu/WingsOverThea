// Twenty-Five - a gunner goes down for half a minute, the other side notices, and somebody had better take his guns.
'use strict';
// how they come in when one corner of the bomber has stopped shooting. x to her right, y up, z behind
FIGURE.blind = (s, st) => ({ k: 'blind', ...{
  rear: { v: 92, p: [[s * 70, 70, 1150], [s * 26, 30, 540], [s * 9, 13, 190], [s * 26, 34, 40], [s * 150, 130, -280], [s * 420, 240, -720]] },
  port: { v: 98, p: [[-1100, 90, s * 220], [-520, 34, s * 90], [-150, 13, 14], [-24, 40, -8], [240, 130, -150], [620, 220, -420]] },
  star: { v: 98, p: [[1100, 90, s * 220], [520, 34, s * 90], [150, 13, 14], [24, 40, -8], [-240, 130, -150], [-620, 220, -420]] },
  top: { v: 112, p: [[s * 320, 820, 340], [s * 130, 430, 150], [s * 22, 90, 22], [-s * 60, -90, -60], [-s * 200, -240, -240], [-s * 420, -160, -600]] },
  ball: { v: 96, p: [[s * 280, -820, 380], [s * 120, -420, 160], [s * 24, -90, 18], [s * 70, 50, -100], [s * 220, 190, -320], [s * 460, 140, -620]] },
  nose: { v: 112, p: [[s * 60, 50, -1300], [s * 24, 24, -580], [s * 14, 18, -160], [s * 44, 44, 130], [s * 180, 120, 480], [s * 380, 200, 820]] }
}[st] });
const DOWN = {
  K: { top: ['Top turret', 'the top turret', -.62, -3.95], ball: ['Ball turret', 'the ball turret', .85, 2.2], rear: ['Tail guns', 'the tail', .4, 10.7], port: ['Left waist gun', 'the left gun', -.8, 6.2], star: ['Right waist gun', 'the right gun', .8, 3.9], nose: ['Nose turret', 'the nose', .45, -7.95] },
  cd: 36, last: '', reset() { this.cd = rnd(30, 42); this.last = ''; this.held_ = 0; FOC.f = null; FOC.t = FOC.cd = 0; for (const c of CREW.men) c.kd = c.kd_ = 0; },
  home: st => st === 'nose' ? 'bomb' : st, of(c) { return c.at === 'bomb' ? 'nose' : c.at; }, who(st) { return CREW.men.find(c => c.i && c.kd > 0 && this.of(c) === st); }, is(st) { return !!this.who(st); },
  manned(st) { return PL.st === st || !!NET.at(this.home(st)); },
  first() { return CREW.men.filter(c => c.i && c.kd > 0 && !c.gone && !c.dead).sort((a, b) => b.kd - a.kd)[0]; },
  // ---- the host decides who and when ----
  tick(dt) {
    this.view(dt); if (NET.cl) return; for (const c of CREW.men) if (c.kd > 0) { c.kd -= dt; if (c.dead || c.gone || c.hum || c.out) c.kd = 0; else if (c.kd <= 0) { c.kd = 0; this.up(c, 0); } }
    const S = GAME.S; if (!S || S.calm || S.nodn || FIRST.easy() || AC.ground || AC.doom || AC.dead || GAME.sleep || CREW.bell || GAME.state !== 'play' || S.ld) return; const L = AIR.fs.filter(f => f.hostile && f.hp > 0 && !f.peace && f.d < 1500), hot = GAME.t - (AC.hT ?? -99); if (!L.length && !(S.tg && S.tg().length) && !SC.H.some(f => f.hostile && !f.gone && f.hp > 0 && f.d < 700)) return; if (DIR.g && DIR.g.t < 4) return; this.cd -= dt * (hot < 3 ? 1.3 : 1); if (this.cd > 0) return; if (!CALM.free(10)) { this.cd = 3; return; }
    if (EV.a || BOARD.live() || PHASE.tm || SC.eye && SC.eye.full || PL.mode !== 'walk' || CREW.men.some(c => c.kd > 0)) { this.cd = 5; return; } const hu = NET.on ? NET.humans().length + 1 : 1, m = GAME.fl && GAME.fl.m, f = m ? clamp(m.f) : .5; this.cd = rnd(58, 88) / (.55 + .45 * OPT.hard) / (.8 + .4 * f) / (1 + .08 * (hu - 1)) * (CALM.first() ? 1.7 : 1); this.any(L); if (hu > 3 && !CALM.first()) GAME.ats.push({ t: GAME.t + 5, f: () => { if (!EV.a) this.any(L); } });
  },
  any(L) {
    const S = GAME.S, C = Object.keys(this.K).filter(st => { if (S.dst && !S.dst().includes(st)) return 0; const c = CREW.on(this.home(st)); return c && !c.hum && !this.manned(st) && !(st === 'nose' && (GAME.run || PL.st === 'sight')) && CREW.am[st] > 0; }); if (!C.length) return; const w = C.map(st => { const d = Math.abs(STN[this.home(st)].z - PL.z); return (st === this.last ? .15 : 1) * (d > 15 ? .5 : d > 3 ? 1.3 : .8) * (st === 'nose' ? .7 : 1); }); let r = rnd(w.reduce((a, b) => a + b, 0)), i = 0; while (i < C.length - 1 && (r -= w[i]) > 0) i++; this.start(C[i], L);
  },
  start(st, L = AIR.fs.filter(f => f.hostile && f.hp > 0 && f.d < 1500)) {
    const c = CREW.on(this.home(st)), k = this.K[st]; if (!c) return 0; this.last = st; const o = STN[c.at], z = st === 'nose' ? -8.4 : o.z; c.job = null; c.kd = (24 + Math.abs(o.z - PL.z) * .9) * (OPT.hard > 1.2 ? 1.2 : 1); c.kt = c.kd; c.hp = Math.max(30, c.hp - 6); Object.assign(c, { x: k[2], z: k[3], y: flo(k[3]) });
    for (let i = 0; i < 2; i++) GAME.ats.push({ t: GAME.t + i * .14, f: () => { AU.clank(1.1); AC.shake = Math.max(AC.shake, .5 + .3 * clamp(1 - Math.abs(PL.z - z) / 8)); AU.noise('lowpass', 900, 120, .2, .6); } }); AU.boom(.5); for (let i = 0; i < 1; i++) { const h = SKIN.hole(z - 1.2, z + 1.2, .3, 1.7, st === 'port' ? -1 : st === 'star' ? 1 : 0, 1.5, 2.1); if (h) { AC.holes.push(h); SMK.burst(h); } } IN.holes(); for (let i = 0; i < 40; i++) IN.puff(o.x * .8, o.y + 1, z, rnd(-3, 3), rnd(-1, 3), rnd(-3, 3), rnd(.4, 1.3), .03, i < 12 ? 2 : 1, i < 12 ? 5 : .4); BLOOD.at(c.x, c.y + .6, c.z, null, .5); NET.tap('hi', .06);
    SAY(STN[c.home].n, pick(['Agh!', 'I can’t see! I can’t…', 'My head…']), 1); GAME.ats.push({ t: GAME.t + 1.1, f: () => CREW.say(st === 'rear' ? 'star' : st === 'top' ? 'co' : st === 'nose' ? 'nav' : 'radio', pick([`${CREW.last(c)}’s down! He’s breathing, he’s just out cold! Somebody take ${k[1]}!`, `They got ${CREW.last(c)}! He’ll come round, but there’s nobody on ${k[1]}!`]), 1) }); HUD.news('Trouble', `${CREW.last(c)} is unconscious. Take over ${k[1]}, or wake him with E`, 2);
    // and they can see it from out there
    const go = L.filter(f => f.hp > 0 && !f.force && !f.ram && !f.ace && !f.peace && f.o.day && f.o.kind !== 'heavy' && f.o.kind !== 'komet').sort((a, b) => a.d - b.d).slice(0, 2 + (OPT.hard > 1 ? 1 : 0)); go.forEach((f, i) => { Object.assign(f, { bl: st, K: null, fig: null, tgt: null, passes: 0 }); f.set('form'); }); const S = GAME.S; if (S && !S.cus && go.length < 2) { DIR.rest = 0; const D = { nose: 0, top: .3, rear: PI, ball: PI - .2, port: -PI / 2, star: PI / 2 }[st]; for (let i = 0; i < 2; i++) { const a = AC.h + D + (i - .5) * .12, q = AIR.fighter('axis', AC.x + Math.sin(a) * 1700, AC.y + (st === 'top' ? 700 : st === 'ball' ? -650 : 100), AC.z - Math.cos(a) * 1700, wrap2(a + PI), { day: 1, k: 'jager' }); q.st = 'form'; q.v = 165; q.hp = 6; q.t = -i * 1.4; q.bl = st; go.push(q); } } if (go.length) GAME.ats.push({ t: GAME.t + 4.5, f: () => { if (c.kd > 0 && !this.manned(st)) CREW.say('co', `They know. They’re lining up on ${k[1]}!`, 1); } }); return 1;
  },
  wake(c) { if (NET.cl) { c.kd = 0; c.wkT = GAME.t + 1.2; NET.ev('wk', c.home); return; } if (!(c.kd > 0)) return; c.kd = 0; this.up(c, 1); },
  up(c, by) { c.job = { k: 'man', st: c.at, ph: 'go', t: 0, quiet: 1 }; if (c.at === 'ball' || c.at === 'top' || c.at === 'bomb' || c.at === 'rear') { const s = STN[c.at]; c.x = s.x * .5 + c.x * .5; } SAY(STN[c.home].n, by ? pick(['All right! All right! I’m awake!', 'Did we win? No? Give me my guns.', 'Stop slapping me. I’m up.']) : this.manned(this.of(c)) ? pick(['I’m up. You keep it, you’re doing better than me.', 'I’m back. Is that my gun you’re using?']) : pick(['I’m up. I’m up. Where are they?', 'Who hit me? I’m going back on the gun.'])); },
  // ---- everybody sees this part ----
  view(dt) {
    FOC.tick(dt); const kf = CREW.men[0].kf || 0; for (const c of CREW.men) { if (!c.i) continue; if (c.kd > 0 && !c.kd_) { c.kd_ = 1; c.cov = 0; c.kt = Math.max(c.kt || 0, c.kd); } if (c.kd > 0) { if (PL.st && PL.st === this.of(c) && !c.cov) { c.cov = 1; c.kf0 = kf; if (kf === c.kf0) HUD.pop('You have the gun'); } } else if (c.kd_) { c.kd_ = 0; c.kt = 0; if (c.cov && kf > c.kf0) { const n = kf - c.kf0, k = this.K[this.of(c)]; DECK.deeds.held = (DECK.deeds.held || 0) + 1; HUD.pop(n > 1 ? `Held ${k ? k[1] : 'the gun'}, ${n} down` : `Held ${k ? k[1] : 'the gun'}`); PL.hotT = GAME.t + 8; } } }
  }
};
// "Everybody on that one": the man you are looking at becomes everybody's target for a few seconds
const FOC = {
  f: null, t: 0, cd: 0, mine: 0,
  call() {
    if (AC.ground || PL.mode !== 'walk' || CHART.on) return; if (this.cd > 0) { AU.click(); return; } const d = CAM.getWorldDirection(V()), P = CAM.position; let b = null, bs = .955; for (const f of AIR.fs) { if (!f.hostile || f.hp <= 0 || f.peace || f.d > 2200) continue; const v = V(f.x - P.x, f.y - P.y, f.z - P.z), l = v.length(), a = v.dot(d) / l + (l < 700 ? .012 : 0); if (a > bs) { bs = a; b = f; } } if (!b) { AU.click(); SAY('', 'Look at an enemy fighter, then press Z. Every gunner will shoot at it.'); this.cd = 1; return; }
    this.cd = 6; this.mine = 1; if (NET.cl) { this.f = b; this.t = 9; NET.ev('fc', b.id); } else this.set(b, NET.on ? SAVE.d.name || 'Skipper' : 'You');
  },
  set(f, who) { this.f = f; this.t = 9; const d = Math.hypot(f.x - AC.x, f.z - AC.z), a = wrap(bearing(f.x - AC.x, f.z - AC.z) - AC.h), o = (Math.round(a / (PI / 6)) + 12) % 12 || 12, e = Math.atan2(f.y - AC.y, d); SAY(who, `Everybody on that one! ${['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][o]} o’clock ${e > .14 ? 'high' : e < -.12 ? 'low' : 'level'}!`, 1); AU.tone('square', 880, 880, .07, .06); AU.tone('square', 1175, 1175, .1, .06, { at: .08 }); if (NET.host) NET.ev('fc', f.n % 8000); },
  tick(dt) { this.cd = Math.max(0, this.cd - dt); const f = this.f; if (!f) return; this.t -= dt; if (f.hp <= 0) { if (this.mine) { HUD.pop('Good call'); DECK.deeds.call = (DECK.deeds.call || 0) + 1; this.cd = 1; } this.f = null; this.mine = 0; } else if (this.t <= 0 || f.gone || !f.hostile) { this.f = null; this.mine = 0; } }
};
