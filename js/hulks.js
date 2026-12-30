// Wings Over Thea - how a bomber dies: slowly. Engines first, then fire, then men, then the long spin. And what happens when two of them touch.
'use strict';
const HULKS = {
  ORD: [[1, 3, 0, 2], [2, 0, 3, 1], [3, 2, 1, 0], [0, 1, 2, 3]],
  // which engines have gone, worked out from how badly she is hurt, so everybody in co-op sees the same ones go
  out(s) { return s.hp < 28 ? 3 : s.hp < 50 ? 2 : s.hp < 74 ? 1 : 0; }, dead(s, e) { return this.ORD[s.i % 4].indexOf(e) < this.out(s); },
  // one hit never does it. She gets worse, and there is time to watch
  soak(s, k) { if (s.tough !== undefined || k >= 90) return s.hp - k; const h = s.hp - k, fl = s.hp > 60 ? 34 : s.hp > 30 ? 16 : 0; return Math.max(h, fl || Math.max(h, s.hp > 6 ? 3 : -1)); },
  chunk(x, y, z, v, n, big) { for (let i = 0; i < n; i++) { const m = BITS.M[(BITS.i = (BITS.i + 1) % 24)]; if (big && i < big) { const j = [0, 6, 12, 18, 1, 7][rnd(6) | 0], q = BITS.M[j]; BITS.L = BITS.L.filter(o => o.m !== q); q.visible = true; q.position.set(x, y, z); BITS.L.push({ m: q, v: v.clone().multiplyScalar(.8).add(V(rnd(-12, 12), rnd(-3, 12), rnd(-12, 12))), w: V(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)), t: rnd(6, 9), k: 1 }); continue; } BITS.L = BITS.L.filter(o => o.m !== m); m.visible = true; m.position.set(x + rnd(-2, 2), y + rnd(-.6, .6), z + rnd(-2, 2)); BITS.L.push({ m, v: v.clone().multiplyScalar(rnd(.6, .92)).add(V(rnd(-9, 9), rnd(-3, 7), rnd(-9, 9))), w: V(rnd(-8, 8), rnd(-8, 8), rnd(-8, 8)), t: rnd(4, 7), k: rnd() < .35 ? 1 : 0 }); } },
  // in local metres to the world, leaning the way she leans
  pt(s, x, y, z) { return V(x, y, z).applyEuler(_e.set(s.p || 0, -s.h, -(s.r || 0), 'YXZ')).add(V(s.x, s.y, s.z)); },
  bail(s, vx, vz) { s.cn = (s.cn || 0) + 1; const q = this.pt(s, rnd() < .5 ? -1.2 : 1.2, -.8, rnd() < .5 ? 6 : -2); WING.chutes.push({ x: q.x, y: q.y - 3, z: q.z, vx: vx * .5, vz: vz * .5, o: 0, sd: rnd(9) }); },
  // every frame for a bomber still flying
  fly(s, dt, S, C) {
    const n = this.out(s), v = WING.lead ? AC.vel() : WING.vel(), O = this.ORD[s.i % 4], far = Math.hypot(s.x - AC.x, s.z - AC.z) > 1400; if (s.no === undefined) s.no = n;
    if (n > s.no) { for (let i = s.no; i < n; i++) { const e = O[i], q = this.pt(s, ENGX[e], .1, ENGZ[e]); FX.boom(q.x, q.y, q.z, .45); this.chunk(q.x, q.y, q.z, v, 3, 0); s.eb = s.eb || [0, 0, 0, 0]; s.eb[e] = rnd(16, 30); } AU.boom(clamp(.5 - Math.hypot(s.x - AC.x, s.z - AC.z) / 900, 0, .35)); once('wbad', 28, () => CREW.say(pick(['port', 'star', 'top', 'rear']), n === 1 ? `${s.n} has lost an engine. It’s burning.` : n === 2 ? `${s.n} is in trouble. Two engines out, and she’s dropping back.` : `${s.n} is on one engine! They won’t hold her much longer.`)); s.no = n; }
    if (n < s.no) s.no = n; s.lag = damp(s.lag || 0, s.tough !== undefined ? 0 : n > 2 ? 130 : n > 1 ? 58 : 0, .05, dt);
    if (n) for (let i = 0; i < n; i++) { const e = O[i], b = s.eb ? s.eb[e] = Math.max(0, s.eb[e] - dt) : 0, q = rnd() < dt * (far ? 12 : 30) ? this.pt(s, ENGX[e], .1, ENGZ[e] + 3.0) : null; if (!q) continue; const hot = b > 0 || s.hp < 22; FX.add(q.x, q.y, q.z, v.x * .30, .4, v.z * .30, hot ? 3.4 : 2, hot ? 1.3 : .8, hot ? 3.6 : 2.2, hot ? '#171412' : '#8a8f92', hot ? .55 : .32); if (hot) { FX.add(q.x, q.y, q.z, v.x * .86, v.y, v.z * .86, .32, 1.7, 2.2, [5, 2, .4], .85, 1); if (rnd() < .2) FX.add(q.x, q.y, q.z, v.x * .7 + rnd(-4, 4), rnd(-3, 3), v.z * .7 + rnd(-4, 4), rnd(.7, 1.6), .16, 0, [7, 3, .7], 1, 1, 9.8); } }
    if (n && rnd() < dt * .05 * n) { const e = O[rnd(n) | 0], q = this.pt(s, ENGX[e] * 1.1, 0, .5); this.chunk(q.x, q.y, q.z, v, 1 + (rnd(2) | 0), s.hp < 25 && rnd() < .3 ? 1 : 0); }
    if (NET.cl || s.tough !== undefined || GAME.S && GAME.S.guard) return;
    // the fire wins, or it goes out and she limps home
    if (s.hp < 30) { if (s.fate === undefined) s.fate = rnd() < .45 ? 1 : 0; if (s.fate) { s.hp = Math.min(31, s.hp + dt * .25); return; } s.hp -= dt * .75; if (s.hp < 11) { s.bt = (s.bt ?? .5) - dt; if (s.bt < 0 && (s.cn || 0) < 7) { s.bt = rnd(.9, 2.2); if (!s.cn) once('bail', 25, () => CREW.say(pick(['rear', 'port', 'star']), `They’re jumping! ${s.n} is finished. Count the chutes.`, 1)); this.bail(s, v.x, v.z); } } if (s.hp <= 0) this.drop(s); }
    else s.fate = undefined;
  },
  // she lets go. k: hit hard by us, so there is nobody left at the controls
  drop(s, k) { if (s.st !== 'ok') return; WING.hurt(s, 1e6, 1); if (k) { s.md = 'spin'; s.bx = rnd(2.2, 4); s.cn = 99; } },
  mode(s) { const q = rnd(); s.md = q < .55 ? 'spin' : q < .78 ? 'roll' : 'dive'; s.sd2 = rnd() < .5 ? -1 : 1; s.w = 0; s.bx = rnd() < .5 ? rnd(5, 12) : 1e9; s.v2 = 74; },
  fall(s, dt) {
    if (!s.md) this.mode(s); s.sd2 = s.sd2 || 1; s.v2 = s.v2 || 74; s.t += dt; const t = s.t, sd = s.sd2;
    if (s.md === 'spin') { s.w = damp(s.w || 0, sd * 1.75, .45, dt); s.h = wrap2(s.h + s.w * dt); s.p = damp(s.p, -.62, .5, dt); s.r = damp(s.r, sd * .55, .8, dt); s.vy = damp(s.vy, -52, .28, dt); s.v2 = damp(s.v2, 24, .3, dt); }
    else if (s.md === 'roll') { s.w = damp(s.w || 0, sd * 2.5, .5, dt); s.r += s.w * dt; s.p = damp(s.p, -.95, .34, dt); s.vy = damp(s.vy, -95, .25, dt); s.v2 = damp(s.v2, 62, .3, dt); }
    else { s.p = damp(s.p, -1.05, .22, dt); s.r = damp(s.r, sd * .5, .4, dt); s.h = wrap2(s.h + sd * .10 * dt); s.vy = damp(s.vy, -110, .16, dt); s.v2 = damp(s.v2, 70, .3, dt); }
    const sn = Math.sin(s.h), cs = Math.cos(s.h); s.x += sn * s.v2 * dt; s.z -= cs * s.v2 * dt; s.y += s.vy * dt; const v = V(sn * s.v2, s.vy, -cs * s.v2);
    for (const e of [s.eng, (s.eng + 2) % 4]) if (rnd() < dt * 34) { const q = this.pt(s, ENGX[e], .1, ENGZ[e] + 2.6); FX.add(q.x, q.y, q.z, v.x * .8, v.y * .8, v.z * .8, .42, 2.3, 3.4, [6, 2.3, .45], .9, 1); } { const q = this.pt(s, ENGX[s.eng], .1, ENGZ[s.eng] + 2.6); FLK.trail(s, q.x, q.y, q.z, v, 1.7, .075); }
    if (rnd() < dt * .8) this.chunk(s.x, s.y, s.z, v, 1, rnd() < .25 ? 1 : 0); if (s.cn < s.ch && t > 1.2 + s.cn * .8 && t < 11) this.bail(s, v.x, v.z);
    if (t > s.bx) { this.burst(s, v); return; } const g = LAND.g(s.x, s.z); if (s.y < g + 4) { s.st = 'gone'; FX.boom(s.x, g + 4, s.z, 3); AU.boom(.35); }
  },
  burst(s, v) { s.st = 'gone'; BREAK.go(s.x, s.y, s.z, new T.Quaternion().setFromEuler(new T.Euler(s.p || 0, -s.h, -(s.r || 0), 'YXZ')), v || V(0, -20, 0), { w: 1.4, T: 40 }); v = v || V(Math.sin(s.h) * 40, -30, -Math.cos(s.h) * 40); const D = Math.hypot(s.x - AC.x, s.y - AC.y, s.z - AC.z); AIR.mega(s.x, s.y, s.z, v, 1.1); this.chunk(s.x, s.y, s.z, v, 10, 4); FLASH.go(s.x, s.y, s.z, 160); AU.boom(clamp(1 - D / 1400, .15, .8)); if (D < 260) AC.shake = Math.max(AC.shake, .5 * (1 - D / 260)); },
  // ---- two bombers touching ----
  P: [[0, 0, -10], [0, 0, -4], [0, 0, 3], [0, .4, 10], [0, 3.8, 14.6], [-8, .2, -1], [8, .2, -1], [-15.2, .8, 0], [15.2, .8, 0], [-5.6, .6, 14], [5.6, .6, 14]], ct: 0, kx: 0, ky: 0, kz: 0,
  in(p) { return Math.abs(p.x) < 2.6 && Math.abs(p.y) < 2.9 && p.z > -10.5 && p.z < 16 || Math.abs(p.x) < 15.6 && Math.abs(p.y - .3) < 1.35 && Math.abs(p.z + .6) < 2.6 || Math.abs(p.x) < 5.8 && Math.abs(p.y - .6) < .8 && Math.abs(p.z - 13.8) < 1.8 || Math.abs(p.x) < .6 && p.y > 0 && p.y < 5.4 && p.z > 11.5 && p.z < 16.5; },
  bump(dt) {
    const f = 1 - Math.exp(-dt * 1.5); if (Math.abs(this.kx) + Math.abs(this.ky) + Math.abs(this.kz) > .05) { AC.x += this.kx * dt; AC.y += this.ky * dt; AC.z += this.kz * dt; this.kx -= this.kx * f; this.ky -= this.ky * f; this.kz -= this.kz * f; }
    this.ct -= dt; if (NET.cl || GAME.state !== 'play' || !WING.on || AC.ground || AC.dead || PL.mode !== 'walk') { this.pv = null; return; } const pv = new Map(), old = this.pv, A = V(AC.x, AC.y, AC.z);
    for (const s of WING.ships) {
      if (s.st !== 'ok' && s.st !== 'fall') continue; const d = V(s.x, s.y, s.z).sub(A); if (d.lengthSq() > 5600) continue; pv.set(s, d); if (this.ct > 0) continue; const E = new T.Euler(s.p || 0, -s.h, -(s.r || 0), 'YXZ'), iq = new T.Quaternion().setFromEuler(E).invert(); let hit = null;
      for (const q of this.P) { const w = AC.toWorld(...q), l = w.clone().sub(V(s.x, s.y, s.z)).applyQuaternion(iq); if (this.in(l)) { hit = w; break; } const w2 = this.pt(s, ...q), l2 = AC.toLocal(w2.x, w2.y, w2.z); if (this.in(l2)) { hit = w2; break; } } if (!hit) continue;
      const o = old && old.get(s), rv = o ? d.clone().sub(o).divideScalar(Math.max(dt, .001)) : V(), n = d.clone().normalize(), cl = clamp(Math.max(-rv.dot(n), rv.length() * .45), 0, 70); this.knock(s, hit, n, cl); break;
    } this.pv = pv;
  },
  knock(s, p, n, cl) {
    const hard = cl > 8.5 || s.st === 'fall', k = clamp(cl / 16, .15, 1), push = 7 + cl * .55, v = AC.vel(), l = AC.toLocal(s.x, s.y, s.z), sd = l.x > 0 ? -1 : 1; this.ct = .9; this.kx = -n.x * push; this.ky = -n.y * push * .8; this.kz = -n.z * push * .8; s.kv = V(n.x, n.y * .8 + .05, n.z).multiplyScalar(push * 1.5); s.kr = (l.x > 0 ? 1 : -1) * (.5 + k);
    for (let i = 0; i < 34; i++) FX.add(p.x + rnd(-1, 1), p.y, p.z + rnd(-1, 1), v.x * .8 + rnd(-26, 26), v.y + rnd(-14, 20), v.z * .8 + rnd(-26, 26), rnd(.4, 1.2), rnd(.12, .3), 0, [8, 4.4, 1.3], 1, 1, 9.8); for (let i = 0; i < 6; i++) FX.add(p.x, p.y, p.z, v.x * .7 + rnd(-6, 6), rnd(-3, 5), v.z * .7 + rnd(-6, 6), rnd(1.5, 3), 1.6, 3, '#3a3733', .5); this.chunk(p.x, p.y, p.z, v, hard ? 7 : 3, hard ? 1 : 0); if (hard) FX.boom(p.x, p.y, p.z, .8); FLASH.go(p.x, p.y, p.z, 40);
    AU.clank(2); AU.noise('bandpass', 520, 110, 1.1, .5 + .3 * k); AU.boom(.35 + .35 * k); AC.hit(.08 + .26 * k); AC.swerve(.25 + .6 * k, sd); if (hard && PL.st !== 'pilot') PL.dizzy(.6);
    if (hard) { if (s.st === 'ok') { this.drop(s, 1); CREW.say(pick(['port', 'star', 'co']), `We hit ${s.n}! She’s out of control!`, 1); } else s.bx = Math.min(s.bx || 9, s.t + .6); } else { WING.hurt(s, 14 + 20 * k); once('knk', 8, () => CREW.say(pick(['co', 'port', 'star']), pick([`We touched ${s.n}! Give her some room!`, 'That was a bomber! We just bounced off a BOMBER!']), 1)); }
  },
  // ---- men under parachutes. Ours are left alone ----
  shoot(px, py, pz, b) {
    for (const c of WING.chutes) { if (!c.en || c.gone || c.o < .3 || Math.abs(c.x - b.x) > 60 || Math.abs(c.z - b.z) > 60) continue; const man = seg(px, py, pz, b.x, b.y, b.z, c.x, c.y, c.z) < 1.15, can = !c.tn && seg(px, py, pz, b.x, b.y, b.z, c.x, c.y + 7.4, c.z) < 3.7; if (!man && !can) continue; PL.hm = Math.max(PL.hm, .16);
      if (man) { const v = V(b.vx, b.vy, b.vz).normalize(); for (let i = 0; i < 12; i++) FX.add(c.x, c.y + rnd(-.4, .5), c.z, v.x * rnd(3, 16) + rnd(-3, 3), rnd(-2, 4), v.z * rnd(3, 16) + rnd(-3, 3), rnd(.5, 1.3), rnd(.12, .4), rnd(.4, 1.4), pick(['#7a0d0a', '#5a0806', '#94140e']), .85, 0, 6); c.lp = 1; c.dr = 5; c.hv = (c.hv || 0) + rnd(-1.5, 1.5); AU.noise('lowpass', 420, 120, .09, .25); this.tell(); }
      else { c.hn = (c.hn || 0) + 1; for (let i = 0; i < 5; i++) FX.add(b.x, c.y + rnd(6, 9), b.z, rnd(-4, 4), rnd(-2, 3), rnd(-4, 4), rnd(.8, 1.8), rnd(.15, .4), .3, '#e4dfd0', .8, 0, 2); if (c.hn >= 3) { c.tn = .01; c.ws = rnd() < .5 ? -1 : 1; HUD.pop('Tangled'); AU.noise('bandpass', 900, 300, .5, .2); this.tell(); } } return 1; } return 0;
  },
  tell() { GAME.ats.push({ t: GAME.t + 1.6, f: () => once('chsh', 60, () => CREW.say(pick(['port', 'star', 'rear', 'co']), pick(['He was already out of it, Skipper.', 'Jesus. … Eyes on the sky, everybody.', 'I didn’t see that. None of us saw that.']))) }); },
  // the canopy wrapped round him, streaming
  build(im) { const c = new Mesher(.03, 99), R = []; for (let i = 0; i <= 10; i++) { const u = i / 10; R.push(Array.from({ length: 11 }, (_, j) => { const a = j / 10 * TAU + u * 5.5, r = (.16 + .62 * Math.sin(u * PI) ** .8) * (1 + .35 * Math.sin(a * 3 + u * 9)); return [Math.sin(a) * r + Math.sin(u * 7) * .35, 1.1 + u * 7.6, Math.cos(a) * r + Math.cos(u * 5) * .3]; })); } c.loft(R, '#e4dfcf', M.cloth); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU, q = .34 + .1 * (j % 3); c.pipe([V(Math.sin(a) * .3, 1.6 + j * .22, Math.cos(a) * .3), V(Math.sin(a + 1.7) * q, .7, Math.cos(a + 1.7) * q), V(Math.sin(a + 3.4) * q, .1, Math.cos(a + 3.4) * q), V(Math.sin(a + 5) * q * .9, -.5, Math.cos(a + 5) * q * .9)], .028, '#bdb8a8', M.cloth, 4); } for (const s of [-1, 1]) { c.rod(V(s * .16, -.05, 0), V(s * .17, -.48, .10), .095, '#565a3e', M.cloth, 7); c.rod(V(s * .17, -.48, .10), V(s * .15, -.92, -.04), .075, '#4a4d36', M.cloth, 7); c.box(.11, .10, .26, s * .15, -.98, .02, '#2a1d14', M.cloth); c.rod(V(s * .22, .50, 0), V(s * .46, .34, .16), .07, '#4a3322', M.cloth, 6); c.rod(V(s * .46, .34, .16), V(s * .30, .62 - s * .3, .34), .058, '#4a3322', M.cloth, 6); } c.rod(V(0, 0, 0), V(0, .52, 0), .19, '#4a3322', M.cloth, 9); c.ball(.125, 0, .74, 0, '#b98a68', M.cloth, 1, 1.15, 1, 10); c.ball(.135, 0, .78, -.02, '#3b2a1c', M.cloth, 1, 1, 1, 10); c.box(.36, .40, .10, 0, .28, .17, '#c9b98a', M.cloth); return im(c.done(), WORLDMAT, 24); }
};
