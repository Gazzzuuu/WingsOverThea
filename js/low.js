// Wings Over Thea - flying lower than anybody should: a line through the scenery, and what every low mission needs along it.
'use strict';
const LOW = {
  mk(f, mat = WORLDMAT, j = .05) { const m = new Mesher(j, 99); f(m); const o = new T.Mesh(m.done(), mat); o.own = 1; o.frustumCulled = false; return o; },
  grp(...o) { const G = SC.add(new T.Group()); if (o.length) G.add(...o); return G; },
  // many of one thing. e: [x, y, z, turn, size]
  many(geo, L, mat = WORLDMAT) { const o = new T.InstancedMesh(geo, mat, L.length), Q = new T.Quaternion(), E = new T.Euler(), W = V(), Z = V(); L.forEach((p, i) => { Z.setScalar(p[4] || 1); o.setMatrixAt(i, _m.compose(W.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, p[3] || 0, 0)), Z)); }); o.frustumCulled = false; return SC.add(o); },
  geo(f, j = .06) { const m = new Mesher(j, 99); f(m); return m.done(); },
  // a smooth line through points, measured in metres along itself
  line(P, st = 8) {
    const c = new T.CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal'); c.arcLengthDivisions = Math.min(6000, P.length * 60); const L = c.getLength(), n = Math.ceil(L / st), A = c.getSpacedPoints(n), d = L / n, H = A.map((p, i) => { const a = A[Math.max(0, i - 1)], b = A[Math.min(n, i + 1)]; return bearing(b.x - a.x, b.z - a.z); });
    return { L, A, at(s) { const u = clamp(s / d, 0, n - .001), i = u | 0, f = u - i, a = A[i], b = A[i + 1], h = wrap2(H[i] + wrap(H[i + 1] - H[i]) * f); return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), z: lerp(a.z, b.z, f), h, g: (b.y - a.y) / d }; },
      off(s, l, u = 0) { const p = this.at(s); return V(p.x + Math.cos(p.h) * l, p.y + u, p.z + Math.sin(p.h) * l); },
      near(x, z, s0) { let b = 0, bd = 1e12; const i0 = s0 == null ? 0 : Math.max(0, (s0 / d | 0) - 25), i1 = s0 == null ? n : Math.min(n, (s0 / d | 0) + 45); for (let i = i0; i <= i1; i++) { const q = (A[i].x - x) ** 2 + (A[i].z - z) ** 2; if (q < bd) { bd = q; b = i; } } const p = A[b], h = H[b]; return clamp(b * d + (x - p.x) * Math.sin(h) - (z - p.z) * Math.cos(h), 0, L); },
      s(x, z) { return this.near(x, z); } };
  },
  // the co-pilot follows the line. Take the wheel and it is up to you
  ride(g, S, R, o = {}) {
    S.R = R; S.s = (GAME.fl.cp && GAME.fl.cp.low ? GAME.fl.cp.s : 0) || o.s || 0; S.off = [0, 0]; S.bk = 0; for (const k in CREW.am) CREW.am[k] = Math.round(CREW.am[k] * (k === 'rear' ? 1.3 : 2)); const p = R.at(S.s), v0 = o.v || 66; Object.assign(AC, { x: p.x, y: p.y, z: p.z, h: p.h, v: v0, gam: 0, r: 0, vy: 0 }); AC.hold(); AC.ap.m = 'form'; AC.sync(); let hr = 0, bn = 0; const cp0 = STAKE.load(g, S), ms = [...(o.marks || []), ...(o.cps || []).map(q => [q[0], () => STAKE.save(S, q[1])])].filter(q => !cp0 || q[0] > cp0 + 2).sort((a, b) => a[0] - b[0]);
    WING.start({ x: p.x, y: p.y, z: p.z, h: p.h, v: v0 }); WING.slot = [0, 0, 0]; S.fl = o.wing || []; WING.ships.forEach((s, i) => { if (!S.fl[i]) s.st = 'gone'; else { s.tough = .10; } });
    AC.ap.fly = (s, dt) => {
      if (GAME.S !== S) { s.ap.fly = null; return; } const R = S.R, V_ = (S.v || v0) * (s.live() < 2 ? .9 : 1), q = R.at(S.s), a = R.at(S.s + V_ * 1.0), n = V(Math.cos(q.h), 0, Math.sin(q.h)), ex = q.x + n.x * S.off[0] - s.x, ez = q.z + n.z * S.off[0] - s.z, ey = q.y + S.off[1] - s.y + Math.sin(GAME.t * .8) * .7, k = Math.min(.8, 40 / Math.max(1, Math.hypot(ex, ey, ez)));
      const vx = Math.sin(a.h) * V_ + ex * k, vz = -Math.cos(a.h) * V_ + ez * k, vy = lerp(q.g, a.g, .6) * V_ + ey * k * 1.25, vh = Math.max(34, Math.hypot(vx, vz)), dh = clamp(wrap(bearing(vx, vz) - s.h) * 1.5, -.40, .40); hr = damp(hr, dh, 2.6, dt); s.h = wrap2(s.h + hr * dt); s.v = damp(s.v, V_, 1.1, dt); const gm = clamp(Math.atan2(vy, vh), -.42, .46); s.gam = damp(s.gam, gm, 3, dt);
      bn = damp(bn, clamp(Math.atan(hr * s.v / 9.81) * (S.bf || .95), -.95, .95) + (S.bk || 0), 2, dt); s.r = damp(s.r, bn, 2.4, dt); s.cr = s.r; s.cp = s.aoa + gm; s.thr = damp(s.thr, clamp(.6 + gm * 1.4), 1.4, dt); s.h = wrap2(s.h - 9.81 * Math.tan(s.r) / Math.max(s.v, 30) * dt);
    };
    g.each(dt => {
      if (GAME.S !== S || AC.dead) return; S.s = S.R.near(AC.x, AC.z, S.s); if (AC.ap.on && AC.ap.m === 'hold' && !NAV.flies() && !AC.doom && !S.free) AC.ap.m = 'form'; while (ms.length && S.s >= ms[0][0]) ms.shift()[1](); const q = S.R.at(S.s); Object.assign(WING, { x: q.x, y: q.y, z: q.z, h: q.h, v: AC.v, alt: q.y, vy: 0 }); const C = Math.cos(q.h), N = Math.sin(q.h);
      S.fl.forEach((f, i) => { const s = WING.ships[i]; if (!f || !s || s.st !== 'ok') return; const w = S.R.off(S.s + f[0], f[1], f[2]), dx = w.x - q.x, dz = w.z - q.z; s.s = [dx * C + dz * N, w.y - q.y, -(dx * N - dz * C)]; s.o = s.s.slice(); });
      // too wide of the line with your own hands on the wheel
      if (NAV.flies()) { const d = Math.hypot(q.x - AC.x, q.z - AC.z); if (d > (o.wide || 260)) once('wide', 9, () => CREW.say('nav', o.lost || 'We’re off course, Skipper! Get back on the line!', 1)); }
    });
    return R;
  },
  boom(x, y, z, k = 1, sh = 900) { FX.boom(x, y, z, k); FLASH.go(x, y + 6, z, 60 * k); const D = Math.hypot(x - AC.x, y - AC.y, z - AC.z); AU.boom(clamp(1.1 - D / 1500, .12, .95)); AC.shake = Math.max(AC.shake, clamp(1 - D / sh) * .7 * Math.min(1.4, k)); },
  dirt(x, y, z, n = 20, c = ['#2a2622', '#4b3a2a'], k = 1) { for (let i = 0; i < n; i++) FX.add(x, y, z, rnd(-16, 16) * k, rnd(6, 34) * k, rnd(-16, 16) * k, rnd(1, 2.6), rnd(.4, 1.2), .3, pick(c), .9, 0, 14, .2); },
  aim(o, x, y, z) { o.rotation.order = 'YXZ'; const dx = AC.x - x, dy = AC.y - y, dz = AC.z - z; o.rotation.y = Math.atan2(-dz, dx); o.rotation.z = Math.atan2(dy, Math.hypot(dx, dz)); },
  // two barrels that belong to somebody
  tubes(k = 1) { return this.mk(m => { for (const [a, b] of [[-.3, 0], [.3, 0], [-.3, .5], [.3, .5]]) m.rod(V(.2 * k, b * k, a * k), V(3.0 * k, (b + .1) * k, a * k), .07 * k, '#22262a', M.steel, 7, .05 * k); m.box(.9 * k, 1.0 * k, 1.3 * k, -.1 * k, .2 * k, 0, '#3f463c', M.steel); m.box(.1 * k, 1.1 * k, 1.9 * k, .8 * k, .3 * k, 0, '#4a5247', M.paint); }); },
  fire(f, dt, rate = 1.8, far = 560) { if (f.gone || f.d > far) return; f.gun = (f.gun ?? rnd(1)) - dt; if (f.gun > 0) return; f.bn = (f.bn || 0) + 1; f.gun = f.bn % 8 ? .10 : rnd(rate * .6, rate * 1.3) / (.7 + .3 * OPT.hard); AIR.stream(V(f.x, f.y + 1, f.z), f.d); FX.add(f.x, f.y + 1, f.z, 0, 0, 0, .05, .9, 3, [5, 3, 1], .9, 1); if (f.bn % 2) AU.noise('lowpass', 900, 120, .16, .34 * clamp(1.1 - f.d / 900, .1), { out: 1 }); },
  // a gun on something, with a crew who would like to go home
  gun(x, y, z, o = {}) { const G = this.grp(this.tubes(o.k || 1)); G.position.set(x, y, z); const q = { G, f: SC.foe({ x, y: y + .5, z, r: o.r || 4.6, hp: o.hp || 24, hostile: false, gun: rnd(1.5), die: (f, pl) => { if (f.gone) return; f.gone = 1; G.visible = false; LOW.boom(f.x, f.y, f.z, 1); if (pl) HUD.pop(o.pop || 'Gun gone'); o.die && o.die(f, pl); } }) }; q.tick = (dt, on = 1, rate, far) => { if (q.f.gone) return; q.f.hostile = !!on && q.f.d < (far || 620); if (!q.f.hostile) return; this.aim(G, G.position.x, G.position.y, G.position.z); this.fire(q.f, dt, rate, far); }; return q; },
  // things on the floor that somebody can use
  use(p, r, t, fn, o = {}) { const u = { tmp: 1, id: 'gad', p, r, pri: o.pri ?? 4, hold: o.hold, t, when: o.when || (() => 1), fn }; IN.use.push(u); return u; },
  prop(f, x, y, z, ry = 0) { const m = new Mesher(.03, 99); f(m); const o = new T.Mesh(VOX.flat(m.done(), .85), INMAT); o.position.set(x, y, z); o.rotation.y = ry; o.frustumCulled = false; return SC.inn(o); },
  // billowing stuff: snow, steam, ash. Lumpy, torn at the edges, lit by the sun and, if you like, from inside
  puffs(n, col, hot) { const g = new T.IcosahedronGeometry(1, 2), U = { ...ENV, uCol: uf(V(...col)), uHot: uf(V(...(hot || [0, 0, 0]))) }, m = new T.ShaderMaterial({ side: T.FrontSide, uniforms: U, vertexShader: GN + 'uniform float uT;varying vec3 vN,vW,vO;varying float vD;void main(){float sd=fract(float(gl_InstanceID)*.61803)*31.;vec3 q=position;float d=(vn(q.xy*2.1+sd+uT*.25)+vn(q.yz*2.3+sd*1.7-uT*.2)+vn(q.zx*2.7+sd*.7))*.42+vn(q.xy*5.5+q.z*4.+sd)*.20;vD=d;vO=q*3.+sd;vec4 w=modelMatrix*instanceMatrix*vec4(q*(.55+d*.72),1.);vN=normalize(mat3(instanceMatrix)*q);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GN + GSKY + 'uniform vec3 uCol,uHot;varying vec3 vN,vW,vO;varying float vD;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);float t=vn(vO.xy*1.7+vO.z)*.55+vn(vO.yz*4.1+vO.x)*.30+vn(vO.xz*9.)*.15;float e=dot(n,v);float h=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(e*1.5+(t-.5)*1.3<h*.85)discard;n=normalize(n+(vec3(vn(vO.xy*2.3),vn(vO.yz*2.3),vn(vO.zx*2.3))-.5)*1.3);float s=max(dot(n,uSun),0.)*.75+.12+.25*pow(max(dot(-v,uSun),0.),3.)*(1.-e);float ao=smoothstep(.45,1.15,vD+(t-.5)*.5);vec3 c=uCol*(uSunC*s+mix(uHor,uZen,.35+.3*n.y)*(.55+.45*n.y))*(.35+.75*ao);c+=uHot*pow(1.-ao,2.2)*(1.4-.6*n.y)*exp(-max(vW.y-260.,0.)*.0022);gl_FragColor=vec4(fogged(c,vW),1.);}' }), o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; o.U = U; const Z = _m.makeScale(0, 0, 0); for (let i = 0; i < n; i++) o.setMatrixAt(i, Z); return SC.add(o); },
  slow(t, k = .3) { SLOW.next = 0; SLOW.go(t, k, 0); },
  plane(k = 'jager') { const gm = geoOf('fighter', k), G = new T.Group(); G.rotation.order = 'YXZ'; G.add(new T.Mesh(gm.g, gm.sk ? FGH.mat(...gm.sk) : WORLDMAT)); G.traverse(o => { o.frustumCulled = false; }); return SC.add(G); },
  wave(n, a0, up = 300, far = 2300, k) { const L = []; for (let i = 0; i < n; i++) { const a = AC.h + a0 + (i - (n - 1) / 2) * .22, q = AIR.fighter('axis', AC.x + Math.sin(a) * far, AC.y + up + i * 50, AC.z - Math.cos(a) * far, wrap2(a + PI), { day: 1, k: k || 'jager' }); q.st = 'form'; q.v = 160; q.hp = Math.min(q.hp, 7); q.t = -i * .7; L.push(q); } return L; },
  done(g, S, t) { if (S.fin) return; S.fin = 1; S.low = 0; for (const f of AIR.fs) if (f.hostile) f.set('leave'); g.at(t || 4, () => TRIP.end(1)); }
};
MODELS.pine = () => { const m = new Mesher(.14, 99); m.cyl(.22, .34, 3, 0, 1.5, 0, '#2a2018', M.wood, 0, 0, 0, 5); for (let i = 0; i < 3; i++) m.geo(new T.ConeGeometry(3.3 - i * .85, 6.2, 7, 1, true), ['#1f2f1a', '#263a22', '#2f4628'][i], M.cloth, 0, 5.2 + i * 3.5, 0, 0, i, 0); return m.done(); };
