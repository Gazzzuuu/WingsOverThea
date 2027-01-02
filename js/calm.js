// Wings Over Thea - one thing at a time. Everybody who wants to start trouble has to ask here first.
'use strict';
const CALM = {
  l: -99, c: 0, E: 0, et: 0, v: 0, reset() { this.l = -99; this.c = 0; },
  // big things that need you, going on this moment
  n() { let k = 0; if (EV.a || BOARD.live()) k++; if (PHASE.tm) k++; if (RICH.a && RICH.E[RICH.a.k].p) k++; if (DIR.g) k++; if (MINES.on) k++; if (CREW.men.some(c => c.i && c.kd > 0)) k++; if (AIR.fs.some(f => f.ram && !f.ram.s && f.hp > 0)) k++; return k; },
  // flying together: the same one-thing-at-a-time as alone, two at once only when there are four of you
  first() { const F = GAME.fl || {}; return F.st === 0 || !!NET.on && !!F.m && F.m.i < 2; }, cap() { return NET.on && DIR.hu() > 3 && !this.first() ? 2 : 1; },
  gap(s) { return s * (this.first() ? 1.8 : 1) * (OPT.hard < .9 ? 1.5 : OPT.hard > 1.2 ? .6 : 1); },
  free(s = 8) { if (CHAOS.on) return true; if (LAPSE.on) return false; return this.n() < this.cap() && GAME.t - this.l > this.gap(s); },
  // things that are broken and still waiting for somebody. The more there are, the less likely the next hit breaks another
  soft() { if (CHAOS.on) return .5; if (FIRST.easy()) return .10; let k = AC.fire ? 1 : 0; for (const e of AC.eng) if (e.fire > 0) k++; for (const c of CREW.cut) if (c) k++; if (AC.leak > .5 || AC.holes.some(h => h.tank)) k++; const m = OPT.hard > 1.2 || this.cap() > 1 ? 3 : 2; return k >= m ? .08 : k ? .55 : 1; },
  tick() { const n = this.n(); if (n !== this.c) { this.c = n; this.l = GAME.t; } },
  quiet() { return !CHAOS.on && !this.n() && !AIR.fs.some(f => f.hostile && f.hp > 0 && !f.peace && f.d < 3200); },
  // a kick on top of a kick is worth less and less, and there is a ceiling
  arm() {
    Object.defineProperty(AC, 'shake', { configurable: true, enumerable: true, get: () => this.v, set: v => { if (!(v >= 0)) v = 0; if (v <= this.v) { this.v = v; return; } const S = OPT.shk ?? .6, now = SEA.real || 0; this.E *= Math.exp(-Math.max(0, now - this.et) / 3); this.et = now; const t = Math.min(v, v > 2 ? 1.5 : 1) * S, a = t - this.v; if (a <= 0) return; if (a < .06) { this.v = t; return; } const k = 1 / (1 + this.E * (CHAOS.on ? .9 : 2.2)); this.v += a * k; this.E += a * k; } });
  }
};
