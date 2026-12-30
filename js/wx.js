// Wings Over Thea - weather that changes while you fly: rain low down, snow high up, thunder, haze, halos, rainbows and the odd aurora.
'use strict';
const FKIND = {
  fair: { cir: 1.15 }, broken: { cov: -.045, cloud: .10, cir: 1 }, high: { cir: 1.9, halo: 1, sun: .92 }, breaks: { cloud: -.34, sun: 1.45, cir: 1.3, cov: .01 },
  gloom: { gray: .75, sun: .40, cloud: .50, fog: 1.6, cov: -.03, cir: 0, dark: .86, n: 'It’s closing in. Grey everywhere.' },
  showers: { gray: .60, sun: .50, cloud: .45, fog: 1.9, wet: .7, gust: .35, cov: -.04, cir: 0, dark: .84, n: 'Weather ahead. We’re going to get wet.' },
  front: { gray: .90, sun: .28, cloud: .70, fog: 2.2, wet: 1, gust: 1, bolt: 1, cov: -.055, cir: 0, dark: .62, n: 'That’s a proper storm front. Hold on to something.' },
  after: { sun: 1.08, cloud: .14, wet: .24, bow: 1, cov: -.02, cir: .8, n: 'It’s breaking up. Look at that light.' },
  lights: { aur: .85, cloud: -.10, cir: .3, n: 'Anybody not on a gun, look north. The sky’s green.' }
};
const FRONTS = {
  D: { gray: 0, sun: 1, cloud: 0, fog: 1, wet: 0, gust: 0, bolt: 0, cov: 0, cir: 1, dark: 1, halo: 0, bow: 0, aur: 0 }, P: null, cur: '', base: null, mine: null, at: 0, t0: 0, slot: 0, wet: 0, snow: 0, K: 1, mv: V(), get uB() { return SKY.uB; },
  pool(n) { return n === 'night' ? ['fair', 'broken', 'lights', 'showers', 'gloom', 'front', 'lights'] : n === 'overcast' || n === 'storm' || n === 'fog' ? ['gloom', 'showers', 'front', 'breaks', 'broken', 'after'] : ['fair', 'broken', 'broken', 'high', 'showers', 'gloom', 'front', 'breaks', 'fair']; },
  next(first) { const f = GAME.fl || {}, id = f.m ? f.m.i : f.st || 0, r = NET.on ? seeded(id * 31 + this.slot * 7 + 5) : Math.random, L = this.pool(SKY.name).filter(k => k !== this.cur && !(first && k === 'front')), wet = this.cur === 'showers' || this.cur === 'front'; this.slot++; this.cur = f.kind === 'train' ? 'fair' : wet && r() < .65 ? 'after' : L[r() * L.length | 0]; this.at = GAME.t + (NET.on ? 200 : 130 + r() * 130); const n = FKIND[this.cur].n; if (n && !first && !AC.ground && !AIR.fs.some(q => q.hostile && q.d < 3000)) once('wx', 60, () => CREW.say(this.cur === 'lights' ? 'top' : 'nav', n)); },
  // a private copy of the day's sky, bent towards whatever is going on
  take() { const b = this.base = SKY.k, m = this.mine = { ...b }; for (const k of ['sunC', 'zen', 'hor', 'glow', 'gr', 'cl']) if (b[k]) m[k] = b[k].slice(); this.hc = [ENV.uHc.value.x, ENV.uHc.value.y]; SKY.k = m; },
  tick(dt) {
    const on = GAME.state === 'play' && !!LIFE.W[SKY.name] && !!SKY.k; if (!on) { this.wet = this.snow = 0; this.uB.value.set(0, 0); if (this.mesh) this.mesh.visible = false; IN.uWet.value = 0; if (GAME.state !== 'play') { this.P = null; this.mine = null; } return; }
    if (SKY.k !== this.mine) this.take(); if (!this.P || GAME.t < this.t0 - 5) { this.slot = 0; this.cur = ''; this.next(1); if (!this.P) { this.P = { ...this.D }; for (const k in this.D) this.P[k] = FKIND[this.cur][k] ?? this.D[k]; } } this.t0 = GAME.t; if (GAME.t > this.at) this.next(0);
    const P = this.P, G = FKIND[this.cur], S = GAME.S, T_ = AIR.tgt, near = T_ && S && !S.drop && S.ph >= 3 ? smooth(5000, 9500, Math.hypot(T_.x - AC.x, T_.z - AC.z)) : 1; this.K = damp(this.K, GAME.run ? 0 : near, .25, dt); for (const k in this.D) P[k] = damp(P[k], G[k] ?? this.D[k], .11, dt); // half a minute from one to the next, and the target is always in sight
    const K = this.K, b = this.base, m = this.mine, E = ENV, g = P.gray * lerp(.45, 1, K), L = (b.hor[0] + b.hor[1] * 1.6 + b.hor[2]) / 3.6 * P.dark, sn = lerp(1, P.sun, lerp(.5, 1, K)), mix3 = (o, a, t, k, s) => { for (let i = 0; i < 3; i++) o[i] = lerp(a[i] * s, t[i], k); }; mix3(m.hor, b.hor, [L * .93, L, L * 1.07], g * .85, 1); const Z = (b.zen[0] + b.zen[1] + b.zen[2]) / 3 * P.dark; mix3(m.zen, b.zen, [Z * .92, Z * 1.02, Z * 1.12], g * .75, 1); mix3(m.sunC, b.sunC, [0, 0, 0], 0, sn); mix3(m.glow, b.glow, [0, 0, 0], g * .7, Math.min(sn, 1.25));
    m.cloud = clamp(b.cloud + P.cloud, .02, .95); m.fog = b.fog * lerp(1, P.fog, K); m.aur = b.aur + P.aur; m.bolt = b.bolt || P.bolt > .55; if (m.gr) m.gr[3] = b.gr[3] * (1 - .28 * g);
    E.uSunC.value.set(...m.sunC); E.uZen.value.set(...m.zen); E.uHor.value.set(...m.hor); E.uGlow.value.set(...m.glow); E.uAur.value = m.aur; E.uCloud.value = m.cloud; E.uHc.value.x = Math.min(1, this.hc[0] * P.cir); E.uHc.value.y = Math.min(1, this.hc[1] * P.cir); if (POST.u && m.gr) POST.u.gr.value.w = m.gr[3];
    if (!VEIL.b) { E.uFog.value = m.fog + LX.fgv; const z = b.cl[2] + P.cov * K; CLOUD.u.uCl.value.z = z; E.uCS.value.z = z; }
    // under four thousand feet or so of cold it is rain; higher than that it is snow
    const hi = smooth(2600, 3500, AC.y), w = clamp(P.wet) * K; this.wet = w * (1 - hi); this.snow = w * hi; this.uB.value.set(P.halo * clamp(sn) * (1 - g), P.bow * w * 3.2 * clamp(sn - .3)); IN.uWet.value = Math.max(this.wet, this.snow * .35);
    if (P.gust > .05 && !AC.ground && !NET.cl && !AC.dead && !AC.doom) { const t = SEA.real, a = P.gust * K * (NAV.flies() ? .6 : 1); AC.r += (vnoise(t * .55, 3.1) - .5) * a * .16 * dt; AC.p += (vnoise(t * .43, 8.7) - .5) * a * .05 * dt; AC.y += (vnoise(t * .37, 5.3) - .5) * a * 6 * dt; } if (this.snow > .4 && !AC.ground && !NET.cl) AC.ice = clamp(AC.ice + dt * .0022);
    this.fall(dt, w, hi);
  },
  // streaks: a box of them carried round the lens, stretched along the way they really go past
  fall(dt, w, hi) {
    if (!this.mesh) this.make(); const M = this.mesh; M.visible = w > .02; if (!M.visible) return; const U = this.mat.uniforms, p = CAM.position, a = AC.vel(), v = V(3, lerp(-9, -2.2, hi), 2), s = lerp(.019, .0085, hi); this.mv.addScaledVector(v, dt); for (const k of ['x', 'y', 'z']) this.mv[k] %= 40; U.uMv.value.copy(this.mv); U.uO.value.copy(p); U.uS.value.subVectors(v, a).multiplyScalar(s); U.uK.value = w; U.uHi.value = hi;
  },
  make() {
    const N = 1500, g = new T.InstancedBufferGeometry(), r = seeded(9), A = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) A[i] = r(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aP', new T.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
    this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...ENV, uMv: uf(V()), uO: uf(V()), uS: uf(V()), uK: uf(0), uHi: uf(0) }, vertexShader: 'attribute vec4 aP;uniform vec3 uMv,uO,uS;uniform float uK,uHi;varying float vA;varying vec2 vU;void main(){vec3 B=vec3(40.,40.,40.);vec3 q=mod(aP.xyz*B+uMv-uO,B)-B*.5;vec3 w=q+uO;vec3 a=(viewMatrix*vec4(w,1.)).xyz,b=(viewMatrix*vec4(w+uS*(.7+.6*aP.w),1.)).xyz;vec3 s=normalize(cross(b-a,a)+vec3(1e-5));float d=length(q);float wd=mix(.0045,.017,uHi)*(1.+d*.05);vec3 p=mix(a,b,position.y)+s*position.x*wd;vU=vec2(position.x,position.y);vA=step(aP.w,uK*1.05)*smoothstep(19.,9.,d)*smoothstep(1.2,3.,d)*step(p.z,-.3);gl_Position=projectionMatrix*vec4(p,1.);}', fragmentShader: GN + GSKY + 'uniform float uHi;varying float vA;varying vec2 vU;void main(){float a=vA*(1.-vU.x*vU.x)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.6,vU.y)*mix(.30,.55,uHi);if(a<.01)discard;gl_FragColor=vec4(uHor*mix(1.05,1.35,uHi)+uZen*.7+uSunC*.22+uFlC*.01,a);}' });
    const m = this.mesh = new T.Mesh(g, this.mat); m.frustumCulled = false; m.renderOrder = 6; m.layers.set(1); OUT.add(m);
  }
};
