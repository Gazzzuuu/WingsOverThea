// Twenty-Five - spent brass: it flies, rings, heaps up under the guns, slides when she banks, and scatters when you kick it.
'use strict';
const BRASS = {
  N: 460, i: 0, G: new Map(), PILES: [[-.62, 4.75, 46], [.62, 4.75, 46], [-.45, 5.35, 22], [.5, 5.45, 22], [-.36, 11.75, 34], [.36, 11.85, 34], [.42, -8.3, 24], [-.38, -4.05, 22], [.36, -3.95, 16]],
  build(scene) {
    const m = new T.CylinderGeometry(.0088, .0108, .099, 9, 1); m.rotateZ(PI / 2); this.o = Array.from({ length: this.N }, () => ({ on: 0, aw: 0 }));
    this.m = new T.InstancedMesh(m, new T.ShaderMaterial({ uniforms: IU, vertexShader: 'varying vec3 vN,vW;void main(){mat4 k=modelMatrix*instanceMatrix;vN=normalize(mat3(k)*normal);vec4 w=k*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GN + 'uniform float uT;' + SMOF + `uniform float uLamp[${NC}],uRedL[${NC}];uniform vec3 uSk,uSL,uSC;varying vec3 vN,vW;void main(){int c=${COMP.map((q, i) => i < NC - 1 ? `vW.z<${q.z1.toFixed(2)}?${i}:` : i).join('')};float l=0.,r=0.;for(int i=0;i<${NC};i++)if(i==c){l=uLamp[i];r=uRedL[i];}vec3 n=normalize(vN),v=normalize(cameraPosition-vW),L=normalize(vec3(-vW.x,1.6,.4));vec3 a=vec3(1.,.875,.70)*l,k=mix(vec3(.30,.205,.085),vec3(.17,.125,.07),fract(sin(dot(floor(vW.xz*14.),vec2(12.9,78.2)))*43758.5));float d=max(dot(n,L),0.),s=pow(max(dot(n,normalize(L+v)),0.),26.);vec3 o=k*(a*(.16+.55*d)+uSk*(.10+.20*max(n.y,0.))+vec3(1.,.08,.04)*r*.4)+vec3(1.,.80,.50)*(a*.9+uSk*.30)*s;float fg=smo(vW,cameraPosition,uT);o=mix(o,(vec3(1.,.80,.54)*(.05+l*.16)+uSk*.30)*mix(.34,1.05,uSg),fg);gl_FragColor=vec4(o,1.);}` }), this.N);
    this.m.frustumCulled = false; this.m.count = this.N; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(this.m); this.reset();
  },
  half(z_) { const z = UZ(z_); const y = flo(z) - hc(z); return Math.abs(WX(Math.sqrt(Math.max(.03, hr(z) ** 2 - y * y)), z)) - .09; }, key(x, z) { return (Math.round(x / .085) + 60) * 1000 + Math.round(z / .085) + 300; },
  reset() { this.G.clear(); this.i = 0; for (const o of this.o) { o.on = 0; o.aw = 0; } for (const [x, z, n] of this.PILES) for (let i = 0; i < n; i++) { const a = rnd(TAU), r = Math.pow(rnd(), .8) * .24, h = this.half(z + Math.sin(a) * r), o = this.o[this.i = (this.i + 1) % this.N]; Object.assign(o, { on: 1, x: clamp(x + Math.cos(a) * r, -h, h), z: z + Math.sin(a) * r, vx: 0, vy: 0, vz: 0, ry: rnd(TAU), rz: rnd(-.25, .25), sp: 0 }); this.rest(o); } this.all = 1; },
  // lie down on whatever is already there
  rest(o) { const k = this.key(o.x, o.z), n = this.G.get(k) || 0; this.G.set(k, n + 1); o.k = k; o.aw = 0; o.y = flo(o.z) + (Math.abs(o.x) < .3 && o.z > -.9 && o.z < 11 ? .036 : .016) + Math.min(n, 7) * .021; o.rz = n ? rnd(-.35, .35) : 0; o.d = 1; }, lift(o) { if (o.aw) return; const n = this.G.get(o.k) || 0; if (n > 1) this.G.set(o.k, n - 1); else this.G.delete(o.k); o.aw = 1; },
  eject(x, y, z, vx, vy, vz) { if (!this.o) return; const o = this.o[this.i = (this.i + 1) % this.N]; if (o.on) this.lift(o); Object.assign(o, { on: 1, aw: 1, x, y, z, vx, vy, vz, ry: rnd(TAU), rz: rnd(-1, 1), sp: rnd(-16, 16), b: 0 }); },
  ting(v, z) { if (this.tn > SEA.real || !AU.on) return; this.tn = SEA.real + .035; const k = v * clamp(1.1 - Math.abs(z - PL.z) / 7); if (k > .02) { AU.tone('triangle', rnd(2300, 4300), rnd(2100, 3900), .07, .05 * k); } },
  tick(dt) {
    if (PL.top || PL.out) return; const walk = !PL.st && PL.mode === 'walk' && !PL.rope && PL.dt_ > 0, vx = walk ? (PL.x - (this.px ?? PL.x)) / Math.max(dt, .004) : 0, vz = walk ? (PL.z - (this.pz ?? PL.z)) / Math.max(dt, .004) : 0, sp = Math.min(7, Math.hypot(vx, vz)); this.px = PL.x; this.pz = PL.z; const tilt = AC.ground ? 0 : clamp(Math.sin(AC.r), -.8, .8), sl = Math.abs(tilt) > .24; let kicked = 0, ch = this.all; this.all = 0;
    for (let i = 0; i < this.N; i++) {
      const o = this.o[i]; if (!o.on) { if (ch) { _m.makeScale(0, 0, 0); this.m.setMatrixAt(i, _m); } continue; }
      if (sp > .4 && o.y < flo(o.z) + .35) { const dx = o.x - PL.x, dz = o.z - PL.z, d = Math.hypot(dx, dz); if (d < .30) { this.lift(o); const k = (.30 - d) / .30, a = Math.atan2(dz, dx) + rnd(-.5, .5), f = sp * rnd(.35, .85) * (.5 + k); o.vx = vx * rnd(.3, .75) + Math.cos(a) * f * .7; o.vz = vz * rnd(.3, .75) + Math.sin(a) * f * .7; o.vy = rnd(.5, 1.6) * (.4 + sp * .16); o.sp = rnd(-22, 22); o.b = 0; kicked++; } }
      if (sl && !o.aw && rnd() < dt * 2) { this.lift(o); o.vx = tilt * 1.2; o.vy = .1; o.vz = rnd(-.2, .2); o.sp = rnd(-4, 4); o.b = 2; }
      if (o.aw) {
        ch = 1; o.vy -= 9 * dt; o.vx += tilt * 5 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.ry += o.sp * dt; o.rz += o.sp * .6 * dt; const h = this.half(o.z), f = flo(o.z) + .016; if (Math.abs(o.x) > h) { o.x = Math.sign(o.x) * h; o.vx *= -.35; } const c = COMP[compAt(o.oz ?? o.z)]; if (Math.abs(o.x) > .30) { if (o.z < c.z0 + .07) { o.z = c.z0 + .07; o.vz *= -.4; } if (o.z > c.z1 - .07) { o.z = c.z1 - .07; o.vz *= -.4; } } o.z = clamp(o.z, -9.2, 12.7); if (o.z < -6.42 && (o.oz ?? o.z) >= -6.42) { o.z = -6.42; o.vz = 0; } if (o.z > -6.58 && (o.oz ?? o.z) <= -6.58) { o.z = -6.58; o.vz = 0; } o.oz = o.z;
        if (o.z > -3.45 && o.z < -.95 && Math.abs(o.x) > .16) { if (o.y < -2.2) { o.on = 0; o.aw = 0; _m.makeScale(0, 0, 0); this.m.setMatrixAt(i, _m); continue; } }
        else if (o.y < f) { o.y = f; const v = -o.vy; o.b++; if (v > .5) this.ting(Math.min(1, v * .4), o.z); o.vy = v * .34; o.vx *= .62; o.vz *= .62; o.sp *= .55; o.rz *= .4; if (o.b > 2 && Math.hypot(o.vx, o.vz) < .28 && v < .7) this.rest(o); }
      }
      if (o.aw || o.d || ch === 1 && this.first !== 0) { o.d = 0; _e.set(0, o.ry, o.rz, 'YXZ'); this.m.setMatrixAt(i, _m.compose(_v.set(o.x, o.y, o.z), _q.setFromEuler(_e), this.one = this.one || V(1, 1, 1))); }
    }
    if (ch) this.m.instanceMatrix.needsUpdate = true; if (kicked) { this.ting(1, PL.z); if (kicked > 5 && !(this.tk > SEA.real)) { this.tk = SEA.real + .16; AU.noise('highpass', 5200, 3000, .12, .10); } }
  }
};
