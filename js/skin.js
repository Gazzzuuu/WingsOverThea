// Twenty-Five - where there is bare skin to make a hole in, and where there is something bolted to it.
'use strict';
const SKIN = {
  NZ: 480, NA: 128, Z0: -8.2, S: .045, g: null,
  build(scene) {
    const G = this.g = new Uint8Array(this.NZ * this.NA), a = V(), b = V(), c = V(), p = V(), mk = q => { const u = UZ(q.z), ex = Math.max(0, Math.abs(q.x) - WID(q.z)) * Math.sign(q.x), y = q.y - hc(u), d = hr(u) - Math.hypot(ex, y); if (d < .055 || d > .42 || y < -.6 * hr(u)) return; const i = Math.floor((u - this.Z0) / this.S), j = Math.floor((Math.atan2(ex, y) / TAU + .5) * this.NA) % this.NA; if (i >= 0 && i < this.NZ) G[i * this.NA + j] = 1; };
    scene.updateMatrixWorld(true); const inv = scene.matrixWorld.clone().invert(); scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.material !== INMAT) return; const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), at = (v, k) => v.fromBufferAttribute(P, I ? I.getX(k) : k).applyMatrix4(m); for (let k = 0; k + 2 < n; k += 3) { at(a, k); at(b, k + 1); at(c, k + 2); const L = Math.max(a.distanceTo(b), b.distanceTo(c), a.distanceTo(c)); if (L > 6) continue; const q = Math.min(40, Math.ceil(L / .045)); for (let u = 0; u <= q; u++) for (let v = 0; v <= q - u; v++) { p.set(0, 0, 0).addScaledVector(a, u / q).addScaledVector(b, v / q).addScaledVector(c, 1 - (u + v) / q); mk(p); } } });
  },
  // z before the nose was stretched, angle from straight up, and how big the hole is
  ok(z, a, s) { if (!this.g) return true; const r = .10 * s + .03, R = hr(z), da = Math.ceil(r / R / TAU * this.NA), dz = Math.ceil(r / this.S), i0 = Math.floor((z - this.Z0) / this.S), j0 = Math.floor((a / TAU + .5) * this.NA); for (let i = -dz; i <= dz; i++) for (let j = -da; j <= da; j++) { const q = i0 + i; if (q >= 0 && q < this.NZ && this.g[q * this.NA + (j0 + j + this.NA) % this.NA]) return false; } return true; },
  // find a place for one, or nothing at all
  hole(z0, z1, a0, a1, sd, s0, s1) { for (let t = 0; t < 60; t++) { const z = rnd(z0, z1), a = (sd || pick([-1, 1])) * rnd(a0, a1), R = hr(z) - .02, s = rnd(s0, s1) * (t > 30 ? .7 : 1), x = Math.sin(a) * R, y = Math.cos(a) * R + hc(z); if (inWin(x, y, z) || inHatch(x, y, z) || !this.ok(z, a, s)) continue; const h = { x: WX(x, z), y, z: WZ(z), s }; if (AC.holes.some(o => Math.hypot(o.x - h.x, o.y - h.y, o.z - h.z) < .16 * (o.s + s))) continue; return h; } return null; }
};
