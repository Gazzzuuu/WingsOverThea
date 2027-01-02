// Twenty-Five - shared maths, noise, saves and the little mesh builder everything is made with.
'use strict';
const T = THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const PI = Math.PI, TAU = PI * 2, DEG = PI / 180, KN = 0.5144;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const step = (a, b, v) => a < b ? Math.min(a + v, b) : Math.max(a - v, b);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const wrap = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; };       // to -PI..PI
const wrap2 = a => { a %= TAU; return a < 0 ? a + TAU : a; };                    // to 0..TAU
const deg3 = a => String(Math.round(wrap2(a) / DEG) % 360).padStart(3, '0');
const bearing = (dx, dz) => wrap2(Math.atan2(dx, -dz));                          // 0 is north, clockwise
const $ = s => document.querySelector(s);
const MI = m => (m / 1609 < 10 ? (m / 1609).toFixed(1) : Math.round(m / 1609)) + ' mi', FT = m => (Math.round(m * 3.281 / 100) * 100).toLocaleString('en-US'); // the crew thinks in miles and feet
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// value noise, same shape as the shader's but its own numbers
const NOISE = (() => { const r = seeded(77), p = new Float32Array(65536); for (let i = 0; i < 65536; i++) p[i] = r(); return p; })();
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const h = (a, b) => NOISE[(a & 255) + ((b & 255) << 8)]; return lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy); }
function fbm(x, y, n = 4) { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * vnoise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s; }
function ridge(x, y, n = 5) { let s = 0, a = .5, w = 1; for (let i = 0; i < n; i++) { let v = 1 - Math.abs(vnoise(x, y) * 2 - 1); v *= v * w; w = clamp(v * 1.6); s += a * v; x = x * 2.07 + 31.4; y = y * 2.07 + 11.2; a *= .5; } return s; }

const SAVE = { d: { done: {}, best: {}, tour: null, opt: { sens: 1, vol: .8, inv: 0, hard: 1, fov: 74, gfx: 1, air: 0, cut: 1 } }, load() { try { const j = JSON.parse(localStorage.getItem('twentyfive1') || 'null'); if (j) { Object.assign(this.d.opt, j.opt); this.d.done = j.done || {}; this.d.best = j.best || {}; this.d.tour = j.tour || null; this.d.run = j.run || null; this.d.hall = j.hall || []; this.d.bank = j.bank; this.d.base_ = j.base_ || {}; this.d.name = j.name || ''; } } catch (e) { } }, put() { try { const O = typeof NET !== 'undefined' && NET.O; localStorage.setItem('twentyfive1', JSON.stringify(O ? { ...this.d, opt: { ...this.d.opt, ...O } } : this.d)); } catch (e) { } } };
SAVE.load();
const OPT = SAVE.d.opt; if (!(OPT.lv > 1)) { OPT.look = 4; OPT.lv = 2; } if (!(OPT.lv > 2)) { OPT.lv = 3; [OPT.px, OPT.cq, OPT.wb, OPT.gn] = { 0: [0, 0, 0, 12], 1: [42, 26, 0, 14], 4: [58, 46, 14, 18], 2: [82, 76, 100, 24], 3: [0, 0, 0, 30] }[OPT.look] || [58, 46, 14, 18]; }

// ---- mesh builder ----
// material numbers: gloss, metal, glow kind, surface kind
const M = {
  paint: [.35, 0, 0, 0], enamel: [.6, 0, 0, 0], steel: [.55, .8, 0, 0], brass: [.75, 1, 0, 0], dull: [.1, 0, 0, 0], wood: [.35, 0, 0, 1], cloth: [.02, 0, 0, 2], plate: [.45, .6, 0, 3], rubber: [.2, 0, 0, 0],
  lamp: [0, 0, 1, 0], red: [0, 0, 2, 0], glow: [0, 0, 3, 0], hull: [.3, 0, 0, 4], fur: [.05, 0, 0, 2], skin: [.2, 0, 0, 0], deck: [.15, 0, 0, 5], window: [.7, 0, 4, 0]
};
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = V(), _n3 = new T.Matrix3(), _c = new T.Color();
const COL = new Map(), hex = c => { if (Array.isArray(c)) return c; let r = COL.get(c); if (!r) { _c.set(c); COL.set(c, r = [_c.r, _c.g, _c.b]); } return r; };
class Mesher {
  constructor(jitter = .06, seg = 9) { this.p = []; this.n = []; this.c = []; this.m = []; this.j = jitter; this.seg = seg; this.base = null; this.r = seeded(5); }
  raw(pos, nor, col, mat, m4) {
    const c = hex(col), k = 1 + (this.r() - .5) * this.j * 2; let mx = m4 || _m.identity(); if (this.base) mx = new T.Matrix4().multiplyMatrices(this.base, mx); _n3.getNormalMatrix(mx);
    for (let i = 0; i < pos.length; i += 3) { _v.set(pos[i], pos[i + 1], pos[i + 2]).applyMatrix4(mx); this.p.push(_v.x, _v.y, _v.z); _v.set(nor[i], nor[i + 1], nor[i + 2]).applyMatrix3(_n3).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(c[0] * k, c[1] * k, c[2] * k); this.m.push(mat[0], mat[1], mat[2], mat[3]); }
    return this;
  }
  geo(g, col, mat = M.paint, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { if (g.index) g = g.toNonIndexed(); _m.compose(V(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), V(sx, sy, sz)); return this.raw(g.attributes.position.array, g.attributes.normal.array, col, mat, _m); }
  // no two boxes are ever exactly the same size, so two that share a face never fight over it
  box(w, h, d, x, y, z, col, mat, rx, ry, rz) { const B = .0008 + .0004 * Math.max(w, h, d), E = k => { this.q = ((this.q || 0) + .6180339 * k) % 1; return B * this.q; }; w += E(1); h += E(1); d += E(1.3); const s = this.seg, f = v => s > 5 ? 1 : clamp(Math.ceil(v / s), 1, 40); const g = new T.BoxGeometry(w, h, d, f(w), f(h), f(d)), mn = Math.min(w, h, d), mt = mat || M.paint; if (!Mesher.bv || mn < .019 || Math.max(w, h, d) > 2.6 || mt[2] || mt[3] > 1.5) return this.geo(g, col, mat, x, y, z, rx, ry, rz);
    const q = g.toNonIndexed(), P = q.attributes.position, N = q.attributes.normal, b = clamp(mn * .15, .0025, .011), H = [w / 2, h / 2, d / 2], H2 = H.map(v => v - b), G_ = ['getX', 'getY', 'getZ'], S_ = ['setX', 'setY', 'setZ']; for (let i = 0; i < P.count; i++) for (let k = 0; k < 3; k++) if (Math.abs(N[G_[k]](i)) < .5) P[S_[k]](i, clamp(P[G_[k]](i), -H2[k], H2[k])); this.geo(q, col, mat, x, y, z, rx, ry, rz);
    const p = [], n = [], put = (A, nn) => { const c = V().subVectors(A[1], A[0]).cross(V().subVectors(A[2], A[0])); if (c.dot(nn) < 0) A.reverse(); for (let i = 1; i < A.length - 1; i++) for (const v of [A[0], A[i], A[i + 1]]) { p.push(v.x, v.y, v.z); n.push(nn.x, nn.y, nn.z); } }, at = (k, v) => { const o = [0, 0, 0]; for (let i = 0; i < 3; i++) o[k[i]] = v[i]; return V(...o); };
    for (let k = 0; k < 3; k++) { const u = (k + 1) % 3, v = (k + 2) % 3, K = [k, u, v]; for (const e of [-1, 1]) for (const r of [-1, 1]) put([at(K, [-H2[k], e * H[u], r * H2[v]]), at(K, [H2[k], e * H[u], r * H2[v]]), at(K, [H2[k], e * H2[u], r * H[v]]), at(K, [-H2[k], e * H2[u], r * H[v]])], at(K, [0, e * .707, r * .707])); }
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) put([V(i * H[0], j * H2[1], k * H2[2]), V(i * H2[0], j * H[1], k * H2[2]), V(i * H2[0], j * H2[1], k * H[2])], V(i * .577, j * .577, k * .577));
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); const cl = hex(col), lm = (cl[0] + cl[1] + cl[2]) / 3, wr = mt[1] > .5 ? 1.35 : 1.2; return this.geo(e, cl.map(c => c * wr + (mt[3] ? .002 : .006 + lm * .05)), mat, x, y, z, rx, ry, rz); }
  cyl(r1, r2, h, x, y, z, col, mat, rx = 0, ry = 0, rz = 0, n = 12, open = false) { const s = this.seg; return this.geo(new T.CylinderGeometry(r1, r2, h, n, s > 5 ? 1 : clamp(Math.ceil(h / s), 1, 40), open), col, mat, x, y, z, rx, ry, rz); }
  ball(r, x, y, z, col, mat, sx = 1, sy = 1, sz = 1, n = 10) { return this.geo(new T.SphereGeometry(r, n, Math.ceil(n * .7)), col, mat, x, y, z, 0, 0, 0, sx, sy, sz); }
  ring(R, r, x, y, z, col, mat, rx = 0, ry = 0, rz = 0, n = 18, k = 6, arc = TAU) { return this.geo(new T.TorusGeometry(R, r, k, n, arc), col, mat, x, y, z, rx, ry, rz); }
  rod(a, b, r, col, mat, n = 6, r2 = r) { const d = V().subVectors(b, a), l = d.length(); if (l < 1e-4) return this; const g = new T.CylinderGeometry(r2, r, l, n, this.seg > 5 ? 1 : clamp(Math.ceil(l / this.seg), 1, 60), true).toNonIndexed(), m = new T.Matrix4().compose(V().addVectors(a, b).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)); return this.raw(g.attributes.position.array, g.attributes.normal.array, col, mat || M.paint, m); }
  pipe(pts, r, col, mat, n = 7) { for (let i = 1; i < pts.length; i++) { this.rod(pts[i - 1], pts[i], r, col, mat, n); if (i < pts.length - 1) this.ball(r * 1.08, pts[i].x, pts[i].y, pts[i].z, col, mat, 1, 1, 1, 7); } return this; }
  wheel(R, x, y, z, col, mat = M.enamel, rx = 0, ry = 0, rz = 0, sp = 4) { const old = this.base, b = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1)); this.base = old ? new T.Matrix4().multiplyMatrices(old, b) : b; this.ring(R, R * .1 + .003, 0, 0, 0, col, mat, 0, 0, 0, 16, 5); for (let i = 0; i < sp / 2; i++) this.box(R * 1.9, R * .12, R * .08, 0, 0, 0, col, mat, 0, 0, i * TAU / sp); this.cyl(R * .2, R * .2, R * .3, 0, 0, 0, '#8d8a80', M.steel, PI / 2, 0, 0, 8); this.base = old; return this; }
  // loft: rows of [x,y,z] points; flat = one normal per facet
  loft(rows, col, mat = M.paint, flip = false, flat = true) { const pos = [], f = (a, b, c) => flip ? pos.push(...a, ...c, ...b) : pos.push(...a, ...b, ...c); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[i].length - 1; j++) { const a = rows[i][j], b = rows[i + 1][j], c = rows[i + 1][j + 1], d = rows[i][j + 1]; f(a, b, c); f(a, c, d); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return this.raw(g.attributes.position.array, g.attributes.normal.array, col, mat, _m.identity()); }
  poly(pts, col, mat) { const pos = []; for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0], ...pts[i], ...pts[i + 1]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return this.raw(g.attributes.position.array, g.attributes.normal.array, col, mat || M.paint, _m.identity()); }
  done() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('aMat', new T.Float32BufferAttribute(this.m, 4)); return g; }
}

// the whole flight, wheels up to wheels down, or straight to the part with the shooting
OPT.cut = 1; OPT.auto = 0;
const WH = () => !NET.on;
// only a co-op host may still begin in the air
const AIR0 = () => NET.on ? OPT.air : 0;
