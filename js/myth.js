// Wings Over Thea - what the sky does when nobody is looking: a moon that is too big, shafts of light from one horizon to the other, lightning with no thunder,
// falling stars, and sometimes, on the way home, all the others.
'use strict';
const MYTH = {
  t: 0, k: 0, nx: 0, mt: 0, mn: 6, ma: null, rv: null, ck: 0, did: 0, M: V(0, .2, 1),
  reset() { this.ck = rnd(25, 60); this.did = 0; this.rv = null; if (this.g) this.g.visible = false; },
  // where the moon hangs tonight. Always low, never the same place twice
  sky() {
    const f = GAME.fl, k = SKY.k, q = f && f.st !== undefined ? f.st * 7 + 3 : f && f.m ? f.m.i * 3 + 1 : 4, R = seeded(q * 19 + SKY.name.length * 5), S = ENV.uSun.value; for (let i = 0; i < 3; i++) R();
    const a = Math.atan2(S.x, -S.z) + (R() < .5 ? -1 : 1) * lerp(1.15, 2.7, R()), e = lerp(.13, .30, R()); this.M.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); this.R = lerp(.050, .078, R()); this.put(1);
  },
  put(n) {
    const k = SKY.k; if (!k || !SKY.uMo) return; const wx = FRONTS.P && SKY.k === FRONTS.mine ? FRONTS.P : null, g = wx ? clamp(wx.gray) : 0, c = clamp(1 - g * .95), my = k.my || [0, 0, 0, 0], m = k.mm || [0, 0, 0, 0], own = (k.mo || 0) > .5, S = ENV.uSun.value;
    ENV.uMy.value.set(my[0], my[1], my[2], my[3] * (1 - g * .8)); const M = own ? S : this.M; SKY.uMo.value.set(M.x, M.y, M.z, m[0] * (own ? .95 : 1) * c * clamp(1.25 - k.cloud * .8)); SKY.uMq.value.set(m[1] * clamp(1 - g * .6), m[2] * c, m[3] * c, 0); SKY.uMh.value.set(0, 0, own ? .062 : this.R, own ? 1 : 0);
  },
  tick(dt) {
    this.t += dt; this.put(); const L = SKY.uLi.value, k = SKY.k, wx = FRONTS.P && k === FRONTS.mine ? FRONTS.P : null, F = k ? Math.max(k.fl || 0, wx ? wx.gray * .5 : 0) : 0;
    // heat lightning: a long way off, and nobody ever hears it
    L.z = Math.max(0, this.k); if (F > .05) { if ((this.nx -= dt) < 0) { if (this.fn > 0) { this.fn--; this.k = rnd(.35, 1) * F * (k.exp > 1.5 ? .30 : .8); this.nx = rnd(.05, .22); } else { this.nx = rnd(5, 17) / (.4 + F); this.fn = 2 + (rnd(4) | 0); const a = rnd(TAU); L.x = Math.sin(a); L.y = -Math.cos(a); L.w = rnd(50); } } } this.k *= Math.exp(-dt * 7);
    // falling stars
    const A = SKY.uMa.value, B = SKY.uMb.value, st = ENV.uStar.value; if (this.ma) { const q = this.ma; q.t += dt; const u = q.t / q.T; if (u >= 1) { this.ma = null; A.w = 0; } else { const e = V().copy(q.p).addScaledVector(q.d, q.L * Math.max(0, u - .35)).normalize(), h = V().copy(q.p).addScaledVector(q.d, q.L * Math.min(1, u * 1.2)).normalize(); A.set(e.x, e.y, e.z, q.k * st * Math.sin(Math.min(1, u) * PI)); B.copy(h); } } else if (st > .3 && (this.mn -= dt) < 0) { this.mn = rnd(5, 22); const a = rnd(TAU), e = rnd(.35, .95), p = V(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)), d = V(rnd(-1, 1), rnd(-.9, -.2), rnd(-1, 1)); d.addScaledVector(p, -d.dot(p)).normalize(); this.ma = { p, d, t: 0, T: rnd(.5, 1.3), L: rnd(.25, .6), k: rnd(.5, 1.2) }; }
    this.river(dt);
  },
  // ---- the others ----
  // Every crew that did not come back, in one long line, very high up and not making a sound. They go where the light is. You can steer at them for an hour and they will be no closer
  N: 460, build() {
    if (this.g) return; const g = this.g = new T.Group(); g.visible = false; OUT.add(g); const m = new Mesher(.02, 99), C = '#ffffff'; m.cyl(1.25, .8, 20, 0, 0, 2, C, M.enamel, PI / 2, 0, 0, 6); m.ball(1.25, 0, 0, -8, C, M.enamel, 1, 1, 1.4, 6); m.box(31.6, .5, 4.0, 0, -.2, -1, C, M.enamel); m.box(13, .3, 2.6, 0, .4, 11.2, C, M.enamel); m.box(.4, 5.2, 4.2, 0, 2.6, 11.0, C, M.enamel); for (const x of [-9.7, -4.6, 4.6, 9.7]) m.cyl(.75, .6, 3.6, x, -.2, -3.4, C, M.enamel, PI / 2, 0, 0, 5);
    const src = m.done(), G = new T.InstancedBufferGeometry(); G.setAttribute('position', src.getAttribute('position')); G.setAttribute('normal', src.getAttribute('normal')); if (src.index) G.setIndex(src.index); const R = seeded(77), a = new Float32Array(this.N * 4); for (let i = 0; i < this.N; i++) { const w = R() + R() + R() - 1.5; a[i * 4] = R(); a[i * 4 + 1] = w; a[i * 4 + 2] = R() + R() - 1; a[i * 4 + 3] = R(); } G.setAttribute('aP', new T.InstancedBufferAttribute(a, 4)); G.instanceCount = this.N;
    const U = this.u = { ...ENV, ...POST.occ, uK: uf(0), uO: uf(V()), uD: uf(V(0, 0, 1)), uS: uf(0), uCol: uf(V(1, 1, 1)) }, path = 'uniform float uT,uS;uniform vec3 uO,uD;vec3 path(float s){vec3 r=vec3(-uD.z,0.,uD.x);return uO+uD*(s*15000.)+r*(5200.-s*s*3600.)+vec3(0.,1900.+2300.*(s*.5+.5)*(s*.5+.5)+1100.*(1.-s*s),0.);}';
    const o = this.pl = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: U, vertexShader: 'attribute vec4 aP;varying vec3 vW,vN;varying float vA;' + path + 'void main(){float s=fract(aP.x+uS)*2.-1.;vec3 c=path(s),f=normalize(path(s+.01)-c),r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f);float z=7.;vec3 w=c+r*(aP.y*1000.)+u*(aP.z*230.+sin(uT*.35+aP.w*40.)*14.)+(r*position.x+u*position.y-f*position.z)*z;vW=w;vN=normalize(r*normal.x+u*normal.y-f*normal.z);vA=smoothstep(-1.,-.72,s)*smoothstep(1.,.62,s)*(.45+.55*aP.w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: GN + GSKY + GOCC + 'uniform vec3 uCol;uniform float uK;varying vec3 vW,vN;varying float vA;void main(){vec3 v=normalize(cameraPosition-vW);float l=.55+.45*max(dot(normalize(vN),uSun),0.)+.5*pow(1.-abs(dot(normalize(vN),v)),2.);float a=vA*uK*occ(vW);if(a<.004)discard;gl_FragColor=vec4(uCol*l,a*.50);}' })); o.frustumCulled = false; o.renderOrder = 4; o.layers.set(1); g.add(o);
    // the thin bright mist they fly in
    const n = 64, p = [], ix = []; for (let i = 0; i <= n; i++) p.push(i / n * 2 - 1, -1, 0, i / n * 2 - 1, 1, 0); for (let i = 0; i < n; i++) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } const H = new T.BufferGeometry(); H.setAttribute('position', new T.Float32BufferAttribute(p, 3)); H.setIndex(ix);
    const b = new T.Mesh(H, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: U, vertexShader: 'varying vec2 vU;varying vec3 vW;' + path + 'void main(){float s=position.x;vec3 c=path(s),f=normalize(path(s+.01)-c),e=normalize(cross(f,normalize(cameraPosition-c)));vec3 w=c+e*position.y*1500.;vU=vec2(s,position.y);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: GN + GSKY + GOCC + 'uniform vec3 uCol;uniform float uK,uS;varying vec2 vU;varying vec3 vW;void main(){float y=vU.y,n=fb(vec2(vU.x*9.-uS*18.,y*1.6))*.7+fb(vec2(vU.x*26.-uS*52.,y*4.))*.4;float a=exp(-y*y*5.)*smoothstep(1.,.7,abs(y))*smoothstep(.25,.85,n)*smoothstep(-1.,-.55,vU.x)*smoothstep(1.,.7,vU.x)*uK*occ(vW);if(a<.003)discard;gl_FragColor=vec4(uCol,a*.34);}' })); b.frustumCulled = false; b.renderOrder = 3; b.layers.set(1); g.add(b);
  },
  SAID: [[['top', 'Skipper. High up, off to the side. Do you see them?'], ['nav', 'There’s nobody up there. Nobody can fly that high.'], ['port', 'There’s hundreds of them. They’re all ours.'], ['radio', 'I’ve tried every channel. They don’t answer.']],
    [['star', 'There they are again. The quiet ones.'], ['co', 'I can read the letters on one of them. She went down in March.'], ['rear', 'They’re not getting any closer, are they?'], ['co', 'No. Leave them be. We’re going the other way.']],
    [['ball', 'Is that cloud, above us? It’s moving.'], ['top', 'That’s not cloud. Those are aeroplanes.'], ['nav', 'I’m not putting it in the log.'], ['bomb', 'Good. Neither am I.']]],
  LOST: [['top', 'Skipper. High up. There’s a long line of them, and one climbing to join.'], ['port', 'That’s them. That’s the ones from today.'], ['radio', 'Nobody’s calling. It’s just quiet up there.'], ['co', 'Let them go. Take us home.']],
  begin(force) { this.build(); const S = ENV.uSun.value, a = Math.atan2(S.x, -S.z), q = (GAME.fl && GAME.fl.st || 0) % 3; this.did = 1; this.rv = { t: 0, T: 75, i: 0, L: WING.lost > 2 ? this.LOST : this.SAID[q], h: a }; this.u.uD.value.set(Math.sin(a), 0, -Math.cos(a)); this.g.visible = true; },
  river(dt) {
    const play = GAME.state === 'play', r = this.rv; if (!play) { if (this.g && GAME.state !== 'pause') this.g.visible = false; return; }
    const foe = AIR.fs.some(f => f.hostile && !f.gone && f.d < 6000);
    if (!r) { if (this.did || NET.on || (this.ck -= dt) > 0) return; this.ck = 12; const S = GAME.S, k = SKY.k; if (!S || !LIFE.W[SKY.name] || /storm|fog|overcast/.test(SKY.name) || FRONTS.P && FRONTS.P.gray > .35 || LAPSE.on || GAME.tc > 1.5 || foe || AC.ground || AC.dead || AC.doom || AC.y < 1500 || AC.cloud > .2 || PL.mode !== 'walk' || !S.drop || AC.fire || AC.eng.filter(e => e.on).length < 3) return; if (rnd() < .22) this.begin(); return; }
    r.t += dt; if (foe && r.t < r.T - 6) r.T = r.t + 6; if (AC.dead || AC.doom) r.T = Math.min(r.T, r.t + 2); if (r.t > r.T) { this.rv = null; this.g.visible = false; return; }
    const K = smooth(0, 14, r.t) * smooth(r.T, r.T - 12, r.t); this.u.uK.value = K; this.u.uS.value = r.t * .0016; this.u.uO.value.copy(CAM.position); { const e = ENV, c = this.u.uCol.value, x = 1 / (SKY.k.exp || 1); c.copy(e.uSunC.value).multiplyScalar(.55).addScaledVector(e.uHor.value, .85).addScalar(.22 * x); }
    const at = 9 + r.i * 8; if (r.i < r.L.length && r.t > at && !foe) { const [h, t] = r.L[r.i++]; CREW.say(h, t); }
  }
};
