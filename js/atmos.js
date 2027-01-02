// Wings Over Thea - the air itself: dust in the sunbeams, breath in the cold, mist on the field at dawn, and rags of cloud going past.
'use strict';
const ATMOS = {
  M: { dawn: .0062, morning: .0036, haze: .0050, golden: .0024, fog: .0090, night: .0040, cold: .0042, dusk: .0034, red: .0030, overcast: .0016 }, ma: 0, wa: 0, pb: 2, g: 0,
  // how much of a sunbeam you can see: a little always, a lot when somebody has been firing
  dust() { const c = IU.uSC.value; if (c.x + c.y < .05) return 0; if (GUNST[PL.st] || PL.st === 'pilot') return .05; const z = SMK.cell(PL.z); return .36 + 1.2 * (SMK.D[z] || 0) + (AC.ground ? .12 : 0); },
  tick(dt) {
    const U = ENV.uGm.value, P = LAND.th && LAND.th.pads[0], on = P && !P.ice && GAME.state !== 'title', p = CAM.position; let m = 0; if (on) { m = (this.M[SKY.name] || 0) * clamp(1.6 - Math.hypot(p.x - P.x, p.z - P.z) / 5200) * clamp(1.25 - FRONTS.wet * 1.4); U.y = P.y; } this.g = Math.abs(m - this.g) > .003 && GAME.state === 'base' ? m : damp(this.g, m, .7, dt); U.x = this.g < 2e-5 ? 0 : this.g; U.z = 4.2;
    if (GAME.state !== 'play' || PL.mode !== 'walk') return; const inn = !PL.out && !PL.top && !PL.st || PL.st === 'pilot' || PL.st === 'chair';
    if (inn && SMK.o && OPT.gfx > 0) { this.ma += dt * (IU.uSC.value.x > .1 ? 15 : 2); while (this.ma > 1) { this.ma--; const z = clamp(PL.z + rnd(-3.4, 3.4), -9, 12.4); SMK.add(rnd(-1, 1), rnd(-.5, 1.3), z, rnd(-.05, .05), rnd(-.03, .03), rnd(-.06, .09), rnd(4, 8), rnd(.0045, .0095), 0, rnd(.5, .95), 3); } }
    // cold enough to see who is talking, not yet high enough for a mask
    const cold = AC.ground ? (/dawn|cold|fog|night/.test(SKY.name) ? .5 : 0) : clamp((AC.y - 700) / 1500) * (CREW.high() ? .25 : 1); if (inn && cold > .05) {
      for (const c of CREW.men) { if (!c.i || c.dead || c.gone || !c.h || !c.h.g.visible || Math.abs(c.z - PL.z) > 6) continue; if ((c.br = (c.br ?? rnd(3)) - dt) > 0) continue; c.br = rnd(2.6, 4.2) * (c.job ? .6 : 1); const g = c.h.g, s = Math.sin(g.rotation.y), k = Math.cos(g.rotation.y), dn = c.h.fall > .5, sit = !c.job && STN[c.at] && STN[c.at].sit, y = c.y + (dn ? .25 : c.at === 'rear' ? 1.05 : sit ? 1.22 : 1.60); for (let i = 0; i < 2; i++) SMK.add(g.position.x - s * .16, y, g.position.z - k * .16, -s * rnd(.25, .5), rnd(-.02, .08), -k * rnd(.25, .5), rnd(.9, 1.5), rnd(.030, .045), rnd(.10, .16), .15 * cold, 0); }
      if ((this.pb -= dt) < 0) { this.pb = rnd(3, 4.4); const d = ICAM.getWorldDirection(V()), q = ICAM.position; SMK.add(q.x + d.x * .32, q.y - .16, q.z + d.z * .32, d.x * .4, .06, d.z * .4, 1.3, .035, .16, .085 * cold, 0); }
    }
    // the edge of a cloud, torn into rags and thrown past the window
    if (AC.ground || AC.v < 35 || GAME.tc > 2) return; const v = AC.vel(), n = v.length(), a = CLOUD.d(AC.x + v.x * 2, AC.y + v.y * 2, AC.z + v.z * 2), c = Math.max(a, AC.cloud); if (c < .02) return; this.wa += dt * (4 + 16 * Math.min(c * 2, 1)); const rx = -v.z / n, rz = v.x / n; while (this.wa > 1) { this.wa--; const f = rnd(55, 130), s = (rnd() < .5 ? -1 : 1) * rnd(9, 46); FX.add(p.x + v.x / n * f + rx * s, p.y + rnd(-20, 16), p.z + v.z / n * f + rz * s, rnd(-2, 2), rnd(-1, 1), rnd(-2, 2), rnd(1.5, 2.6), rnd(6, 16), rnd(1, 4), '#dfe4e8', rnd(.06, .15) * clamp(.4 + c * 2)); }
  }
};
