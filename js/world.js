// Wings Over Thea - one world. Every place we fly to is somewhere on the same map, and the only way to get there is to go.
'use strict';
const WORLD = {
  R: 34000, N: 576, F: 2300, C: {}, M: () => ({ sand: SANDS, gorge: GORGE, fjord: FJ, still: STILL, gaze: GAZE, murk: MURK, morta: MORTA, ville: VILLE, heath: HEATH, farm: FARM, driftice: ICELAND_ }),
  // O: where its middle is on the big map. B: how much of it is real: west, east, north, south. way: how to come in, x z height. at: how far before the last point it begins
  P: {
    sand: { O: [7000, 20500], B: [-10700, 13500, -6000, 6000], way: [[-16500, -900, 900], [-12200, 0, 420], [-7800, 10, 66], [-3600, 10, 60]], at: 500, em: 1, grp: 1, t: 'Bir Kharaz' },
    fjord: { O: [5500, -22300], B: [-8900, 9000, -4400, 4400], way: [[-17500, 1500, 900], [-13000, 0, 260], [-9000, 0, 62]], at: 1700, em: 1, t: 'Dypvatn' },
    morta: { O: [-10500, 24200], B: [-4800, 4800, -4300, 4300], way: [[-9800, -1900, 800], [-7800, -430, 190], [-6600, -430, 62]], at: 900, em: 1, t: 'Isola Morta' },
    gorge: { O: [14000, -12600], B: [-8600, 10500, -4700, 4700], way: [[-13000, 0, 1450], [-9700, null, 1050], [-7600, null, 740], [-5400, null, 430]], at: 300, t: 'Hochsee' },
    still: { O: [8500, -15000], B: [-9000, 9000, -4200, 4200], way: [[-13500, 0, 1100], [-10800, 0, 460], [-8100, null, 84]], at: 1300, t: 'Stillwald' },
    gaze: { O: [9500, -13500], B: [-9000, 9000, -4200, 4200], way: [[-13500, 0, 1100], [-10800, 0, 440], [-8200, null, 70]], at: 1300, t: 'Schwarzkamm' },
    murk: { O: [-13000, -24500], B: [-6900, 8500, -2600, 2600], way: [[-9800, 2600, 900], [-9100, 300, 330], [-7300, 0, 212]], at: 1100, t: '' },
    ville: { O: [9500, 1500], B: [-5200, 9000, -4600, 4600], way: [[-11000, 0, 700], [-7600, 0, 210], [-3000, null, 52]], at: 1900, t: 'Villecourt' },
    heath: { O: [12500, 4500], B: [-9000, 9600, -4400, 4400], way: [[-14000, 0, 900], [-10800, 0, 320], [-8000, null, 104]], at: 1500, t: 'Falkenheide' },
    farm: { O: [6000, -1500], B: [-6500, 6500, -6500, 6500], way: [[-7500, 8200, 1300], [1900, 8600, 900], [1500, 5200, 620]], at: 400, end: 0, t: '' },
    driftice: { O: [-19000, -27500], B: [-5600, 5600, -5600, 5600], way: [[1400, 9500, 900], [-150, 4800, 520], [-150, 1100, 430]], at: 350, t: '' },
    open: { O: [0, 0], B: null, way: [[-9000, -6500, 2600], [-3500, -4500, 3500], [3800, 2400, 4100], [0, 0, 4300]], at: 900, hi: 3700, t: '' }
  },
  ST: { tree: 'sand', dam: 'gorge', lamps: 'farm', fjord: 'fjord', rock: 'heath', lava: 'morta', blvd: 'ville', voice: 'murk', eye: 'gaze', bell: 'still', whale: 'open', ice: 'driftice' },
  wt(P, x, z) { const B = P.B; if (!B) return 0; const u = x - P.O[0], v = z - P.O[1], dx = Math.max(B[0] - u, u - B[1], 0), dz = Math.max(B[2] - v, v - B[3], 0); if (!dx && !dz) return 1; const d = Math.hypot(dx, dz); return d >= this.F ? 0 : 1 - smooth(0, this.F, d); },
  put(P, h, x, z) { const w = this.wt(P, x, z); return w ? lerp(h, (P.m ||= this.M()[P.k]).h(x - P.O[0], z - P.O[1]), w) : h; },
  // the famous places are there on every map, whether or not you have any business in them
  embed(t) { const h = t.h, E = Object.values(this.P).filter(P => P.em); t.h = function (x, z) { let y = h.call(this, x, z); if (z < -14000 || z > 11000) for (const P of E) y = WORLD.put(P, y, x, z); return y; }; return t; },
  base() {
    if (this.b) return this.b; const b = this.b = FLIGHT('quick', 0).land(), n = this.N, R = this.R, s = R * 2 / n, H = this.H = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H[j * (n + 1) + i] = LAND.hh(b, -R + i * s, -R + j * s); return b;
  },
  of(k) {
    if (this.C[k]) return this.C[k]; const P = this.P[k], b = this.base(), m = P.m = this.M()[k], [ox, oz] = P.O, n = this.N, R = this.R, s = R * 2 / n, W = n + 1, sh = p => ({ ...p, x: p.x - ox, z: p.z - oz });
    const C = { id: 'w_' + k, world: P, m, ox, oz, R, N: n, c: b.c, tp: null, names: [...b.names.filter(q => q[0] !== 'Isola Morta' || !P.t || P.t !== q[0]), ...(P.t ? [[P.t, ox + (k === 'sand' ? 7600 : 0), oz - 1500, 0]] : [])], ec: z => b.ec(z + oz) - ox, rz: x => b.rz(x + ox) - oz, home: sh(b.pads[0]), pads: [], h: (x, z) => { const X = x + ox, Z = z + oz; if (m && WORLD.wt(P, X, Z) >= 1) return m.h(x, z); let y = b.h(X, Z); if (m && !P.em) y = WORLD.put(P, y, X, Z); return y; } };
    C.own = m ? m.pads.filter(p => !p.skip) : []; C.rest = b.pads.slice(1).filter(p => !p.skip).map(sh).filter(p => !m || !WORLD.wt(P, p.x + ox, p.z + oz)); this.side(C, 0);
    const H = this.H.slice(); if (m && !P.em) { const B = P.B, F = this.F + s; for (let j = 0; j <= n; j++) { const z = -R + j * s - oz; if (z < B[2] - F || z > B[3] + F) continue; for (let i = 0; i <= n; i++) { const x = -R + i * s - ox; if (x < B[0] - F || x > B[1] + F) continue; H[j * W + i] = LAND.hh(C, x, z); } } } C.grid = { n, R, s, H }; P.k = k;
    const L = Object.keys(this.C); if (L.length > 1) delete this.C[L[0]]; return this.C[k] = C;
  },
  // whose runway is the one everybody means: ours, or the one out there
  side(C, out) { C.pads = out && C.own.length ? [...C.own, C.home, ...C.rest] : [C.home, ...C.own, ...C.rest]; },
  get on() { const f = GAME.fl; return !!(f && f.world && LAND.th && LAND.th.world); },
  // ---- what it looks like: the big map, and where we are going laid into it at full size ----
  mats() {
    if (this.mt) return this.mt; const M = LAND.mat, U = M.uniforms, mk = (fine) => { const u = { ...U, uLow: uf(V()), uRock: uf(V()), uK: uf(V()), uOf: uf(new T.Vector2()), uBx: uf(new T.Vector4()) }; let f = M.fragmentShader.replace(/vW\.xz/g, 'vT').replace('varying vec3 vN,vW;void main(){', `uniform vec2 uOf;uniform vec4 uBx;varying vec3 vN,vW;void main(){vec2 vT=vW.xz+uOf;${fine ? 'vec2 bq=min(vW.xz-uBx.xz,uBx.yw-vW.xz);float be=min(bq.x,bq.y)/1100.;if(be<1.&&be<vn(vT*.0032+5.)*.62+vn(vT*.019)*.26+vn(vT*.11)*.12)discard;' : ''}`); if (!/vT=/.test(f)) console.error('land shader changed'); return new T.ShaderMaterial({ uniforms: u, vertexShader: M.vertexShader, fragmentShader: f }); }; return this.mt = [mk(0), mk(1)];
  },
  paint(m, c, lake, ox, oz, B) { const u = m.uniforms; u.uLow.value.set(...c[0]); u.uRock.value.set(...c[1]); u.uK.value.set(c[2], c[3], lake || 0); u.uOf.value.set(ox, oz); if (B) u.uBx.value.set(B[0], B[1], B[2], B[3]); },
  geo(H, n, R, s, ox, oz, skip, push, far) {
    const W = n + 1, pos = [], af = [], idx = [], map = new Int32Array(H.length).fill(-1), at = q => { if (map[q] < 0) { const x = -R + (q % W) * s - ox, z = -R + (q / W | 0) * s - oz; map[q] = pos.length / 3; pos.push(x, H[q], z); af.push(push ? push(x, z, H[q]) : 0); } return map[q]; };
    for (let j = 0; j < n; j++) { const z = -R + (j + .5) * s - oz; for (let i = 0; i < n; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (Math.max(H[a], H[b], H[c], H[d]) < -14 || skip && skip(-R + (i + .5) * s - ox, z)) continue; if ((i + j) & 1) idx.push(at(a), at(c), at(b), at(b), at(c), at(d)); else idx.push(at(a), at(c), at(d), at(a), at(d), at(b)); } }
    if (far) { const S = R / 16, K = 48, nn = K * 2, w = nn + 1, Y = this.Y ||= (() => { const Y = new Float32Array(w * w); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const x = (i - K) * S, z = (j - K) * S, q = Math.max(Math.abs(x), Math.abs(z)); Y[j * w + i] = q < R - 1 ? -40 : this.b.h(x, z) - (q < R + 1 ? 14 : 0); } return Y; })(), id = new Int32Array(w * w).fill(-1), v = q => { if (id[q] < 0) { id[q] = pos.length / 3; pos.push((q % w - K) * S - ox, Y[q], ((q / w | 0) - K) * S - oz); af.push(1); } return id[q]; }; for (let j = 0; j < nn; j++) for (let i = 0; i < nn; i++) { if (Math.max(Math.abs(i + .5 - K), Math.abs(j + .5 - K)) < 15) continue; const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if (Math.max(Y[a], Y[b], Y[c], Y[d]) < -14) continue; idx.push(v(a), v(c), v(b), v(b), v(c), v(d)); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aF', new T.Float32BufferAttribute(af, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
  },
  use(C, scene) {
    if (LAND.key === C.id) return; LAND.key = C.id; LAND.th = C; if (LAND.mesh) { scene.remove(LAND.mesh); LAND.mesh.geometry.dispose(); } this.off(scene); const P = C.world, B = P.B, [a, b] = this.mats(), { n, R, s, H } = C.grid, add = (g, m) => { const o = new T.Mesh(g, m); o.frustumCulled = false; scene.add(o); return o; };
    LAND.mesh = add(this.geo(H, n, R, s, C.ox, C.oz, B && ((x, z) => x > B[0] + 1400 && x < B[1] - 1400 && z > B[2] + 1400 && z < B[3] - 1400), 0, 1), a); this.paint(a, C.c, 0, C.ox, C.oz);
    if (C.m) { const m = C.m, N = m.N, Q = m.R, q = Q * 2 / N; if (!m.grid) { const H = new Float32Array((N + 1) * (N + 1)); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) H[j * (N + 1) + i] = LAND.hh(m, -Q + i * q, -Q + j * q); m.grid = { n: N, R: Q, s: q, H }; } this.mesh = add(this.geo(m.grid.H, N, Q, q, 0, 0, (x, z) => x < B[0] || x > B[1] || z < B[2] || z > B[3], (x, z, y) => y < 5 ? 0 : -.7 * (1 - smooth(900, 1900, Math.min(x - B[0], B[1] - x, z - B[2], B[3] - z)))), b); this.paint(b, m.c, m.lake, 0, 0, B); }
    CHART.img = null;
  },
  off(scene) { if (this.mesh) { scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; } },

  // ---- the flight there ----
  wrap(f) { f.whole = 1; return { nx: f, world: 1, kind: f.kind, st: f.st, t: f.t, date: f.date, m: null, b: [], sea: .35, sky: WHOLE.sky(f), land: f.land, run: g => this.out(g, f) }; },
  // under the cloud if there is room under it, over it if there is not
  cruise(y) { const c = CLOUD.u.uCl.value; return c.x > 620 ? Math.min(y, c.x - 130) : Math.max(y, c.y > 2600 ? y : c.y + 120); },
  // high enough for whatever is in front of us
  clear(y, far = 9000, m = 240) { const s = Math.sin(AC.h), c = Math.cos(AC.h); let h = 0; for (let d = 0; d <= far; d += 300) h = Math.max(h, LAND.g(AC.x + s * d, AC.z - c * d)); return Math.max(y, h > 20 ? h + m : 0); },
  // and a little help over the last ridge, because nobody wants to see this one end on a hillside
  ridge(dt) { if (AC.ground || PL.st === 'pilot' || !AC.ap.on) { this.li = 0; return; } const s = Math.sin(AC.h), c = Math.cos(AC.h); let n = 0; for (const d of [150, 400, 700, 1050, 1450, 1900]) n = Math.max(n, (LAND.g(AC.x + s * d, AC.z - c * d) + 110 - AC.y) / Math.max(3, d / 74)); this.li = damp(this.li || 0, clamp(n, 0, 60), 1.6, dt); if (this.li > .2) AC.y += this.li * dt; },
  pts(C) { const P = C.world, m = C.m; return P.way.map(([x, z, y]) => [x, z === null ? (m.cz ? m.cz(x) : m.riv(x)) : z, y]); },
  out(g, f) {
    const C = LAND.th, P_ = C.world, W = this.pts(C), L = W[W.length - 1], A = W[W.length - 2]; this.side(C, 0); FIELD.base(); const P = C.pads[0], s = Math.sin(P.h), c = Math.cos(P.h), S = TRIP.open(g, {}), say = (h, t, u) => CREW.say(h, t, u); S.floor = 25; AC.reset({ x: P.x - s * (P.len / 2 - 90), z: P.z + c * (P.len / 2 - 90), h: P.h, ground: true, bombs: 8, lights: 1 }); PL.reset({ x: 0, z: .9, yaw: 0 }); HUD.card(f.t, 'You are on our own runway, with the engines off.'); if (C.world.k === 'gorge') this.lake();
    GAME.track = [[P.x, P.z, 0, 'field'], ...W.map((q, i) => [q[0], q[1], q[2], i === W.length - 1 ? P_.t || f.t : ''])]; GAME.poi = [{ x: L[0], z: L[1], t: P_.t || f.t, r: 600 }];
    g.goal('eng', 'Press Enter and the co-pilot takes off. Or sit in the pilot’s seat and press 1, 2, 3 and 4 to start the engines yourself', { n: () => PL.st === 'pilot' ? `${AC.live()} of 4 turning` : '' }); g.when(() => AC.live() === 4, () => { g.ok('eng'); if (g.has('way')) return; g.goal('to', `Hold W for full power. At 110 mph, ${OPT.yoke ? 'pull the mouse towards you' : 'move the mouse up'} to lift off`); });
    const d = (q, x = AC.x, z = AC.z) => Math.hypot(q[0] - x, q[1] - z), left = () => { let r = d(W[i]); for (let k = i; k < W.length - 1; k++) r += d(W[k + 1], W[k][0], W[k][1]); return r; }, hd = bearing(L[0] - A[0], L[1] - A[1]); let i = 0, D0 = 0, u = 0, air = 0, half = 0, low = 0, done = 0, sk = 0;
    g.on('airborne', () => {
      g.ok('to'); if (air) return; air = 1; D0 = left(); PHASE.roll(g, ['raid', 'birds', 'ahead', 'prop']); g.at(6, () => PHASE.offer('go', 'Take-off', f.t, () => { const k = (P_.at || 0) + 700; i = W.length - 1; if (WING.on) WING.clear(); sk = 1; sky(1); Object.assign(AC, { x: L[0] - Math.sin(hd) * k, z: L[1] + Math.cos(hd) * k, y: ((x, z) => { let y = lerp(L[2], A[2], clamp(k / Math.hypot(A[0] - L[0], A[1] - L[1]))); for (let q = 0; q < 1600; q += 100) y = Math.max(y, LAND.g(x + Math.sin(hd) * q, z - Math.cos(hd) * q) + 90 - q * .05); return y; })(L[0] - Math.sin(hd) * k, L[1] + Math.cos(hd) * k), h: hd, v: 70, vy: 0, gam: 0, p: .04, r: 0, route: null, gear: 0, gearT: 0, flT: 0, way: 0 }); AC.hold(); AC.ap.alt = L[2]; AC.sync(); HELM.reset(); FX.clear(); go(); })); g.goal('way', P_.hi ? 'Press G to raise the wheels, then climb and fly to the place marked on the map. Press X to make time run faster' : 'Press G to raise the wheels, then fly to the place marked on the map. Press X to make time run faster', { n: () => `${MI(left())}, heading ${deg3(bearing(W[i][0] - AC.x, W[i][1] - AC.z))}` }); say('co', 'Off the ground.'); g.at(14, () => say('nav', `Steer ${deg3(bearing(W[0][0] - AC.x, W[0][1] - AC.z))}. It’s about ${MI(left())}.`));
    });
    if (P_.k === 'gorge') P_.up = 1500; const sky = SKY.to(f.sky, f), go = () => { const r = d(W[i]), al = (AC.x - L[0]) * Math.sin(hd) - (AC.z - L[1]) * Math.cos(hd); if (done) return; if (i < W.length - 1 ? 0 : P_.hi ? r < (P_.at || 400) && AC.y > P_.hi : al > -(P_.at || 0) && al < 900 && r < (P_.at || 0) + 1300) { if (!P_.hi && AC.y > L[2] + 420 && L[2] < 300) { once('down', 12, () => say('nav', 'We’re here, Skipper, but we’re far too high. Get her down low!', 1)); if (al > 300) { i = Math.max(0, W.length - 2); } return; } done = 1; g.ok('way'); GAME.tc = 1; PHASE.clear(); this.begin(f); } };
    g.each(dt => {
      if (air && !done && i < 2) this.ridge(dt); if (!air || AC.ground || AC.doom || AC.dead || done) return; const q = W[i], r = d(q); if (i < W.length - 1) { const n = W[i + 1], ux = n[0] - q[0], uz = n[1] - q[1]; if (r < 1100 || (AC.x - q[0]) * ux + (AC.z - q[1]) * uz > 0 && r < 4200) i++; } else if (P_.hi && r < 700 && AC.y < P_.hi) i = W.length - 2;
      u = Math.max(u, 1 - left() / D0); sky(smooth(.22, .9, u)); const lim = i ? W[i - 1][2] : Math.max(1500, W[0][2]), q1 = W[i];
      if (AC.ap.on && AC.ap.m === 'hold' && PL.st !== 'pilot' && !AC.way && AC.agl() > 240 - (i ? 220 : 0)) { AC.q = 1; if (!AC.route || AC.route[0] !== q1[0] || AC.route[1] !== q1[1]) AC.route = [q1[0], q1[1]]; AC.ap.alt = i ? P_.hi ? W[i][2] : lerp(q1[2], lim, clamp((d(q1) - 300) / Math.max(800, d(q1, W[i - 1][0], W[i - 1][1])))) : P_.hi ? W[0][2] : d(q1) < 6500 ? this.cruise(q1[2]) : this.cruise(P_.up || 1300); if (i < W.length - 1) AC.ap.alt = this.clear(AC.ap.alt, i ? 3500 : 9000); }
      if (!half && u > .45) { half = 1; GAME.tc = Math.min(GAME.tc, 4); say('nav', `Halfway. ${MI(left())} to go.`); } if (!low && i && !P_.hi && L[2] < 300) { low = 1; GAME.tc = 1; say('co', 'Going down. Everybody hold on to something.'); } if (P_.grp && !WING.on && u > .35 && !sk) this.group(W, i); go();
    });
  },
  // the others catch up over the sea and go in with you
  group(W, i) { const h = AC.h, x = AC.x - Math.sin(h) * 1500, z = AC.z + Math.cos(h) * 1500; WING.start({ x, y: AC.y + 60, z, h }); this.slots(); WING.alt = W[i][2]; WING.cr = 4; WING.v = 82; WING.wp = W.slice(i).concat([[30000, 10, 60]]).map(q => q.slice()); CREW.say('rear', 'There’s the group, coming up behind us. All eleven of them.'); GAME.eachs.push(() => { if (WING.on && GAME.fl.nx) { WING.v = WING.slotErr().f < -60 ? 82 : 72; if (WING.wp && WING.wp[0]) WING.alt = WING.wp[0][2] ?? 60; if (AC.ap.on && AC.ap.m === 'hold' && PL.st !== 'pilot' && !AC.way && WING.slotErr().d < 900) { AC.route = null; AC.ap.m = 'form'; } } }); },
  slots() { const Z = [0, 78, 118, 40, -190, 150, 196, -236, 60, -290, 236], K = [-60, 40, 70, 150, 90, 20, 90, 30, 190, 130, 180]; WING.ships.forEach((s, i) => { s.s = [Z[i], (i % 3) * 4 - 2, K[i] - 40]; s.o = s.s.slice(); s.tough = .15; }); WING.slot = [-40, -3, 60]; },
  lake() { const o = SC.add(new T.Mesh(DAM.lake(), DAM.water())); o.frustumCulled = false; },
  begin(f) { const C = LAND.th; if (f.go) { PL.go(() => { CLOCK.keep = 1; GAME.start(f); CLOCK.keep = 0; }, .7); return; } this.side(C, 1); SKY.set(f.sky); SEA.set(f.sea ?? .35); FLOW.into(f); },

  // ---- and the flight back ----
  back(f, R) {
    const C = LAND.th; this.side(C, 0); const ice = !!f.go, home = () => { const c = this.of(C.world.k); this.side(c, 0); return c; }, n = { kind: f.kind, st: f.st, t: f.t, date: f.date, m: null, b: [], sea: .3, sky: ice ? WHOLE.sky(f) : f.sky, land: home, world: 1, back: 1, src: f.src || f, run: g => this.in(g, f, R, ice) };
    if (ice) { CLOCK.keep = 1; GAME.start(n); CLOCK.keep = 0; } else FLOW.into(n, 1); return true;
  },
  in(g, f, R, ice) {
    FIELD.base(); const S = TRIP.open(g, ice ? { x: 0, y: 420, z: 1200, h: PI, v: 70, bombs: 0, fuel: .3, alt: 900 } : {}); S.floor = 20; S.ok = 1; S.keep = 3; AC.ap.fly = null; AC.ap.spd = CRUISE; if (WING.on) { if (WING.alive().length) { const H = LAND.th.home; WING.lead = false; WING.wp = [[H.x + 9000, H.z + 1500], [H.x - 30000, H.z]]; WING.alt = 1500; } else WING.clear(); } if (AC.ap.on) AC.ap.m = 'hold';
    const end = t => { GAME.fl = f; f.whole = 0; if (t) R.t = `${R.t || ''} ${t}`; GAME.finish(1, R); }; this.leg(g, S, 'The way home'); g.on('landed', () => { g.ok('land'); end(); }); g.on('landing', () => end('You came the last few miles by parachute.')); g.on('lost_', () => end('The aircraft did not survive the landing, but you did.'));
  },
  leg(g, S, t, txt) {
    const P = LAND.th.pads[0], C = LAND.th, own = P === C.own[0], X0 = AC.x, Z0 = AC.z, D0 = Math.max(1, Math.hypot(P.x - X0, P.z - Z0)), sky = own ? null : SKY.to(WHOLE.sky(GAME.fl)), f0 = GAME.fl; for (const q of AIR.fs) if (q.hostile) q.set('leave'); AIR.hot = false; HUD.card(t || 'Home', txt || 'The fight is over. Fly home and land.');
    g.goal('land', own ? 'Fly to the strip and land, or let the co-pilot do it. Press X to make time run faster' : 'Fly home and land, or let the co-pilot do it. Press X to make time run faster', { n: () => MI(Math.hypot(AC.x - P.x, AC.z - P.z)) }); GAME.poi = [{ x: P.x, z: P.z, t: own ? 'the strip' : 'the field', r: 400 }]; GAME.track = [[X0, Z0, 0, ''], [P.x, P.z, 0, own ? 'the strip' : 'field']]; NAV.reset(); AC.route = null; if (!AC.ap.on && PL.st !== 'pilot') AC.hold(); S.low = 0; let d = 0, c = 0, u = 0;
    g.at(5, () => { if (!d && !S.ld) PHASE.offer('home', 'The fight', 'the landing', () => { if (sky) sky(1); S.ld = 1; d = 1; PHASE.final(); }); });
    g.each(dt => {
      if (AC.doom || GAME.S !== S) return; if (!d) this.ridge(dt); const r = Math.hypot(AC.x - P.x, AC.z - P.z); if (!c && Math.hypot(AC.x - X0, AC.z - Z0) > 13000) { c = 1; for (const o of SC.L) OUT.remove(o); } if (AC.ground) return; if (sky) { u = Math.max(u, 1 - r / D0); sky(smooth(.1, .75, u)); } if (d) PHASE.clear('home');
      if (!d && r < (own ? 5200 : 8500)) { d = 1; S.ld = 1; GAME.tc = 1; CREW.say('nav', own ? 'There’s the strip. And the tents.' : 'That’s our coast. I can see the church.'); } if (PL.st === 'pilot' || !AC.ap.on || AC.way) return; if (AC.ap.m === 'form') AC.ap.m = 'hold'; if (d) { if (AC.ap.m === 'hold') AC.land(); return; }
      if (AC.ap.m === 'hold') { AC.q = 1; const a = bearing(P.x - AC.x, P.z - AC.z); if (!AC.route || Math.hypot(AC.route[0] - P.x, AC.route[1] - P.z) > 10) AC.route = [P.x, P.z]; AC.ap.alt = own ? 420 : this.clear(this.cruise(r < 13000 ? 1100 : 1500), Math.min(9000, r - 3000)); }
    });
  },
  // the evening comes on the way, not at the end of it
  hook() {
    const U = () => ({ v: [ENV.uSun, ENV.uSunC, ENV.uZen, ENV.uHor, ENV.uGlow, ENV.uDeep, CLOUD.u.uCl, POST.occ.uCl, ENV.uCw, ENV.uCS, ENV.uHc, ENV.uHz, POST.u.gr], n: [ENV.uStar, ENV.uAur, ENV.uCloud, ENV.uFog, POST.u.ct] }), snap = () => { const u = U(); return { v: u.v.map(q => q.value.toArray()), n: u.n.map(q => q.value), l: SKY.light, k: SKY.k, nm: SKY.name }; }, mixk = (a, b, t) => { const k = { ...(t > .5 ? b : a) }; for (const q of Object.keys(b)) { const A = a[q], B = b[q]; if (typeof A === 'number' && typeof B === 'number') k[q] = lerp(A, B, t); else if (Array.isArray(A) && Array.isArray(B) && A.length === B.length) k[q] = A.map((v, i) => lerp(v, B[i], t)); } return k; };
    SKY.to = (name, f) => { const a = snap(), o = GAME.fl; let b, last = -1; if (f) GAME.fl = f; SKY.set(name); b = snap(); GAME.fl = o; const put = t => { const u = U(); u.v.forEach((q, i) => q.value.fromArray(a.v[i].map((v, j) => lerp(v, b.v[i][j], t)))); ENV.uSun.value.normalize(); u.n.forEach((q, i) => { q.value = lerp(a.n[i], b.n[i], t); }); SKY.light = lerp(a.l, b.l, t); SKY.k = mixk(a.k, b.k, t); SKY.name = t > .6 ? b.nm : a.nm; }; put(0); return t => { if (VEIL.k || VEIL.to || Math.abs(t - last) < .0015 && t < 1 || last >= 1) return; last = t; put(t); }; };
    const use = LAND.use; LAND.use = function (k, scene) { if (k.world) return WORLD.use(k, scene); if (this.key !== k.id) WORLD.off(scene); return use.call(this, k, scene); };
    const one = STORY.one; STORY.one = function (i, kind) { const f = one.call(this, i, kind), k = WORLD.ST[this.L[i].id]; if (!k || NET.on) return f; f.world = 1; f.sky = f.sky || 'polar'; f.land = () => { const C = WORLD.of(k); if (!GAME.fl || !GAME.fl.nx) WORLD.side(C, 1); return C; }; return f; };
    const wr = WHOLE.wrap; WHOLE.wrap = function (f) { return f.world && !NET.on ? WORLD.wrap(f) : wr.call(this, f); };
    const hm = WHOLE.home; WHOLE.home = function (won, R) { const f = GAME.fl; if (f && f.world && !f.back && !f.nx && won && f.whole && !(AC.ground && AC.landed && !f.go) && !AC.dead) return WORLD.back(f, R); return hm.call(this, won, R); };
    const fin = TRIP.final; TRIP.final = function (t, s) { if (!WORLD.on) return fin.call(this, t, s); const S = GAME.S; S.ok = 1; if (WING.on) WING.lead = false; AC.ap.fly = null; if (AC.ap.on) AC.ap.m = 'hold'; if (WING.on && WING.alive().length) { const P = LAND.th.pads[0], H = LAND.th.home; WING.alt = 260; WING.wp = [[P.x, P.z + 300], [H.x + 9000, H.z + 1500], [H.x - 30000, H.z]]; } WORLD.leg(this.g, S, t, s); };
  }
};
for (const k in WORLD.P) WORLD.P[k].k = k;
