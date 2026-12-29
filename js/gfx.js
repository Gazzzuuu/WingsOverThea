// Twenty-Five - sky, clouds you can hide in, sea, land, particles and the lens at the end of it all.
'use strict';
const uf = v => ({ value: v });
const ENV = { uT: uf(0), uSun: uf(V(0, .2, -1).normalize()), uSunC: uf(V()), uZen: uf(V()), uHor: uf(V()), uGlow: uf(V()), uStar: uf(0), uAur: uf(0), uCloud: uf(.4), uFog: uf(1e-4), uHz: uf(new T.Vector2(1e-4, 900)), uPsx: uf(new T.Vector2(0, 0)), uUnder: uf(0), uDeep: uf(V(.004, .03, .035)), uFl: uf(V(0, -999, 0)), uFlC: uf(V()), uBeamP: uf(V(0, -999, 0)), uBeamD: uf(V(0, 0, 1)), uBeamI: uf(0), uBeamW: uf(V(.9945, .9985, 0)) };
const GN = `
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const GSKY = `
uniform vec2 uHz;uniform float uT,uStar,uAur,uCloud,uFog,uUnder,uBeamI;uniform vec3 uSun,uSunC,uZen,uHor,uGlow,uDeep,uFl,uFlC,uBeamP,uBeamD,uBeamW;
vec3 skyB(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-h*4.2));float s=max(dot(d,uSun),0.);c+=uGlow*(pow(s,5.)*.55*exp(-h*4.)+pow(s,70.)*.5);c+=uAur*vec3(.003,.020,.013)*exp(-pow((h-.28)*3.2,2.));return c;}
vec3 lit(vec3 n,vec3 p){vec3 a=mix(uHor*.35+uDeep*.5,uZen*1.25+uHor*.55,n.y*.5+.5)+uAur*vec3(.004,.022,.014)*max(n.y,0.);a+=uSunC*max(dot(n,uSun),0.);
 vec3 l=uFl-p;float q=dot(l,l);a+=uFlC*(max(dot(n,normalize(l)),0.)*.8+.2)/(1.+q*.0016);
 vec3 b=p-uBeamP;float bl=length(b);b/=bl;float bc=dot(b,uBeamD);a+=uBeamI*vec3(1.,.95,.8)*(smoothstep(uBeamW.x,uBeamW.y,bc)+uBeamW.z*(.05*smoothstep(uBeamW.x-.16,uBeamW.x,bc)+.8*smoothstep(uBeamW.y,1.,bc)))*(max(dot(n,-b),0.)*.9+.1)*mix(smoothstep(3200.,200.,bl),1./(1.+bl*bl*.010),uBeamW.z);return a;}
vec3 fogged(vec3 c,vec3 p){vec3 d=p-cameraPosition;float l=length(d);d/=l;if(uUnder>.5){float f=1.-exp(-l*.016);return mix(c*vec3(.35,.8,.85),uDeep*(1.+2.5*max(d.y+.2,0.)),f);}float k=abs(p.y-cameraPosition.y)/uHz.y,od=uHz.x*l*exp(-max(min(p.y,cameraPosition.y),0.)/uHz.y)*(k<.001?1.:(1.-exp(-k))/k);float f=1.-exp(-pow(l*uFog,1.25)-od);f=mix(f,1.,smoothstep(30000.,60000.,l));return mix(c,skyB(normalize(vec3(d.x,abs(d.y)*.5+.012,d.z))),f);}`;
const NW = 6;
const GWAVE = `uniform vec4 uW[${NW}];uniform float uPh[${NW}];
vec3 wave(vec2 p,float r){vec3 o=vec3(0);for(int i=0;i<${NW};i++){float L=6.2832/length(uW[i].xy);float f=uW[i].z*(1.-smoothstep(L*2.,L*9.,r*.047));float t=dot(uW[i].xy,p)+uPh[i];o.y+=f*sin(t);o.xz+=normalize(uW[i].xy)*uW[i].w*f*cos(t);}return o;}`;

const SEA = {
  t: 0, real: 0, state: 1, W: [], uW: uf([]), uPh: uf(new Float32Array(NW)), cx: 0, cz: 0,
  set(state, dir = 1.1) { this.state = state; const Ls = [118, 71, 43, 25, 14, 8], A = [.78, .5, .34, .18, .1, .06], off = [0, .5, -.6, .9, -1.1, .3]; this.W = Ls.map((L, i) => { const k = TAU / L, a = dir + off[i]; return { kx: k * Math.cos(a), kz: k * Math.sin(a), k, a: A[i] * state, w: Math.sqrt(9.81 * k), q: .75, f: i * 1.7 }; }); this.uW.value = this.W.map(w => new T.Vector4(w.kx, w.kz, w.a, w.q)); },
  h(x, z) { let dx = 0, dz = 0, y = 0; for (let n = 0; n < 2; n++) { let ox = 0, oz = 0; y = 0; for (const w of this.W) { const t = w.kx * (x - dx) + w.kz * (z - dz) - w.w * this.t + w.f, c = Math.cos(t) * w.a * w.q / w.k; y += w.a * Math.sin(t); ox += w.kx * c; oz += w.kz * c; } dx = ox; dz = oz; } return y; },
  phase(cx, cz) { this.cx = cx; this.cz = cz; this.W.forEach((w, i) => this.uPh.value[i] = wrap(w.kx * cx + w.kz * cz - w.w * this.t + w.f)); },
  build(scene) {
    const nr = 250, na = 200, pos = [], idx = []; const g = Math.log(70000 / 1.2) / (nr - 1);
    for (let i = 0; i < nr; i++) for (let j = 0; j <= na; j++) pos.push(j / na - .5, 1.2 * Math.exp(g * i), 0);
    for (let i = 0; i < nr - 1; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setIndex(idx);
    this.uYaw = uf(0); this.uSpan = uf(TAU); this.uFoam = uf(.4);
    this.mat = new T.ShaderMaterial({
      side: T.DoubleSide, uniforms: { ...ENV, uW: this.uW, uPh: this.uPh, uYaw: this.uYaw, uSpan: this.uSpan, uFoam: this.uFoam },
      vertexShader: GWAVE + `uniform float uYaw,uSpan;varying vec2 vP;varying vec3 vWp;varying float vH;void main(){float a=uYaw+position.x*uSpan;vec2 p=vec2(sin(a),-cos(a))*position.y;vec3 w=wave(p,position.y);vP=p;vH=w.y;vec3 q=vec3(p.x+w.x,w.y,p.y+w.z);vWp=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
      fragmentShader: GN + GSKY + `uniform vec4 uW[${NW}];uniform float uPh[${NW}],uFoam;varying vec2 vP;varying vec3 vWp;varying float vH;
      void main(){float r=length(vP),px=max(length(dFdx(vP)),length(dFdy(vP))),hi=smoothstep(60.,420.,cameraPosition.y);vec3 n=vec3(0,1,0);float cr=0.;for(int i=0;i<${NW};i++){float t=dot(uW[i].xy,vP)+uPh[i];float L=6.2832/length(uW[i].xy);float f=uW[i].z*(1.-smoothstep(L*14.,L*70.,r))*(1.-hi*.86)*(1.-smoothstep(.12,.4,px/L));n.xz-=uW[i].xy*f*cos(t)*1.15;cr+=length(uW[i].xy)*f*sin(t);}
       vec2 P=vWp.xz;float e=.12;vec2 s1=P*.55+uT*vec2(.5,.3),s2=P*1.7-uT*vec2(.4,.7);float a0=vn(s1)+.5*vn(s2),ax=vn(s1+vec2(e,0))+.5*vn(s2+vec2(e,0)),az=vn(s1+vec2(0,e))+.5*vn(s2+vec2(0,e));float dk=.17/(1.+r*.012);n.xz-=vec2(ax-a0,az-a0)/e*dk*(1.-smoothstep(.3,1.2,px));
       if(hi>0.){vec2 D=vec2(uW[0].x,uW[0].y)/length(uW[0].xy),Q=vec2(dot(P,D),dot(P,vec2(-D.y,D.x))*.55);for(int k=0;k<3;k++){float sc=k==0?.09:k==1?.027:.0075,am=(k==0?.13:k==1?.10:.06)*hi*(1.-smoothstep(.25,1.1,px*sc));vec2 w=Q*sc+uT*vec2(.35,.05)*(k==0?1.:.5);float b0=vn(w);n.xz-=vec2(vn(w+vec2(.2,0.))-b0,vn(w+vec2(0.,.2))-b0)/.2*am*(.6+uFoam);}}n=normalize(n);
       vec3 d=normalize(vWp-cameraPosition);
       if(cameraPosition.y<vWp.y-.02&&uUnder>.5){float c=max(d.y,0.);vec3 u=mix(uDeep*1.5,uZen*.8+uHor*.6+uDeep*3.,smoothstep(.55,.95,c+ (a0-.7)*.16));gl_FragColor=vec4(fogged(u,vWp),1.);return;}
       if(dot(n,d)>0.)n=normalize(n-d*dot(n,d)*1.02);
       float fr=.02+.98*pow(1.-max(dot(n,-d),0.),5.);vec3 rf=reflect(d,n);rf.y=abs(rf.y)+.02;rf=normalize(rf);
       vec3 body=uDeep*(.55+uZen*2.+uHor*1.4)+uDeep*lit(vec3(0,1,0),vWp)*1.6+vec3(.0,.05,.045)*max(vH,0.)*(uHor+uSunC*.4)*.8;
       vec3 c=mix(body,skyB(rf),fr*.92);
       vec3 hv=normalize(uSun-d);c+=uSunC*pow(max(dot(n,hv),0.),mix(420.,70.,max(hi*.8,smoothstep(50.,2500.,r))))*2.6*step(0.,uSun.y);
       vec3 fl=uFl-vWp;float fd=length(fl);c+=uFlC*(pow(max(dot(n,normalize(fl/fd-d)),0.),40.)*1.4+.05)/(1.+fd*fd*.0009);
       float fo=smoothstep(.30,.75,cr*1.4+(fb(P*.9+uT*.15)-.55)*1.3)*uFoam*(1.-smoothstep(300.,1500.,r));fo*=.35+.65*vn(P*4.+uT*.3);
       c=mix(c,lit(vec3(0,1,0),vWp)*.8,clamp(fo,0.,.85));
       gl_FragColor=vec4(fogged(c,vWp),1.);}` });
    this.mesh = new T.Mesh(G, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; scene.add(this.mesh);
  },
  view(cam, hfov) { const p = cam.getWorldPosition(_v), d = cam.getWorldDirection(V()); this.mesh.position.set(p.x, 0, p.z); this.phase(p.x, p.z); const under = p.y < this.h(p.x, p.z) - .05; ENV.uUnder.value = under ? 1 : 0; const span = Math.abs(d.y) > .45 || under ? TAU : Math.min(TAU, hfov * 1.25 + .12), st = span / 200; this.uSpan.value = span; this.uYaw.value = Math.round(Math.atan2(d.x, -d.z) / st) * st; return under; }
};

// ---- weather and light, by name ----
const v3 = (...a) => V(...a);
const SKIES = {
  morning: { sun: [.72, .16, -.55], sunC: [1.15, .74, .44], zen: [.085, .165, .34], hor: [.50, .43, .40], glow: [1.1, .55, .25], star: 0, aur: 0, cloud: .22, fog: 3.0e-5, hz: 2.0e-4, hh: 900, deep: [.007, .028, .038], snow: 0, exp: 1.02, cl: [1000, 2100, .52, 1], gr: [1.03, 1, .96, 1], ct: .25 },
  day: { sun: [-.42, .60, .5], sunC: [1.30, 1.14, .92], zen: [.040, .108, .28], hor: [.36, .46, .56], glow: [.8, .72, .55], star: 0, aur: 0, cloud: .16, fog: 2.4e-5, hz: 1.5e-4, hh: 900, deep: [.009, .029, .040], snow: 0, exp: .92, cl: [900, 2100, .53, 1], gr: [1, 1, 1, 1], ct: .3 },
  dawn: { sun: [.93, .075, -.30], sunC: [1.0, .46, .22], zen: [.040, .075, .19], hor: [.44, .27, .23], glow: [1.6, .60, .20], star: .16, aur: 0, cloud: .26, fog: 2.8e-5, hz: 2.6e-4, hh: 700, deep: [.006, .018, .026], snow: 0, exp: 1.12, cl: [900, 2000, .47, 1], gr: [1.04, .98, .97, 1.05], ct: .35 },
  haze: { sun: [-.50, .42, .42], sunC: [.86, .74, .56], zen: [.095, .125, .17], hor: [.46, .43, .36], glow: [.85, .70, .46], star: 0, aur: 0, cloud: .40, fog: 4.2e-5, hz: 3.4e-4, hh: 1300, deep: [.012, .026, .030], snow: 0, exp: 1.0, cl: [850, 2200, .48, 1], gr: [1.04, 1.01, .92, .85], ct: .25 },
  dusk: { sun: [-.86, .05, .35], sunC: [.88, .34, .14], zen: [.036, .060, .15], hor: [.38, .19, .15], glow: [1.5, .48, .13], star: .12, aur: 0, cloud: .3, fog: 3.0e-5, hz: 2.6e-4, hh: 800, deep: [.005, .015, .022], snow: 0, exp: 1.1, cl: [900, 2000, .51, 1], gr: [1.05, .97, .96, 1.05], ct: .35 },
  golden: { sun: [-.80, .20, .40], sunC: [1.55, .92, .42], zen: [.060, .120, .24], hor: [.52, .39, .25], glow: [1.5, .82, .30], star: 0, aur: 0, cloud: .20, fog: 2.8e-5, hz: 2.4e-4, hh: 1000, deep: [.008, .024, .030], snow: 0, exp: .98, cl: [950, 2200, .53, 1], gr: [1.05, 1, .90, 1.05], ct: .35 },
  cold: { sun: [.50, .34, .60], sunC: [1.02, 1.04, 1.08], zen: [.022, .072, .22], hor: [.30, .41, .52], glow: [.7, .75, .8], star: 0, aur: 0, cloud: .10, fog: 2.2e-5, hz: 1.8e-4, hh: 700, deep: [.006, .022, .036], snow: 0, exp: .98, cl: [700, 1500, .54, 1], gr: [.95, 1, 1.06, .82], ct: .45 },
  overcast: { sun: [-.40, .46, .50], sunC: [.42, .43, .44], zen: [.105, .130, .16], hor: [.29, .33, .36], glow: [.20, .20, .20], star: 0, aur: 0, cloud: .80, fog: 4.6e-5, hz: 3.2e-4, hh: 1300, deep: [.010, .022, .028], snow: 0, exp: 1.0, cl: [900, 2500, .50, 1], gr: [.96, 1, 1.03, .68], ct: .4 },
  storm: { sun: [.62, .20, -.50], sunC: [.52, .42, .34], zen: [.034, .046, .064], hor: [.150, .175, .195], glow: [.55, .36, .20], star: 0, aur: 0, cloud: .92, fog: 5.0e-5, hz: 3.2e-4, hh: 1700, deep: [.005, .013, .017], snow: 0, exp: .92, cl: [900, 3300, .515, 1.2], bolt: 1, gr: [.93, 1, 1.05, .72], ct: .5 },
  fog: { sun: [.55, .30, -.60], sunC: [.80, .68, .54], zen: [.120, .150, .19], hor: [.42, .43, .43], glow: [.70, .58, .42], star: 0, aur: 0, cloud: .50, fog: 7.0e-5, hz: 7.0e-4, hh: 900, deep: [.014, .026, .030], snow: 0, exp: 1.0, cl: [500, 1500, .51, 1], gr: [1, 1, .98, .72], ct: .3 },
  night: { sun: [.55, .42, -.62], sunC: [.23, .29, .42], zen: [.010, .020, .050], hor: [.036, .056, .092], glow: [.10, .13, .20], star: .9, aur: 0, cloud: .14, fog: 3.2e-5, hz: 2.4e-4, hh: 900, deep: [.002, .006, .012], snow: 0, exp: 2.1, cl: [900, 2000, .53, 1], gr: [.90, .98, 1.12, .80], ct: .2 },
  red: { sun: [.90, .085, -.36], sunC: [1.25, .32, .13], zen: [.044, .036, .075], hor: [.34, .135, .105], glow: [2.0, .42, .10], star: .06, aur: 0, cloud: .55, fog: 3.6e-5, hz: 3.0e-4, hh: 1400, deep: [.008, .010, .014], snow: 0, exp: 1.12, cl: [900, 2700, .515, 1.1], gr: [1.08, .95, .93, 1.05], ct: .45 }
};
const SKY = {
  k: null, build(scene) {
    this.mat = new T.ShaderMaterial({
      depthWrite: false, depthTest: false, side: T.BackSide, uniforms: { ...ENV }, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: GN + GSKY + `varying vec3 vD;
      float cur(vec2 p){float x=p.x,y=p.y+uT*.004;float w=sin(x*.55+uT*.03)*.9+sin(x*1.35-uT*.05+1.)*.38+(vn(vec2(x*1.1,uT*.04))-.5)*1.3;float s=0.;for(int i=0;i<3;i++){float o=float(i)*1.9-1.6;float q=(y-o-w*(1.-float(i)*.22))*5.2;float r=exp(-q*q)+.09*exp(-max(q,0.)*1.3)*step(0.,q);float ray=.30+1.1*pow(vn(vec2(x*(7.+float(i)*3.)+q*.35,uT*.35+float(i)*9.)),2.);s+=r*ray*(.35+.9*vn(vec2(x*.5+float(i)*5.,uT*.05)));}return s;}
      void main(){vec3 d=normalize(vD);if(uUnder>.5){gl_FragColor=vec4(uDeep*(1.+2.5*max(d.y+.2,0.)),1.);return;}
       if(d.y<0.){gl_FragColor=vec4(skyB(normalize(vec3(d.x,abs(d.y)*.5+.012,d.z))),1.);return;}vec3 c=skyB(d);float h=max(d.y,0.);
       if(uStar>0.){vec3 q=d*150.;vec3 i=floor(q);float s=h21(i.xy+i.z*31.7);vec3 f=fract(q)-.5;float m=smoothstep(.34,.0,length(f))*step(.9955,s)*(.6+.4*sin(uT*3.+s*9e3));c+=uStar*m*smoothstep(0.,.25,h)*mix(vec3(.7,.8,1.),vec3(1.,.85,.7),fract(s*77.))*1.3;}
       c+=uGlow*smoothstep(.99955,.9997,dot(d,uSun))*9.;
       if(uAur>0.&&d.y>.03){vec3 a=vec3(0);vec2 k=vec2(d.x*.8+d.z*.6,d.z*.8-d.x*.6)/(d.y+.12);float j=h21(gl_FragCoord.xy)*.6;for(int i=0;i<26;i++){float f=(float(i)+j)/26.;float e=cur(k*(1.+f*.85));a+=e*exp(-f*2.6)*mix(vec3(.10,1.,.42),vec3(.62,.14,.62),smoothstep(.12,.9,f));}c+=a*uAur*.036*smoothstep(.02,.16,d.y)*(1.-uCloud*.6);}
       if(d.y>.005){vec2 p=d.xz/(d.y+.11)*1.3;float n=fb(p+uT*.004)+.35*fb(p*3.1-uT*.006)-.17;float k=smoothstep(1.-uCloud,1.35-uCloud*.8,n+.12)*smoothstep(.0,.13,d.y);vec3 cc=mix(uHor*.85+uZen*.4,uHor*.5+uZen*.7,smoothstep(.4,.9,n))+uGlow*pow(max(dot(d,uSun),0.),3.)*.35+uSunC*.12;c=mix(c,cc,k*.88);}
       gl_FragColor=vec4(c,1.);}` });
    this.mesh = new T.Mesh(new T.SphereGeometry(10, 32, 20), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; scene.add(this.mesh);
  },
  set(n) { const k = this.k = SKIES[n]; this.name = n; ENV.uSun.value.set(...k.sun).normalize(); ENV.uSunC.value.set(...k.sunC); ENV.uZen.value.set(...k.zen); ENV.uHor.value.set(...k.hor); ENV.uGlow.value.set(...k.glow); ENV.uDeep.value.set(...k.deep); ENV.uStar.value = k.star; ENV.uAur.value = k.aur; ENV.uCloud.value = k.cloud; ENV.uFog.value = k.fog; ENV.uHz.value.set(k.hz || 1.2e-4, k.hh || 1000); if (POST.u) { POST.u.gr.value.set(...(k.gr || [1, 1, 1, 1])); POST.u.ct.value = k.ct || 0; } this.light = clamp((k.zen[1] + k.hor[1]) * 2.4, .05, 1); CLOUD.u.uCl.value.set(...k.cl); }
};

// ---- everything solid outside the boat ----
const WORLDMAT = new T.ShaderMaterial({
  uniforms: { ...ENV, uGlowK: uf(1) }, vertexShader: `
#ifdef MAP
varying vec2 vUv;varying vec3 vNl;
#else
attribute vec4 aMat;attribute vec3 color;
#endif
varying vec3 vN,vC,vW,vL;varying vec4 vM;uniform vec2 uPsx;vec4 snap(vec4 p){if(uPsx.x>0.&&p.w>.05)p.xy=floor(p.xy/p.w*uPsx+.5)/uPsx*p.w;return p;}void main(){mat4 mm=modelMatrix;
#ifdef USE_INSTANCING
mm=mm*instanceMatrix;
#endif
vN=normalize(mat3(mm)*normal);
#ifdef MAP
vUv=uv;vNl=normal;vC=vec3(1.);vM=vec4(0.);
#else
vC=color;vM=aMat;
#endif
vL=position;vec4 w=mm*vec4(position,1.);vW=w.xyz;
#ifdef USE_INSTANCING
gl_Position=snap(projectionMatrix*modelViewMatrix*(instanceMatrix*vec4(position,1.)));
#else
gl_Position=snap(projectionMatrix*modelViewMatrix*vec4(position,1.));
#endif
}`,
  fragmentShader: GN + GSKY + `uniform float uGlowK;varying vec3 vN,vC,vW,vL;varying vec4 vM;
#ifdef MAP
uniform sampler2D map;uniform float uDet,uGl;varying vec2 vUv;varying vec3 vNl;
#endif
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 b=vC;
#ifdef MAP
{vec3 t=texture2D(map,vUv).rgb;b=t*t;b=mix(vec3(dot(b,vec3(.35,.5,.15))),b,.80);float dc=length(vW-cameraPosition);if(!gl_FrontFacing)b*=.12;if(uDet>.5&&dc<34.){float k=smoothstep(34.,5.,dc);vec3 q=abs(vNl);vec2 u=q.y>.55?vL.xz:vL.zy;vec2 g=vec2(u.x/.96,u.y/.62);vec2 f=abs(fract(g)-.5);vec2 e=(.5-f)*vec2(.96,.62);float sm=min(e.x,e.y);float ln=smoothstep(.012,.004,sm);float rv=smoothstep(.0085,.0045,length(vec2(e.x<e.y?abs(e.x-.030):abs(e.y-.030),abs(fract((e.x<e.y?u.y:u.x)/.075)-.5)*.075)));float pn=vn(floor(g)*1.7+3.);float st=vn(vec2(u.x*2.3,u.y*.7))*.5+vn(u*9.)*.3+vn(u*41.)*.2;b*=1.-k*(.42*ln+.22*rv)+k*(.16*(pn-.5)+.22*(st-.5));}}
#endif
if(vM.z>3.5)b=mix(vec3(.025,.033,.04),b,min(uGlowK,1.));
#ifdef INNER
if(!gl_FrontFacing)b*=.30;
#endif
   if(vM.w>5.5){float cg=1.-smoothstep(14.,60.,length(vW-cameraPosition));b*=.86+.22*sin(vL.x*46.)*cg;float s=vn(vec2(vL.x*.7,vL.y*.5+vL.z*.2))*.6+vn(vL.xz*3.1)*.4;b=mix(b,vec3(.13,.055,.025),smoothstep(.60,.88,s)*.6);}
   else if(vM.w>3.5&&vM.w<4.5){float s=vn(vec2(vL.z*.9,vL.y*.12+3.))*.6+vn(vec2(vL.z*5.,vL.y*.5))*.4;b=mix(b,vec3(.16,.06,.025),smoothstep(.62,.9,s)*.55);b*=.86+.2*vn(vL.zy*vec2(.7,1.4));}
   else if(vM.w>4.5){b*=.8+.3*step(.12,fract(vL.x*3.3))*(.7+.6*vn(vec2(floor(vL.x*3.3),vL.z*.35)));}
   else if(vM.w>.5&&vM.w<1.5)b*=.75+.5*vn(vL.xz*vec2(5.,.9)+vL.y);
   float gx=vM.x;
#ifdef MAP
gx=uGl;
#endif
vec3 c=b*lit(n,vW);vec3 d=normalize(vW-cameraPosition);vec3 hv=normalize(uSun-d);c+=uSunC*pow(max(dot(n,hv),0.),20.+gx*60.)*gx*.7;float fz=1.-max(dot(n,-d),0.);
#ifdef FLAT
gx*=.35;b*=1.;
#endif
c+=skyB(reflect(d,n))*(.035+.85*fz*fz*fz*fz)*gx;
#ifndef FLAT
c+=(uGlow*.35+uSunC*.16)*pow(fz,3.)*pow(max(dot(d,uSun),0.),2.)*.8;
#endif
c*=.82+.18*smoothstep(-.6,.5,n.y);
   if(vM.z>.5)c+=vC*(vM.z>3.5?.9*uGlowK:vM.z>2.5?4.:2.2);
#ifdef INNER
if(!gl_FrontFacing)c+=vec3(.34,.21,.09)*uGlowK*(.35+.65*max(n.y,0.));
#endif
gl_FragColor=vec4(fogged(c,vW),1.);}`, side: T.DoubleSide
});
// perspex: mostly sky, a little of whoever is behind it
const GLASSMAT = new T.ShaderMaterial({ transparent: true, side: T.FrontSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...ENV }, vertexShader: 'varying vec3 vN,vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GN + GSKY + 'varying vec3 vN,vW;void main(){vec3 n=normalize(vN),d=normalize(vW-cameraPosition);float f=pow(1.-max(dot(n,-d),0.),2.4);vec3 h=normalize(uSun-d);vec3 c=skyB(reflect(d,n))*(.07+.62*f)+uSunC*(pow(max(dot(n,h),0.),380.)*2.6+pow(max(dot(n,h),0.),24.)*.05);gl_FragColor=vec4(c,.20+.6*f);}' });

// ---- the four places we fly. Distances are squeezed, mountains are not ----
// Norland on the left, the sea in the middle, occupied Europe on the right. Every target gets its own coastline.
// Home is a scatter of islands, always the same ones: name, x, z, half-width, half-height, how high the middle goes.
const ISLES = [['Marsham', -19000, 600, 5900, 4300, 40], ['Great Orn', -22600, -9800, 3700, 2900, 980], ['Little Orn', -16300, -7700, 2100, 1500, 420], ['Skerra', -23200, 10800, 3900, 3200, 1150], ['Hethersay', -14300, 8300, 2700, 1900, 560], ['Cold Ness', -11300, -12800, 3100, 2200, 760], ['Tarn Holm', -9500, 4100, 1150, 900, 170], ['Fallow', -8600, -5300, 1700, 1100, 450], ['Wick', -11800, 14900, 2500, 2100, 640], ['The Pins', -6000, 9900, 1000, 1500, 330], ['North Uld', -16800, -18600, 4300, 2800, 1020], ['South Uld', -17800, 18600, 4200, 2700, 860], ['Gannet', -5600, -11000, 1000, 800, 240], ['', -7300, 1000, 420, 360, 60], ['', -12600, -4300, 560, 700, 130], ['', -8900, -17500, 1300, 1700, 380], ['', -7000, 17800, 1600, 1100, 300], ['', -12300, 5600, 500, 420, 90]];
// sharp-backed hills
const ridged = (x, z) => { let a = 0, k = .55, t = 0; for (let i = 0; i < 4; i++) { const v = 1 - Math.abs(vnoise(x, z) * 2 - 1); a += v * v * k; t += k; x = x * 2.03 + 7.1; z = z * 2.03 + 3.7; k *= .5; } return a / t; };
const raidLand = (id, seed, tg) => { const t = { id, R: 26000, N: 440, c: [[.05, .08, .03], [.15, .142, .128], 1e6, 5], names: [], pads: [], tp: null,
  ec(z) { return 900 + 2300 * (fbm(z * .00013 + seed + 9, 4.2, 4) - .5) * 2; }, rz: x => 900 * Math.sin(x * .0003 + seed) + 350 * Math.sin(x * .0011 + seed * 2) + (seed % 3 - 1) * 5200,
  isles(x, z, sea) { let y = sea; for (const I of ISLES) { const dx = (x - I[1]) / I[3], dz = (z - I[2]) / I[4], e2 = dx * dx + dz * dz; if (e2 > 2.6) continue; const r = Math.min(I[3], I[4]), i = (1 - Math.sqrt(e2)) * r + (fbm(x * .00075 + I[1], z * .00075 + 5, 4) - .5) * Math.min(r * 1.1, 2600); if (i < -260) continue; let h = 6 + 24 * fbm(x * .0007, z * .0007, 4) + (I[5] < 50 ? 0 : I[5] * Math.pow(smooth(0, r * .95, i), 1.35) * (.35 + .9 * ridged(x * .00062 + I[1], z * .00062))); y = Math.max(y, lerp(sea, h, smooth(-240, 170, i))); } return y; },
  h(x, z) { const sea = -34 + 14 * fbm(x * .001, z * .001, 2); if (x < -3600) return this.isles(x, z, sea); const i = x - this.ec(z); if (i < -420) return sea; let y = 7 + 24 * fbm(x * .0007 + seed, z * .0007, 4) + smooth(1200, 9000, i) * 95 * fbm(x * .00021 + seed, z * .00021 + 3, 3); const d = Math.abs(z - this.rz(x)), w = lerp(520, 30, smooth(0, 5200, i));
    // ranges stand well back from the river, and from whatever you came to bomb
    let m = smooth(.50, .66, fbm(x * .00013 + seed * 2.3, z * .00013 + 8.1, 3) + smooth(17000, 34000, i) * .16) * smooth(1800, 6500, i) * smooth(900, 3600, d); if (m > 0 && this.tp) m *= smooth(2700, 6400, Math.hypot(x - this.tp[0], z - this.tp[1])); if (m > 0) y += m * (180 + 1500 * ridged(x * .00034 + seed, z * .00034) * (.55 + .6 * fbm(x * .0011, z * .0011 + seed, 3)));
    y = lerp(-11, y, smooth(w * .7, w + 240, d)); return lerp(sea, y, smooth(-300, 260, i)); } };
  const pad = (x, z, h, len, w) => t.pads.push({ x, z, h, len, w, y: Math.max(9, t.h(x, z)) }); pad(-19000, 600, 250 * DEG, 2000, 46); t.pads[0].fl = 400; for (const q of tg || []) pad(...q); return t; };
const LAND = {
  th: null, h(x, z) { const t = this.th; let y = t.h(x, z); for (const p of t.pads) { if (p.skip) continue; const s = Math.sin(p.h), c = Math.cos(p.h), dx = x - p.x, dz = z - p.z, a = Math.abs(dx * s - dz * c) - p.len / 2, b = Math.abs(dx * c + dz * s) - p.w / 2, d = Math.max(a, b), e = p.fl || 150; if (d < e + 270) y = lerp(p.y, y, smooth(e, e + 270, d)); } return y; },
  // ground you could hit: sea counts as zero
  g(x, z) { const y = this.h(x, z); return y < 0 ? 0 : y; },
  use(k, scene) {
    if (this.key === k.id) return; this.key = k.id; const t = this.th = k; if (this.mesh) { scene.remove(this.mesh); this.mesh.geometry.dispose(); } if (!t.grid) { const n = t.N, R = t.R, s = R * 2 / n, H = new Float32Array((n + 1) * (n + 1)); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) H[j * (n + 1) + i] = this.h(-R + i * s, -R + j * s); t.grid = { n, R, s, H }; } const { n, R, s, H } = t.grid;
    const pos = [], idx = [], map = new Int32Array(H.length).fill(-1), at = q => { if (map[q] < 0) { map[q] = pos.length / 3; pos.push(-R + (q % (n + 1)) * s, H[q], -R + (q / (n + 1) | 0) * s); } return map[q]; }; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if (Math.max(H[a], H[b], H[c], H[d]) < -14) continue; if ((i + j) & 1) idx.push(at(a), at(c), at(b), at(b), at(c), at(d)); else idx.push(at(a), at(c), at(d), at(a), at(d), at(b)); }
    if (R > 20000) { const S = R / 16, M = 48, nn = M * 2, W = nn + 1, Y = new Float32Array(W * W), id = new Int32Array(W * W).fill(-1); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = (i - M) * S, z = (j - M) * S, q = Math.max(Math.abs(x), Math.abs(z)); Y[j * W + i] = q < R - 1 ? -40 : t.h(x, z) - (q < R + 1 ? 14 : 0); }
      const v = q => { if (id[q] < 0) { id[q] = pos.length / 3; pos.push((q % W - M) * S, Y[q], ((q / W | 0) - M) * S); } return id[q]; }; for (let j = 0; j < nn; j++) for (let i = 0; i < nn; i++) { if (Math.max(Math.abs(i + .5 - M), Math.abs(j + .5 - M)) < 15) continue; const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (Math.max(Y[a], Y[b], Y[c], Y[d]) < -14) continue; idx.push(v(a), v(c), v(b), v(b), v(c), v(d)); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (!this.mat) this.mat = new T.ShaderMaterial({ uniforms: { ...ENV, uLow: uf(V()), uRock: uf(V()), uK: uf(V()) }, vertexShader: 'varying vec3 vN,vW;void main(){vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: GN + GSKY + `uniform vec3 uLow,uRock,uK;varying vec3 vN,vW;void main(){vec3 n=normalize(vN);float r=length(vW-cameraPosition),nr=1.-smoothstep(600.,5000.,r);vec2 Q=mat2(.78,.62,-.62,.78)*vW.xz+vW.y*vec2(.43,-.71);Q+=(vec2(vn(Q*.011),vn(Q*.011+31.))-.5)*46.+(vec2(vn(Q*.05+3.),vn(Q*.05+17.))-.5)*7.;vec2 e=vec2(fb(Q*.021),fb(Q.yx*.021+9.))-.47;vec2 e2=vec2(vn(Q*.23),vn(Q.yx*.23+5.))-.5;float fl=smoothstep(.985,.999,n.y);n=normalize(n+vec3(e.x,0.,e.y)*mix(1.15,.10,fl)+vec3(e2.x,0.,e2.y)*nr*mix(.5,.10,fl));
      float st=vn(vec2(vW.y*.05+fb(vW.xz*.002)*2.,3.))*.6+vn(vec2(vW.y*.16,vW.x*.004))*.4;vec3 rock=mix(uRock*.45,uRock,st);float big=fb(vW.xz*.0013+4.),mid=fb(Q*.013+2.),fin=vn(Q*.35)*nr+.5*(1.-nr);
      float s=smoothstep(.62,.86,n.y+(mid-.5)*.5+(st-.5)*.25)*smoothstep(uK.x*.25,uK.x*1.25,vW.y+uK.x*(big-.45)*1.6);vec3 low=uLow*(.6+.8*mid)*(.8+.4*fin);
      if(uK.y>1.5&&uK.y<3.5){float f=smoothstep(.42,.6,fb(vW.xz*.004+2.))*smoothstep(560.,250.,vW.y);low=mix(low*1.9,vec3(.009,.014,.010)*(.5+fin),f);s=max(s*(1.-f*.75),smoothstep(.55,.75,mid+(big-.5))*.55*(1.-f)*step(2.,uK.y));}
      if(uK.y<1.5){s*=smoothstep(40.,130.,vW.y);vec2 q=vW.xz*vec2(.0021,.00055);float w=abs(fb(q+vec2(fb(vW.xz*.0011)*1.7,0.))-.47);float rv=(1.-smoothstep(.004,.016,w))*smoothstep(150.,60.,vW.y)*smoothstep(3.,8.,vW.y)*smoothstep(0.,260.,max(abs(vW.x)-1150.,abs(vW.z)-110.));low=mix(low,skyB(vec3(0.,.5,.86))*.8,rv*.85);low*=.82+.3*smoothstep(.3,.7,vn(vW.xz*vec2(.02,.006)));}
      vec3 b=mix(mix(low,rock,smoothstep(.93,.74,n.y+(mid-.5)*.12)),vec3(.70,.76,.84),s);
      if(uK.y>3.5){b=mix(b,vec3(.60,.65,.72)*(.75+.35*mid),smoothstep(.90,.97,n.y)*.72*smoothstep(1.,5.,vW.y));}
      if(uK.z>0.&&abs(vW.y-uK.z)<.7&&normalize(vN).y>.9995){float c1=abs(vn(vW.xz*.021+vn(vW.xz*.05)*1.5)-.5),c2=abs(vn(vW.xz*.09+7.)-.5);float ck=(1.-smoothstep(.0,.012,c1))*.7+(1.-smoothstep(0.,.02,c2))*.35*nr;float dr=smoothstep(.45,.75,fb(vW.xz*.012+vec2(vW.x*.01,0.)));b=mix(vec3(.16,.27,.34),vec3(.72,.78,.85),dr*.85+.1);b=mix(b,vec3(.75,.85,.92),ck*(1.-dr));n=normalize(mix(vec3(0,1,0),n,.4));}
      if(uK.y>5.5&&uK.y<6.5){vec2 P=vW.xz;float up=normalize(vN).y,D=1.-smoothstep(1200.,6500.,r);vec2 w=vec2(P.x*.86+P.y*.5,P.y*.86-P.x*.5);w.x+=vn(P*.012)*26.;float r1=vn(w*vec2(.16,.022)),r2=vn((w+vec2(1.4,0.))*vec2(.16,.022)),r3=vn(w*vec2(1.3,.16)),r4=vn((w+vec2(.25,0.))*vec2(1.3,.16));float f2=1.-smoothstep(60.,420.,r);n=normalize(normalize(vN)+vec3((r2-r1)*.55*D+(r4-r3)*.30*f2,0.,(r2-r1)*.32*D+(r4-r3)*.17*f2));
       vec3 sd=mix(vec3(.52,.27,.115),vec3(.70,.42,.20),vn(P*.0016+3.)*.6+big*.5);sd*=.88+.16*r1*D+.10*r3*f2+.10*(vn(P*.7)-.5)*f2;float hd=smoothstep(.52,.66,fb(P*.0009+11.)+(mid-.5)*.12)*smoothstep(26.,14.,vW.y);sd=mix(sd,vec3(.36,.27,.185)*(.75+.5*vn(P*.09))*(.85+.3*vn(P*.9)*f2),hd*.75);float rk=smoothstep(.90,.78,up+(st-.5)*.12);sd=mix(sd,vec3(.30,.175,.10)*(.55+.8*st),rk*smoothstep(40.,90.,vW.y));vec2 ci=floor(P*.11),cf=fract(P*.11)-vec2(h21(ci+3.),h21(ci+9.))*.6-.2;float sc=step(.86,h21(ci))*(1.-smoothstep(.05,.13,length(cf)+vn(P*1.7)*.06))*(1.-smoothstep(260.,1200.,r));sd=mix(sd,vec3(.075,.080,.035),sc*.8);
       gl_FragColor=vec4(fogged(sd*lit(n,vW)*1.05,vW),1.);return;}
      if(uK.y>6.5){vec2 P=vW.xz;float up=normalize(vN).y,f2=1.-smoothstep(80.,900.,r);float wd=smoothstep(.38,.52,fb(P*.0022+7.)+(up-.8)*.4+(mid-.5)*.2)*smoothstep(560.,430.,vW.y+(big-.5)*160.);vec3 gr=vec3(.070,.085,.040)*(.7+.6*mid),pn=vec3(.014,.026,.016)*(.5+1.1*vn(P*.09)*f2+.5*(1.-f2));vec3 c0=mix(gr,pn,wd);c0=mix(c0,rock*(.7+.5*fin),smoothstep(.80,.66,up+(st-.5)*.10));c0=mix(c0,vec3(.60,.66,.74),smoothstep(.42,.60,mid*.5+big*.35+smoothstep(180.,620.,vW.y)*.45)*smoothstep(.62,.80,up)*(1.-.55*wd));n=normalize(n+vec3(vn(P*.11)-.5,0.,vn(P.yx*.11+3.)-.5)*wd*.9*f2);gl_FragColor=vec4(fogged(c0*lit(n,vW)*1.12,vW),1.);return;}
      if(uK.y>4.5){vec2 P=vW.xz;float an=floor(vn(P*.00021+3.)*8.)*.41;float ca=cos(an),sa=sin(an);vec2 q=mat2(ca,-sa,sa,ca)*P;q+=(vec2(vn(P*.0019),vn(P*.0019+9.))-.5)*150.;vec2 sz=vec2(185.,270.),g=q/sz;g.y+=h21(vec2(floor(g.x),7.+an))*.9;vec2 id=floor(g),f=fract(g);float r1=h21(id+an*3.+.5),r2=h21(id+31.7);if(r2>.5){r1=fract(r1*7.13+floor(f.x*2.)*.371);f.x=fract(f.x*2.);sz.x*=.5;}
       vec3 fc=r1<.32?vec3(.048,.078,.023):r1<.54?vec3(.078,.100,.031):r1<.73?vec3(.158,.130,.054):r1<.87?vec3(.082,.061,.041):vec3(.058,.088,.040);fc*=.80+.34*vn(P*.013)+.12*vn(P*.21);if(r1>.54)fc*=.93+.12*sin(q.x*.55)*(1.-smoothstep(900.,3000.,r));
       vec2 ed=min(f,1.-f)*sz;float he=1.-smoothstep(2.6,6.5+r*.0016,min(ed.x,ed.y));fc=mix(fc,vec3(.017,.027,.013),he*(.9-.5*smoothstep(4000.,16000.,r)));
       float wd=fb(P*.00105+5.)+(vn(P*.017)-.5)*.05;fc=mix(fc,vec3(.013,.024,.011)*(.6+.8*vn(P*.085)),smoothstep(.605,.622,wd));
       float rd=abs(vn(P*.00042+vec2(3.,11.))-.5);fc=mix(fc,vec3(.13,.125,.11),(1.-smoothstep(.0011,.0022+r*2.e-7,rd))*.8*(1.-smoothstep(5000.,15000.,r)));
       fc=mix(fc,vec3(.078,.086,.038),smoothstep(9000.,30000.,r)*.75);float vy=vW.y+(mid-.5)*150.+(big-.5)*120.,up=normalize(vN).y;fc=mix(fc,vec3(.020,.034,.015)*(.6+.9*mid),smoothstep(105.,190.,vy)*smoothstep(520.,330.,vy));fc=mix(fc,vec3(.066,.072,.036)*(.7+.6*mid),smoothstep(330.,520.,vy));
       fc=mix(fc,rock*(.75+.5*fin),clamp(smoothstep(.93,.80,up+(st-.5)*.10)*smoothstep(25.,120.,vW.y)+smoothstep(560.,860.,vy)*.75,0.,1.));fc=mix(fc,vec3(.66,.71,.78),smoothstep(800.,1040.,vy+(st-.5)*170.)*smoothstep(.70,.86,up+(mid-.5)*.2));
       b=mix(vec3(.21,.18,.12),fc,smoothstep(2.2,6.,vW.y));gl_FragColor=vec4(fogged(b*lit(normalize(mix(n,normalize(vN),.6)),vW)*1.12,vW),1.);return;}
      b=mix(vec3(.04,.038,.036),b,smoothstep(.2,5.,vW.y));gl_FragColor=vec4(fogged(b*lit(n,vW)*1.12,vW),1.);}` });
    const c = t.c; this.mat.uniforms.uLow.value.set(...c[0]); this.mat.uniforms.uRock.value.set(...c[1]); this.mat.uniforms.uK.value.set(c[2], c[3], t.lake || 0); this.mesh = new T.Mesh(g, this.mat); this.mesh.frustumCulled = false; scene.add(this.mesh); CHART.img = null;
  }
};

// ---- clouds: a slab of tiling billow noise, marched on the GPU and sampled the same way in here for hiding ----
const CLOUD = {
  u: { uNz: uf(null), uN3: uf(null), uCl: uf(new T.Vector4(900, 1700, .5, 1)), uCt: uf(0), tD: uf(null), uIV: uf(new T.Matrix4()), uTn: uf(new T.Vector4()), uCP: uf(V()), uJ: uf(0) }, N: 256, build() {
    const n = this.N, A = this.A = new Float32Array(n * n), D = new Uint8Array(n * n * 4), R = seeded(31), wor = (f, sd) => { const q = seeded(sd), P = Array.from({ length: f * f }, () => [q(), q()]), o = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * f, y = j / n * f, xi = x | 0, yi = y | 0; let m = 9; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const c = P[((yi + b + f) % f) * f + (xi + a + f) % f], dx = xi + a + c[0] - x, dy = yi + b + c[1] - y, d = dx * dx + dy * dy; if (d < m) m = d; } o[j * n + i] = 1 - Math.min(1, Math.sqrt(m)); } return o; }, val = (f, sd) => { const q = seeded(sd), P = Array.from({ length: f * f }, () => q()), o = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * f, y = j / n * f, xi = x | 0, yi = y | 0; let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const h = (a, b) => P[((b + f) % f) * f + (a + f) % f]; o[j * n + i] = lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy); } return o; };
    const v1 = val(5, 3), v2 = val(11, 4), w1 = wor(9, 5), w2 = wor(19, 6), w3 = wor(41, 7), d1 = wor(8, 8), d2 = wor(17, 9), d3 = wor(37, 10), v3 = val(23, 11); for (let i = 0; i < n * n; i++) { A[i] = clamp(v1[i] * .52 + v2[i] * .18 + (w1[i] * .6 + w2[i] * .28 + w3[i] * .12) * .42 - .04); D[i * 4] = A[i] * 255; D[i * 4 + 1] = clamp(1 - (d1[i] * .55 + d2[i] * .3 + d3[i] * .15) * 1.15) * 255; D[i * 4 + 2] = v3[i] * 255; D[i * 4 + 3] = R() * 255; }
    const t = new T.DataTexture(D, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; this.u.uNz.value = t; this.puff();
  },
  // a small tiling block of real 3D billows: coarse in red, fine in green
  puff() { const n = 48, D = new Uint8Array(n * n * n * 2), wor = (f, sd) => { const q = seeded(sd), P = new Float32Array(f * f * f * 3).map(() => q()), o = new Float32Array(n * n * n), s = f / n; for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * s, y = j * s, z = k * s, xi = x | 0, yi = y | 0, zi = z | 0; let m = 9; for (let c = -1; c < 2; c++) { const zc = ((zi + c + f) % f) * f; for (let b = -1; b < 2; b++) { const yc = (zc + (yi + b + f) % f) * f; for (let a = -1; a < 2; a++) { const e = (yc + (xi + a + f) % f) * 3, dx = xi + a + P[e] - x, dy = yi + b + P[e + 1] - y, dz = zi + c + P[e + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } } } o[(k * n + j) * n + i] = Math.sqrt(m); } return o; }; const a = wor(4, 21), b = wor(8, 22), c = wor(14, 23); for (let i = 0; i < a.length; i++) { D[i * 2] = clamp((a[i] * .62 + b[i] * .38) * 1.02) * 255; D[i * 2 + 1] = clamp((b[i] * .55 + c[i] * .45) * 1.05) * 255; } const t = new T.Data3DTexture(D, n, n, n); t.format = T.RGFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; this.u.uN3.value = t; },
  cov(x, z) { const n = this.N, t = this.u.uCt.value; let u = (x + t * 7) / 13000 * n - .5, v = (z - t * 4) / 13000 * n - .5; const xi = Math.floor(u), yi = Math.floor(v), fx = u - xi, fy = v - yi, q = (a, b) => this.A[(((b % n) + n) % n) * n + ((a % n) + n) % n]; return lerp(lerp(q(xi, yi), q(xi + 1, yi), fx), lerp(q(xi, yi + 1), q(xi + 1, yi + 1), fx), fy); },
  d(x, y, z) { const c = this.u.uCl.value, h = (y - c.x) / (c.y - c.x); if (h < 0 || h > 1) return 0; return smooth(.04, .20, this.cov(x, z) - c.z - h * h * .16) * smooth(0, .1, h); }
};
const GCLOUD = `precision highp sampler3D;uniform sampler2D uNz;uniform sampler3D uN3;uniform vec4 uCl;uniform float uCt;
float cld(vec3 p,float fine){float h=(p.y-uCl.x)/(uCl.y-uCl.x);if(h<0.||h>1.)return 0.;float c=textureLod(uNz,(p.xz+uCt*vec2(7.,-4.))/13000.,0.).r-uCl.z-h*h*.16;float s=smoothstep(0.,.17,c)*smoothstep(0.,.10,h);if(s<=0.)return 0.;vec3 q=(p+vec3(uCt*7.,-uCt*1.5,uCt*-4.))/1500.;float d=textureLod(uN3,q,0.).r;if(fine>.5)d=d*.66+textureLod(uN3,q*3.3+.37,0.).g*.34;return clamp(s*1.55-d*mix(1.25,.85,h),0.,1.);}`;

// ---- particles: one buffer, premultiplied, so smoke and fire share a draw ----
const FX = {
  N: 3200, i: 0, live: [], build(scene) {
    const n = this.N, g = this.g = new T.BufferGeometry(); this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n * 2); this.o = Array.from({ length: n }, () => ({ l: 0 }));
    g.setAttribute('position', new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('aC', new T.BufferAttribute(this.c, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('aS', new T.BufferAttribute(this.s, 2).setUsage(T.DynamicDrawUsage));
    this.uPx = uf(800); this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...ENV, ...POST.occ, uPx: this.uPx }, vertexShader: 'attribute vec4 aC;attribute vec2 aS;uniform float uPx;varying vec4 vC;varying float vA,vR;varying vec3 vW;void main(){vC=aC;vA=aS.y;vR=position.x*7.+position.z*3.;vW=position;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aC.a<=0.?0.:min(uPx*aS.x/max(-m.z,.2),700.);}', fragmentShader: GN + GSKY + GOCC + `varying vec4 vC;varying float vA,vR;varying vec3 vW;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);if(r>1.)discard;float k=(1.-r);k*=k*.6+.4*k;float n=vn(u*2.2+vR)*.7+vn(u*5.+vR*2.)*.3;k*=smoothstep(.05,.75,n+k*.6);if(k<.012)discard;float tn=smoothstep(-.10,.16,-u.y*.62+(n-.5)*.85);vec3 c=vA>.5?vC.rgb*mix(.55,1.5,smoothstep(.25,.7,k)):vC.rgb*(lit(vec3(0,1,0),vW)*mix(.46,.98,tn)+uHor*mix(.22,.36,tn));if(vA<.5)c=fogged(c,vW);float a=k*vC.a*occ(vW);gl_FragColor=vec4(c*a,vA>.5?a*.25:a);}` });
    const m = this.mesh = new T.Points(g, this.mat); m.frustumCulled = false; m.renderOrder = 5; m.layers.set(1); scene.add(m);
  },
  add(x, y, z, vx, vy, vz, life, size, grow, col, a = .8, add = 0, grav = 0, drag = 0) { if (this.n > 620 && size + grow * life > 6 && Math.random() < (this.n - 500) / 900) return; const o = this.o[this.i]; this.i = (this.i + 1) % this.N; const c = hex(col); Object.assign(o, { x, y, z, vx, vy, vz, l: life, L: life, s: size, g: grow, r: c[0], q: c[1], b: c[2], a, add, grav, drag, fl: this.floor }); }, floor: -1.5,
  n: 0, tick(dt) { const { p, c, s, o } = this; let n = 0; for (let i = 0; i < this.N; i++) { const k = o[i]; if (k.l <= 0) { if (c[i * 4 + 3]) c[i * 4 + 3] = 0; continue; } n++; k.l -= dt; const d = 1 - Math.min(1, k.drag * dt); k.vx *= d; k.vy = k.vy * d - k.grav * dt; k.vz *= d; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.s += k.g * dt; if (k.grav && k.y < (k.fl ?? -1.5)) k.l = 0; const f = clamp(k.l / k.L), j = i * 3; p[j] = k.x; p[j + 1] = k.y; p[j + 2] = k.z; c[i * 4] = k.r; c[i * 4 + 1] = k.q; c[i * 4 + 2] = k.b; c[i * 4 + 3] = k.a * Math.min(1, f * 1.6) * Math.min(1, (1 - f) * 9 + .25); s[i * 2] = k.s; s[i * 2 + 1] = k.add; } this.n = n; const A = this.g.attributes; A.position.needsUpdate = A.aC.needsUpdate = A.aS.needsUpdate = true; },
  smoke(x, y, z, k = 1, col = '#2a2826') { this.add(x, y, z, rnd(-1, 1) * k + WIND.x, rnd(1.2, 2.6) * k, rnd(-1, 1) * k + WIND.z, rnd(5, 9), 3 * k, 2.2 * k, col, .5, 0, 0, .05); },
  fire(x, y, z, k = 1) { this.add(x + rnd(-1, 1) * k, y, z + rnd(-1, 1) * k, rnd(-1, 1), rnd(2, 5) * k, rnd(-1, 1), rnd(.4, 1.1), 2.2 * k, 1.5 * k, pick([[3, 1.1, .2], [3, 1.6, .4], [2.4, .6, .1]]), .7, 1); },
  splash(x, z, k = 1, n = 40) { for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd() * k * 5; this.add(x + Math.cos(a) * q * .5, rnd(0, 2), z + Math.sin(a) * q * .5, Math.cos(a) * q * .9, rnd(7, 21) * Math.sqrt(k), Math.sin(a) * q * .9, rnd(1.8, 3.8), 2.4 * k, 2.4 * k, '#dfe9ee', .75, 0, 9.8, .25); } for (let i = 0; i < n / 3; i++) { const a = rnd(TAU); this.add(x, .6, z, Math.cos(a) * 7 * k, .5, Math.sin(a) * 7 * k, rnd(2.5, 5), 4 * k, 3 * k, '#dfe9ee', .4, 0, 0, .9); } },
  boom(x, y, z, k = 1) { for (let i = 0; i < 46; i++) { const a = rnd(TAU), e = rnd(-.2, 1.2), q = rnd(4, 26) * k; this.add(x, y, z, Math.cos(a) * Math.cos(e) * q, Math.sin(e) * q, Math.sin(a) * Math.cos(e) * q, rnd(.5, 1.5), 3.4 * k, 5 * k, pick([[4, 1.9, .5], [4, 1.1, .2], [3, .7, .1]]), .85, 1, 2, 1.6); } for (let i = 0; i < 30; i++) { const a = rnd(TAU), q = rnd(1, 9) * k; this.add(x, y + 2, z, Math.cos(a) * q, rnd(3, 13) * k, Math.sin(a) * q, rnd(5, 11), 5 * k, 3.6 * k, '#1d1b1a', .7, 0, 0, .5); } for (let i = 0; i < 24; i++) { const a = rnd(TAU), q = rnd(8, 30) * Math.sqrt(k); this.add(x, y, z, Math.cos(a) * q, rnd(8, 32) * Math.sqrt(k), Math.sin(a) * q, rnd(1.2, 3), .55, 0, [4, 1.8, .5], 1, 1, 9.8, .1); } FLASH.go(x, y + 6, z, 70 * k); },
  spark(x, y, z, n = 6, k = 1) { for (let i = 0; i < n; i++)this.add(x, y, z, rnd(-6, 6) * k, rnd(0, 7) * k, rnd(-6, 6) * k, rnd(.2, .6), .16 * k, 0, [5, 3, 1], 1, 1, 9.8, .5); },
  clear() { for (const o of this.o) o.l = 0; }
};
const WIND = { x: 1.6, z: -1 };
const FLASH = { i: 0, go(x, y, z, k) { if (k < this.i) return; ENV.uFl.value.set(x, y, z); this.i = k; }, tick(dt) { this.i *= Math.exp(-dt * 3.2); if (this.i < .02) this.i = 0; const f = this.i * (.8 + .2 * Math.random()); ENV.uFlC.value.set(f, f * .62, f * .3); } };

// foam ribbons behind ships and torpedoes
const WAKEMAT = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: T.DoubleSide, uniforms: { ...ENV, uW: SEA.uW, uPh: SEA.uPh, uC: uf(new T.Vector2()) }, vertexShader: GWAVE + 'uniform vec2 uC;attribute vec2 aW;varying vec2 vU;varying vec3 vW;void main(){vU=aW;vec2 p=position.xz-uC;float r=length(p);vec3 w=wave(p,r);vec3 q=vec3(position.x+w.x,w.y+.07+r*.0006,position.z+w.z);vW=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}', fragmentShader: GN + GSKY + 'varying vec2 vU;varying vec3 vW;void main(){float e=1.-abs(vU.x);float n=fb(vW.xz*.55)*.8+vn(vW.xz*2.3+uT*.2)*.4;float a=smoothstep(.25,.8,n*vU.y*1.5+e*.35*vU.y)*min(1.,e*3.)*vU.y;if(a<.01)discard;gl_FragColor=vec4(fogged(lit(vec3(0,1,0),vW)*.9,vW),a*.8);}' });
class Wake {
  constructor(scene, w, spread, gap = 5, n = 56) { this.w = w; this.sp = spread; this.gap = gap; this.n = n; this.pts = []; const g = this.g = new T.BufferGeometry(); this.p = new Float32Array(n * 6); this.u = new Float32Array(n * 4); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('aW', new T.BufferAttribute(this.u, 2)); const ix = []; for (let i = 0; i < n - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); this.mesh = new T.Mesh(g, WAKEMAT); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; this.scene = scene; scene.add(this.mesh); }
  tick(x, z, k) { const P = this.pts, l = P[0]; if (!l || Math.hypot(x - l.x, z - l.z) > this.gap) { P.unshift({ x, z, k, t: SEA.t }); if (P.length > this.n - 1) P.pop(); } const all = [{ x, z, k, t: SEA.t }, ...P], n = all.length; for (let i = 0; i < this.n; i++) { const a = all[Math.min(i, n - 1)], b = all[Math.min(i + 1, n - 1)], c = all[Math.max(0, Math.min(i, n - 1) - 1)]; let dx = c.x - b.x, dz = c.z - b.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const w = this.w + this.sp * Math.min(i, n) * this.gap * .1, f = i >= n ? 0 : a.k * (1 - i / this.n); const j = i * 6; this.p[j] = a.x - dz * w; this.p[j + 2] = a.z + dx * w; this.p[j + 3] = a.x + dz * w; this.p[j + 5] = a.z - dx * w; this.u[i * 4] = -1; this.u[i * 4 + 1] = f; this.u[i * 4 + 2] = 1; this.u[i * 4 + 3] = f; } this.g.attributes.position.needsUpdate = this.g.attributes.aW.needsUpdate = true; }
  kill() { this.scene.remove(this.mesh); this.g.dispose(); }
}
const SNOW = {
  build(scene) { const n = 2600, p = new Float32Array(n * 3), r = seeded(3); for (let i = 0; i < n * 3; i++)p[i] = r(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); this.mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...ENV, uK: uf(0), uPx: FX.uPx, uO: uf(V()) }, vertexShader: 'uniform float uT,uPx,uK;uniform vec3 uO;varying float vA;void main(){vec3 B=vec3(46.,26.,46.);vec3 q=mod(position*B+vec3(uT*5.,-uT*2.3,-uT*3.2)+vec3(sin(uT+position.z*40.),0.,cos(uT*1.3+position.x*40.))*.5-uO,B)-B*.5;vec4 m=viewMatrix*vec4(q+uO,1.);vA=uK*smoothstep(23.,12.,length(q));gl_Position=projectionMatrix*m;gl_PointSize=min(uPx*.055/max(-m.z,.3),14.);}', fragmentShader: GSKY + 'varying float vA;void main(){vec2 u=gl_PointCoord*2.-1.;float a=smoothstep(1.,.2,dot(u,u))*vA;if(a<.01)discard;gl_FragColor=vec4(uHor*1.3+uZen+uSunC*.5+uFlC*.02,a*.8);}' }); this.mesh = new T.Points(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; scene.add(this.mesh); },
  view(p) { this.mat.uniforms.uO.value.copy(p); this.mat.uniforms.uK.value = SKY.k.snow; this.mesh.visible = SKY.k.snow > 0 && !ENV.uUnder.value; }
};

// ---- the lens: world, then clouds, then the cabin over both, then bloom, grade and grain ----
const GOCC = `uniform sampler2D uKA;uniform vec2 uRs;uniform vec4 uCl;float occ(vec3 w){float a=texture2D(uKA,gl_FragCoord.xy/uRs).a,cy=cameraPosition.y;float k=cy>uCl.y?smoothstep(uCl.y+60.,uCl.y-160.,w.y):cy<uCl.x?smoothstep(uCl.x-60.,uCl.x+160.,w.y):smoothstep(80.,900.,distance(w,cameraPosition));return 1.-a*k;}`;
const POST = {
  occ: { uKA: uf(null), uRs: uf(new T.Vector2(1, 1)), uCl: CLOUD.u.uCl },
  build(r) {
    this.r = r; const cam = this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; this.sc = new T.Scene(); this.sc.add(q); const vs = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', o = { type: T.HalfFloatType, depthBuffer: false }; r.autoClear = false;
    this.A = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); this.A.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); this.B = new T.WebGLRenderTarget(4, 4, o); this.C = new T.WebGLRenderTarget(4, 4, o); this.K = new T.WebGLRenderTarget(4, 4, o); this.H = [new T.WebGLRenderTarget(4, 4, o), new T.WebGLRenderTarget(4, 4, o)]; this.M = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }); this.flat = new T.ShaderMaterial({ side: T.DoubleSide, depthTest: false, uniforms: { uPsx: ENV.uPsx }, vertexShader: 'uniform vec2 uPsx;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);if(uPsx.x>0.&&p.w>.05)p.xy=floor(p.xy/p.w*uPsx+.5)/uPsx*p.w;gl_Position=p;}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' }); this.uPV = new T.Matrix4(); CLOUD.u.tD.value = this.A.depthTexture;
    const sm = (f, u, x = {}) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 vU;' + f, uniforms: u, depthTest: false, depthWrite: false, ...x });
    this.cloud = sm(GN + GSKY + GCLOUD + `uniform sampler2D tD;uniform mat4 uIV;uniform vec4 uTn;uniform vec3 uCP;uniform float uJ;
     void main(){vec2 n=vU*2.-1.;vec3 d=normalize((uIV*vec4(n.x*uTn.x,n.y*uTn.y,-1.,0.)).xyz);float z=texture2D(tD,vU).r;float vz=uTn.z*uTn.w/(uTn.w-z*(uTn.w-uTn.z));float mx=z>=.99999?60000.:vz*length(vec3(n*uTn.xy,1.));
      float a=(uCl.x-uCP.y)/d.y,b=(uCl.y-uCP.y)/d.y;float t0=max(min(a,b),0.),t1=min(max(a,b),min(mx,42000.));if(abs(d.y)<1e-4){t0=0.;t1=uCP.y>uCl.x&&uCP.y<uCl.y?min(mx,42000.):-1.;}if(t1<=t0){gl_FragColor=vec4(0.);return;}
      float b0=clamp((t1-t0)*.3,.6,26.);float t=t0+h21(gl_FragCoord.xy+uJ*1.618)*max(b0*1.35,t0*.0297),T=1.;vec3 C=vec3(0.);float ds=max(dot(d,uSun),0.),ph=.55+1.1*pow(ds,7.)+.5*pow(ds,40.);vec3 am0=uHor*.42+uZen*.35,am1=uZen*1.15+uHor*.62+uAur*vec3(.003,.012,.008);float ft=-1.;
      for(int i=0;i<68;i++){if(t>t1||T<.015)break;vec3 p=uCP+d*t;float st=max(b0,t*.0205);float k=cld(p,1.-step(9000.,t));if(k>.003){if(ft<0.)ft=t;float l=cld(p+uSun*70.,0.)*70.+cld(p+uSun*190.,0.)*130.;float sh=exp(-l*.0125)*.85+exp(-l*.003)*.15;float h=(p.y-uCl.x)/(uCl.y-uCl.x);vec3 c=uSunC*ph*sh*1.12+mix(am0,am1,h)*.74;vec3 f=uFl-p;c+=uFlC*.55/(1.+dot(f,f)*.00006);vec3 bp=p-uBeamP;float bl=length(bp);c+=uBeamI*vec3(1.,.95,.8)*smoothstep(.99,.9985,dot(bp/bl,uBeamD))*.6;float e=1.-exp(-k*st*.011*uCl.w);C+=T*e*c;T*=1.-e;}t+=k>.003?st:st*1.45;}
      float al=1.-T;if(al>0.){float f=1.-exp(-pow(max(ft,0.)*uFog*.75,1.25));C=mix(C,skyB(normalize(vec3(d.x,abs(d.y)*.5+.012,d.z)))*al,f);}gl_FragColor=vec4(C,al);}`, { ...ENV, ...CLOUD.u });
    // the march is noisy, so remember the last few frames, wherever that bit of sky has moved to since
    this.taa = sm(GSKY + `uniform sampler2D t,h,tD;uniform vec2 s;uniform mat4 uIV,uPV;uniform vec4 uTn,uCl;uniform vec3 uCP;uniform float uK;float lz(vec2 u){float z=texture2D(tD,u).r;return uTn.z*uTn.w/(uTn.w-z*(uTn.w-uTn.z));}
     void main(){vec4 a=texture2D(t,vU),m=vec4(0.),q=vec4(0.);float z=lz(vU),w=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 u=vU+vec2(float(x),float(y))*s;float e=lz(u);if(min(e,z)<2500.&&abs(e-z)>z*.2)continue;vec4 c=texture2D(t,u);m+=c;q+=c*c;w+=1.;}m/=w;vec4 sd=sqrt(max(q/w-m*m,0.));
     vec2 n=vU*2.-1.;vec3 d=normalize((uIV*vec4(n.x*uTn.x,n.y*uTn.y,-1.,0.)).xyz);float g=max(min((uCl.x-uCP.y)/d.y,(uCl.y-uCP.y)/d.y),0.);vec4 p=uPV*vec4(uCP+d*clamp(g,1400.,30000.),1.);vec2 u=z<260.?vU:p.xy/p.w*.5+.5;
     if(uK<.5||p.w<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=m;return;}vec4 o=clamp(texture2D(h,u),m-sd*1.3-.004,m+sd*1.3+.004);gl_FragColor=mix(o,a,.11);}`, { ...ENV, t: uf(null), h: uf(null), tD: CLOUD.u.tD, s: uf(new T.Vector2()), uIV: this.cloud.uniforms.uIV, uPV: uf(this.uPV), uTn: this.cloud.uniforms.uTn, uCl: CLOUD.u.uCl, uCP: this.cloud.uniforms.uCP, uK: uf(0) });
    // clouds are drawn small; lay them back so they stop cleanly at the edges of whatever is in front
    this.over = sm(`uniform sampler2D t,tD;uniform vec2 s;uniform vec4 uTn;float lz(vec2 u){float z=texture2D(tD,u).r;return uTn.z*uTn.w/(uTn.w-z*(uTn.w-uTn.z));}
     void main(){float z=lz(vU);vec2 q=vU/s-.5,i=floor(q),f=q-i;vec4 c=vec4(0.);float w=0.,bd=1e9;vec4 bc=vec4(0.);for(int k=0;k<4;k++){vec2 o=vec2(float(k&1),float(k>>1)),u=(i+o+.5)*s;float e=abs(lz(u)-z)/z;vec4 a=texture2D(t,u);float g=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y)*step(e,.12+smoothstep(1500.,4000.,min(z,lz(u)))*99.);c+=a*g;w+=g;if(e<bd){bd=e;bc=a;}}
     if(w<.02&&bd>.3){for(int x=-2;x<4;x++)for(int y=-2;y<4;y++){vec2 u=(i+vec2(float(x),float(y))+.5)*s;float e=abs(lz(u)-z)/z;if(e<bd){bd=e;bc=texture2D(t,u);}}}gl_FragColor=w<.02?bc:c/w;}`, { t: uf(null), tD: CLOUD.u.tD, s: uf(new T.Vector2()), uTn: this.cloud.uniforms.uTn }, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    this.bright = sm('uniform sampler2D t;uniform vec2 s;uniform float e;void main(){vec3 c=vec3(0);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)c+=min(texture2D(t,vU+vec2(x,y)*s).rgb,vec3(12.));c*=e/9.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,2.2,l),1.);}', { t: uf(null), s: uf(new T.Vector2()), e: uf(1) });
    this.blur = sm('uniform sampler2D t;uniform vec2 s;void main(){vec3 c=texture2D(t,vU).rgb*.196;c+=(texture2D(t,vU+s*1.41).rgb+texture2D(t,vU-s*1.41).rgb)*.297;c+=(texture2D(t,vU+s*3.29).rgb+texture2D(t,vU-s*3.29).rgb)*.095;gl_FragColor=vec4(c*1.02,1.);}', { t: uf(null), s: uf(new T.Vector2()) });
    this.out = sm("\n#define vU0 vU\n" + GN + `uniform sampler2D t,b;uniform vec4 gr;uniform float e,uTm,vig,hurt,air,asp,scope,fade,ct,look,lq,bk;uniform vec3 sp,spc;uniform float dz,wh,film;uniform sampler2D mk,dz_;uniform vec2 ms;uniform float uMk,gn;float by(vec2 p){p=mod(floor(p),4.);float x=p.x,y=p.y;float a=mod(x,2.),b=mod(y,2.),c=floor(x*.5),d=floor(y*.5);float q=mod(a+b,2.)*2.+b,r=mod(c+d,2.)*2.+d;return (q*4.+r+.5)/16.;}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
     void main(){vec2 vU_=film>.5?vU0+vec2(.0009,.0016)*(vec2(h21(vec2(floor(uTm*18.),1.)),h21(vec2(floor(uTm*18.),2.)))-.5):vU0;vec3 T0=texture2D(t,vU_).rgb;if(dz>.01){float a=uTm*1.7;vec2 o=vec2(cos(a),sin(a*1.3)*.6)*.0085*dz*(1.+.4*sin(uTm*5.)),w=vec2(sin(vU_.y*9.+uTm*2.6),cos(vU_.x*8.+uTm*2.1))*.007*dz;vec2 u=vU_+w;vec3 A=texture2D(t,clamp(u+o,.001,.999)).rgb,B=texture2D(t,clamp(u-o,.001,.999)).rgb,D=texture2D(t,clamp(u,.001,.999)).rgb;vec3 G=(A+B+D)/3.;G=mix(G,vec3(A.r,D.g,B.b),.22);T0=mix(D,G,min(1.,dz*1.4));}vec3 c=T0*e+texture2D(b,vU_).rgb*bk;if(sp.z>.01){vec2 dl=(sp.xy-vU_)/18.;vec2 u=vU_+dl*h21(gl_FragCoord.xy);float g=0.,w=1.;for(int i=0;i<16;i++){vec3 s=texture2D(b,clamp(u,.002,.998)).rgb;g+=min(max(s.r,max(s.g,s.b)),2.5)*w;w*=.93;u+=dl;}vec2 q=(vU_-sp.xy)*vec2(asp,1.);c+=spc*sp.z*(g*.034+.03*exp(-dot(q,q)*5.));}c=aces(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.06*gr.a-air*.5);c=mix(c,c*c*(3.-2.*c),ct)*mix(gr.rgb,vec3(1.),l*.6);vec2 q=(vU_-.5)*vec2(mix(1.,asp,scope),1.);float r=length(q);c*=1.-vig*smoothstep(.35,.95,r)-air*smoothstep(.12,.6,r);
     if(scope>.5){float R=.485;c*=smoothstep(R,R-.012,r);c*=1.-.35*smoothstep(R-.13,R,r);c=mix(c,c*vec3(.95,1.02,.97),.7);}c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(1.04,1.,.94),dz*.45);c*=1.-dz*(.55+.2*sin(uTm*5.2))*smoothstep(.22,.85,r);c=mix(c,vec3(1.,.95,.84),min(wh,.92));c.r+=hurt*smoothstep(.25,.9,r)*.3;c.gb*=1.-hurt*smoothstep(.25,.9,r)*.55;c+=(h21(gl_FragCoord.xy+fract(uTm)*311.)-.5)*gn*.10;if(uMk>.5){float me=texture2D(mk,vU_).r,mx=me,mn=me;for(int i=0;i<8;i++){float a=float(i)*.7854;float q=texture2D(mk,vU_+vec2(cos(a),sin(a))*ms*1.45).r;mx=max(mx,q);mn=min(mn,q);}float oc=step(texture2D(dz_,vU_).r,.99995);c=mix(c,vec3(1.,.80,.42),((mx-mn)*(1.-me)*.95+me*.10)*oc);}if(look>.5){float m=dot(c,vec3(.3,.6,.1));c=clamp(mix(vec3(m),c,1.18),0.,1.);c=mix(c,c*c*(3.-2.*c),.22);c=floor(c*lq+by(gl_FragCoord.xy))/lq;}if(film>.5){float fr=floor(uTm*18.),l=dot(c,vec3(.24,.64,.12));l=smoothstep(.03,.90,l*(1.04+.07*h21(vec2(fr,3.))));l=mix(l,l*l*(3.-2.*l),.45);vec2 g=floor(gl_FragCoord.xy/1.6);l+=(h21(g+fract(fr*.37)*vec2(91.,57.))-.5)*.17*(1.-.5*l);
      for(int i=0;i<3;i++){float k=float(i),sx=h21(vec2(floor(uTm*(1.1+k*.7)),k*7.+1.)),on=step(.62,h21(vec2(floor(uTm*(2.3+k)),k+5.)));l+=on*.20*smoothstep(.0011,.0,abs(vU_.x-sx-.002*sin(vU_.y*7.+k)))*(.4+.6*vn(vec2(vU_.y*22.,fr)));}
      vec2 dp=vec2(h21(vec2(fr,11.)),h21(vec2(fr,13.)));float dr=length((vU_-dp)*vec2(asp,1.)+.006*vec2(vn(vU_*90.),vn(vU_*70.)));l-=step(.72,h21(vec2(fr,17.)))*.6*smoothstep(.013,.006,dr);l*=1.-.62*smoothstep(.38,.92,r);l*=.94+.06*sin(uTm*47.);c=mix(vec3(.050,.042,.036),vec3(.97,.925,.82),clamp(l,0.,1.));}
     gl_FragColor=vec4(c*fade,1.);}`, { t: uf(null), b: uf(null), e: uf(1), uTm: uf(0), vig: uf(.45), hurt: uf(0), air: uf(0), asp: uf(1.7), scope: uf(0), fade: uf(1), gr: uf(new T.Vector4(1, 1, 1, 1)), ct: uf(0), look: uf(0), lq: uf(31), bk: uf(.55), dz: uf(0), wh: uf(0), film: uf(0), mk: uf(null), dz_: uf(null), ms: uf(new T.Vector2()), uMk: uf(0), gn: uf(.2), sp: uf(V(0, 0, 0)), spc: uf(V()) }); this.u = this.out.uniforms;
  },
  size(w, h) { const sm = OPT.px > 72 ? 1 : 4; if (this.A.samples !== sm) { this.A.dispose(); this.A.samples = sm; } this.A.setSize(w, h); { const q = OPT.wb > 0 ? lerp(1.15, .30, Math.pow(OPT.wb / 100, .6)) : 0; ENV.uPsx.value.set(w * q, h * q); } this.u.lq.value = Math.round(46 - 34 * Math.pow(OPT.cq / 100, .75)); this.u.bk.value = [.55, 1.05, .6, .95, .85][OPT.look | 0]; const a = w >> 2, b = h >> 2; this.M.setSize(w, h); this.B.setSize(a, b); this.C.setSize(a, b); const k = OPT.px > 0 ? 1.35 : OPT.gfx > 0 ? 2 : 3; this.K.setSize(w / k | 0, h / k | 0); for (const q of this.H) q.setSize(w / k | 0, h / k | 0); this.taa.uniforms.uK.value = 0; this.u.asp.value = w / h; this.w = w; this.h = h; this.occ.uRs.value.set(w, h); },
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); },
  // o: world scene, world camera, cabin scene (or null), cabin camera, exposure
  render(o) { const r = this.r; r.setRenderTarget(this.A); r.setClearColor(0, 1); r.clear(); const c = o.cam; if (o.out) { r.render(o.out, c); if (!o.noCloud) { const u = this.cloud.uniforms, t = Math.tan(c.fov * DEG / 2); u.uIV.value.copy(c.matrixWorld); u.uTn.value.set(t * c.aspect, t, c.near, c.far); u.uCP.value.setFromMatrixPosition(c.matrixWorld); u.uJ.value = (this.fr = (this.fr || 0) + 1) % 64; this.pass(this.cloud, this.K); const A = this.taa.uniforms, H = this.H; A.t.value = this.K.texture; A.h.value = H[1].texture; A.s.value.set(1 / this.K.width, 1 / this.K.height); this.pass(this.taa, H[0]); H.reverse(); A.uK.value = 1; this.uPV.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.over.uniforms.t.value = H[1].texture; this.over.uniforms.s.value.set(1 / this.K.width, 1 / this.K.height); this.pass(this.over, this.A); } this.occ.uKA.value = this.H[1].texture; r.setRenderTarget(this.A); c.layers.set(1); r.render(o.out, c); c.layers.set(0); } if (o.ins) { r.setRenderTarget(this.A); r.clearDepth(); r.render(o.ins, o.icam); }
    { const n = o.ins && SPOT.mask(); this.u.uMk.value = n ? 1 : 0; if (n) { r.setRenderTarget(this.M); r.setClearColor(0, 0); r.clear(); OUT.overrideMaterial = this.flat; c.layers.set(3); r.render(OUT, c); c.layers.set(0); OUT.overrideMaterial = null; r.setClearColor(0, 1); this.u.mk.value = this.M.texture; this.u.dz_.value = this.A.depthTexture; this.u.ms.value.set(1 / this.w, 1 / this.h); } }
    const w = this.w >> 2, h = this.h >> 2; this.bright.uniforms.t.value = this.A.texture; this.bright.uniforms.s.value.set(1 / this.w, 1 / this.h); this.bright.uniforms.e.value = o.exp; this.pass(this.bright, this.B); for (const k of [1, 2.4]) { this.blur.uniforms.t.value = this.B.texture; this.blur.uniforms.s.value.set(k / w, 0); this.pass(this.blur, this.C); this.blur.uniforms.t.value = this.C.texture; this.blur.uniforms.s.value.set(0, k / h); this.pass(this.blur, this.B); } this.u.t.value = this.A.texture; this.u.b.value = this.B.texture; this.u.e.value = o.exp; this.u.uTm.value = (SEA.real || 0) % 1000; this.pass(this.out, null); }
};
