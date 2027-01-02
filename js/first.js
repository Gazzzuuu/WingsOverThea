// Wings Over Thea - the first raid is a lesson that does not look like one. One new thing at a time, in the order you will need them.
'use strict';
const FIRST = {
  on() { const F = GAME.fl || {}; return !NET.on && F.st === 0; },
  // nothing but fighters, and only the plain kind, until the bombs have gone
  easy() { return this.on() && !!GAME.S && !GAME.S.drop; },
  // the way ahead is not offered until you have had a go on a gun, or have shown that you do not want one
  hold() { const S = GAME.S; return this.on() && !!S && !!S.fa && (S.fs || 0) < 3 && GAME.t - S.fa < 75; },
  // everybody off, for long enough to do something about the mess
  away(t) { DIR.rest = Math.max(DIR.rest, t); DIR.fight = 0; for (const f of AIR.fs) if (f.hostile && f.hp > 0 && !f.force) { f.passes = 9; if (f.t < 0 || f.d > 900) f.set('leave'); } },
  tick(dt, g, S) {
    if (!this.on() || AC.dead || AC.doom || PL.mode !== 'walk') return; if (AC.ground || SC.eye && SC.eye.full || LAPSE.on) return; S.fa = S.fa || GAME.t; const t = GAME.t - S.fa, st = PL.st;
    // ---- a gun ----
    if (!S.fs) { if (SAVE.d.gun1) S.fs = 3; else if (AC.agl() > 45 && st !== 'pilot') { g.goal('gun', 'Try a gun. Walk up to a waist gun and press E'); S.fs = 1; } else if (t > 75) S.fs = 3; }
    else if (S.fs === 1) { if (GUNST[st]) { g.ok('gun'); g.goal('fire', 'Hold the left mouse button and fire'); S.fs = 2; S.f0 = 0; S.fg = st; S.fn = CREW.am[st]; } else if (t > 80 || S.ph >= 3 && AIR.fs.some(f => f.hostile && f.d < 2500)) { S.fs = 3; GAME.goals = GAME.goals.filter(q => q.id !== 'gun'); } }
    else if (S.fs === 2) { if (GUNST[st]) { if (S.fg !== st) { S.fg = st; S.fn = CREW.am[st]; } if (CREW.am[st] < S.fn) { S.f0 += S.fn - CREW.am[st]; S.fn = CREW.am[st]; } } if (S.f0 >= 14) { g.ok('fire'); S.fs = 3; SAVE.d.gun1 = 1; SAVE.put(); GAME.ats.push({ t: GAME.t + .9, f: () => CREW.say('star', 'That’s all there is to it. Aim ahead of them.') }); } else if (t > 120) { S.fs = 3; GAME.goals = GAME.goals.filter(q => q.id !== 'fire'); } }
    // ---- a hole ----
    if (S.dudT && !S.pt && GAME.t - S.dudT > 14 && CALM.quiet() && !g.has('patch')) { const n = AC.holes.filter(h => !h.tank).length; if (n) { S.pt = n; g.goal('patch', 'Patch a hole. Look at it and hold E', { opt: 1 }); } } if (S.pt && !g.is('patch') && AC.holes.filter(h => !h.tank).length < S.pt) g.ok('patch');
  }
};
