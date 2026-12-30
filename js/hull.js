// Twenty-Five - the shell of the Fortress: baked light with a fourth channel for whatever comes in through the windows.
'use strict';
// the waist guns are not quite opposite each other: right a little forward, left a little aft, so the two men are not back to back
const BWZ = s => 5 - s * .18;
// Floors are not level in a Fortress: the nose is low, the flight deck is high, everything behind it is one long corridor.
const FL = -.72, FLN = -.92, FLC = -.05, EYE = 1.6;
const COMP = [{ n: 'Nose', z0: -8.1, z1: -6.5 }, { n: 'Flight deck', z0: -6.5, z1: -3.5 }, { n: 'Bomb bay', z0: -3.5, z1: -.9 }, { n: 'Radio room', z0: -.9, z1: 1.7 }, { n: 'Waist', z0: 1.7, z1: 7.2 }, { n: 'Tail', z0: 7.2, z1: 12.95 }], NC = 6;
const BZ = 3.0; // where the ball turret hangs
const compAt = z => { for (let i = 0; i < NC; i++) if (z < COMP[i].z1) return i; return NC - 1; };
const flo = z => z < -6.5 ? FLN : z < -3.5 ? FLC : FL;
const tab = A => z => { for (let i = 1; i < A.length; i++) if (z <= A[i][0]) { const a = A[i - 1], b = A[i]; return lerp(a[1], b[1], clamp((z - a[0]) / (b[0] - a[0]))); } return A[A.length - 1][1]; };
const hrx = tab([[-8.1, .86], [-7.4, .99], [-6.5, 1.09], [-5.6, 1.19], [-4, 1.25], [2.5, 1.25], [5.5, 1.2], [7.2, 1.08], [9.4, .84], [11.5, .62], [13.0, .52], [13.9, .46]]); // radius
const hcx = tab([[-8.1, -.19], [-7.4, -.12], [-6.5, -.06], [-5.6, 0], [6, 0], [9.4, .13], [13.9, .44]]); // height of the centre line
// She is roomier inside than out from the radio room back. The outside has to look right; the inside has to let two men in sheepskin past each other.
const hr = tab([[-8.1, .86], [-7.4, .99], [-6.5, 1.09], [-5.6, 1.19], [-4, 1.25], [-.9, 1.25], [-.899, 1.52], [1.7, 1.56], [6.5, 1.54], [7.2, 1.48], [9.5, 1.36], [11.2, 1.20], [12.95, 1.06]]);
const hc = tab([[-8.1, -.19], [-7.4, -.12], [-6.5, -.06], [-5.6, 0], [7.2, 0], [12.95, .12]]);
// the flight deck roof, half a cross-section from the shoulder up, for z between the windscreen and the bomb bay
const CZ0 = -6.02, CZ1 = -3.5, cpro = z => { const k = smooth(-4.75, -2, z) * .9, w = 1 - .06 * smooth(-4.8, -3.5, z); return [[.985 * w, .66], [.935 * w, .98 - k * .05], [.80 * w, 1.50 - k * .22], [.48 * w, 1.80 - k * .36], [0, 1.88 - k * .40]]; };
const inHump = (x, y, z) => { if (z < CZ0 || y < .66) return false; const P = cpro(z); x = Math.abs(x); for (let i = 1; i < P.length; i++) if (y <= P[i][1]) return x < lerp(P[i - 1][0], P[i][0], (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1])); return false; };
// window openings: side, z0, z1, y0, y1
const WIN = []; for (const s of [-1, 1]) { WIN.push([s, -7.93, -7.55, -.02, .36], [s, -7.2, -6.84, .02, .40], [s, BWZ(s) - .5, BWZ(s) + .5, -.06, .74], [s, 8.25, 8.6, .16, .46]); WIN.push(s < 0 ? [s, .1, .6, .14, .54] : [s, .95, 1.4, .14, .54]); }
const inWin = (x, y, z) => WIN.some(w => Math.sign(x) === w[0] && z > w[1] && z < w[2] && y > w[3] && y < w[4]);
const inHatch = (x, y, z) => y > 0 && Math.abs(x) < .40 && z > .35 && z < 1.35;      // the open roof over the radio room
const BAY = [-3.35, -1.05], BAYA = 146 * DEG, inBay = (a, z) => z > BAY[0] && z < BAY[1] && Math.abs(a) > BAYA; // bomb doors
const SMOF = `uniform float uSd[16],uSg;uniform vec3 uSw;
float sd1(float z){float q=clamp((z+10.5)/1.7,0.,14.99);int c=int(q);float f=q-float(c),a=0.,b=0.;for(int i=0;i<16;i++){if(i==c)a=uSd[i];if(i==c+1)b=uSd[i];}return mix(a,b,smoothstep(0.,1.,f));}
float smo(vec3 p,vec3 cam,float t){vec3 d=p-cam;float L=length(d),s=0.;for(int i=0;i<4;i++){vec3 q=cam+d*(float(i)+.5)/4.;float n=vn(q.zy*1.3+vec2(t*.16,-t*.10)+q.x)*.6+vn(q.xz*2.7-vec2(t*.12,t*.2)+q.y*1.9)*.4;vec2 w=q.xz-uSw.xz;float hole=1.-.62*exp(-dot(w,w)*1.5);s+=sd1(q.z)*smoothstep(-1.15,1.05,q.y+.25)*(.25+1.5*n)*hole;}float fo=1.-exp(-s*.25*min(L,6.)*.95);return min(.80,mix(fo,floor(fo*7.+.5)/7.,.45));}
`;
const IU = { uFl: uf([0, 1, 2].map(() => new T.Vector4())), uCut: uf(99), uGap: uf(new T.Vector4(0, 0, 0, 0)), uSd: uf(new Float32Array(16)), uSw: uf(V(0, -9, 0)), uSg: uf(0), uT: ENV.uT, uPsx: ENV.uPsx, uLamp: uf(new Float32Array(NC).fill(1)), uRedL: uf(new Float32Array(NC)), uSk: uf(V()), uTP: uf(V()), uTD: uf(V(0, 0, -1)), uTI: uf(0), uCold: uf(0), uHo: uf(Array.from({ length: 16 }, () => new T.Vector4(0, 0, 0, 0))), uHe: uf(Array.from({ length: 16 }, () => new T.Vector4())), uHt: uf(new Float32Array(16)), uNh: uf(0), uTn: uf(V(1, 1, 1)), uSL: uf(V(0, 1, 0)), uSC: uf(V()), uWn: uf(Array.from({ length: 12 }, () => new T.Vector4())), uWx: uf(new Float32Array(12)) };
const WID = z => z < -6.5 ? 0 : z < -4.5 ? .06 * clamp((-4.5 - z) / .25) * clamp((z + 6.5) / .02 + 1) : z > -.935 ? .13 * clamp((11.25 - z) / .9) : 0;
const WX = (x, z) => { const w = WID(z); if (!w) return x; const a = Math.abs(x), t = z < 0 && z < -1 ? clamp(a / .2) : (() => { const k = clamp(1 - Math.abs(z - 3.0) / .8 + .35), lo = lerp(.30, .54, clamp(k)), hi = lerp(.42, .68, clamp(k)); return clamp((a - lo) / (hi - lo)); })(); return x + Math.sign(x) * w * t; };
// the nose, pulled out by a good metre between the navigator and the bombardier; UZ goes back the other way
const NOSE = 1.3, WZ = z => z > -7.25 ? z : z < -7.35 ? z - NOSE : z - NOSE * (-7.25 - z) / .10, UZ = z => z > -7.25 ? z : z < -7.35 - NOSE ? z + NOSE : -7.25 - (-7.25 - z) / (NOSE + .10) * .10;
const widen = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, WX(p.getX(i), p.getZ(i))); p.setZ(i, WZ(p.getZ(i))); } p.needsUpdate = true; return g; };
const INMAT_V = `attribute vec4 aMat,aBake;attribute vec3 color;attribute vec2 aCz;uniform float uLamp[${NC}],uRedL[${NC}];varying vec3 vN,vC,vW;varying vec4 vB,vM;varying vec3 vL;
#ifdef MAP
varying vec2 vUv;
#endif
uniform vec4 uGap;uniform vec2 uPsx;vec4 snap(vec4 p){if(uPsx.x>0.&&p.w>.05)p.xy=floor(p.xy/p.w*uPsx+.5)/uPsx*p.w;return p;}void main(){int i=int(aCz.x+.5);vL=vec3(uLamp[i],uRedL[i],aCz.y);vN=normalize(mat3(modelMatrix)*normal);vC=color;vM=aMat;vB=aBake;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;if(uGap.y>0.&&w.z>uGap.x)w.xy+=uGap.zw*(w.z-uGap.x);
#ifdef MAP
vUv=uv;
#endif
gl_Position=snap(projectionMatrix*viewMatrix*w);}`;
const INMAT_F = GN + `uniform vec4 uFl[3];uniform vec4 uGap;uniform float uCut,uT,uTI,uCold;uniform vec3 uTP,uTD,uSk;varying vec3 vN,vC,vW;varying vec4 vB,vM;varying vec3 vL;uniform vec4 uHo[16],uHe[16],uWn[12];uniform float uHt[16],uNh,uWx[12];uniform vec3 uTn;uniform vec3 uSL,uSC;
#ifdef MAP
uniform sampler2D map;varying vec2 vUv;
#endif
uniform float uSd[16],uSg;uniform vec3 uSw;
float sd1(float z){float q=clamp((z+10.5)/1.7,0.,14.99);int c=int(q);float f=q-float(c),a=0.,b=0.;for(int i=0;i<16;i++){if(i==c)a=uSd[i];if(i==c+1)b=uSd[i];}return mix(a,b,smoothstep(0.,1.,f));}
float smo(vec3 p,vec3 cam,float t){vec3 d=p-cam;float L=length(d),s=0.;for(int i=0;i<4;i++){vec3 q=cam+d*(float(i)+.5)/4.;float n=vn(q.zy*1.3+vec2(t*.16,-t*.10)+q.x)*.6+vn(q.xz*2.7-vec2(t*.12,t*.2)+q.y*1.9)*.4;vec2 w=q.xz-uSw.xz;float hole=1.-.62*exp(-dot(w,w)*1.5);s+=sd1(q.z)*smoothstep(-1.15,1.05,q.y+.25)*(.25+1.5*n)*hole;}float fo=1.-exp(-s*.25*min(L,6.)*.95);return min(.80,mix(fo,floor(fo*7.+.5)/7.,.45));}
float box1(float v,float a,float b){return smoothstep(a-.012,a+.02,v)*smoothstep(b+.012,b-.02,v);}
float sunin(vec3 p){vec3 d=uSL;float s=0.;for(int i=0;i<12;i++){if(uWx[i]*d.x<=0.)continue;float t=(uWx[i]-p.x)/d.x;if(t<=.02)continue;vec3 q=p+d*t;s=max(s,box1(q.z,uWn[i].x,uWn[i].y)*box1(q.y,uWn[i].z,uWn[i].w));}
if(p.z<-6.45&&d.z<-.02){vec3 q=p+d*((-9.4-p.z)/d.z);s=max(s,smoothstep(.80,.74,length(q.xy+vec2(0.,.19))));}
return s;}
void main(){float sc_=1.;if(uGap.y>0.){float an=atan(vW.x,vW.y),gz=uGap.x+.24*sin(an*5.3)+.12*sin(an*17.+1.)+.18*(vn(vW.xy*6.)-.5),q=abs(vW.z-gz),w=uGap.y*(1.+.5*sin(an*3.+1.));bool kp=vW.y<-.64&&abs(vW.x)<.46||abs(an-2.05)<.10||abs(an+1.72)<.07;if(!kp){if(q<w)discard;sc_*=mix(.16,1.,smoothstep(w,w+.42,q));}else sc_*=mix(.45,1.,smoothstep(w,w+.5,q));}if(vW.z>uCut-1.4){float an=atan(vW.x,vW.y),ce=uCut+.28*sin(an*5.3)+.16*sin(an*17.+1.)+.22*(vn(vW.xy*6.)-.5);if(vW.z>ce)discard;sc_*=mix(.12,1.,smoothstep(0.,.7,ce-vW.z));}if(vM.w<1.5||abs(vM.w-7.)<.4)for(int i=0;i<16;i++){if(float(i)>=uNh)break;float r=uHo[i].w;vec3 hq=vW-uHo[i].xyz;hq-=uHe[i].xyz*dot(hq,uHe[i].xyz)*uHe[i].w;float d=length(hq);if(d<r*2.6){float ha=atan(hq.y,hq.z)*(5.+floor(uHt[i]*4.))*.5+float(i)*1.7;float j=r*(.72+.55*vn(vW.yz*34.+float(i)*7.+vW.x*21.)+uHt[i]*(.62*pow(abs(cos(ha)),2.5)-.20));if(d<j)discard;sc_*=mix(.22,1.,smoothstep(j,r*2.4,d));}}vec3 SK=uSk*mix(.26,1.,smoothstep(-6.8,-6.3,vW.z));vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;if(vM.w<.5&&vW.z<-6.44&&cameraPosition.z>-6.5&&cameraPosition.y>.5&&length(vW.xy)>.18&&dot(vN,cameraPosition-vW)<0.){vec3 o=-normalize(vN);vec2 g=vec2(vW.z,atan(vW.x,vW.y)*1.1);vec2 f=abs(fract(g/vec2(.62,.55)+vec2(.3,.5))-.5)*vec2(.62,.55);float ed=.275-max(f.x-.035,f.y);float w=.80+.30*vn(g*vec2(3.,9.))*vn(g*vec2(19.,5.)+3.);w*=1.-.45*smoothstep(.010,.002,ed);w*=1.-.22*smoothstep(.0085,.006,length(vec2(ed-.022,(fract(vW.z/.05)-.5)*.05)));vec3 oc=vec3(.040,.047,.026)*w;vec3 e=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(o,e),0.),4.);vec3 k=oc*(uSk*(.55+.45*o.y)*.95+uSC*max(dot(o,uSL),0.)*2.2)+uSk*fr*.10+uSC*pow(max(dot(o,normalize(e+uSL)),0.),18.)*.05;gl_FragColor=vec4(k*sc_,1.);return;}vec3 a=abs(n);vec2 q=a.x>.6?vW.zy:a.y>.6?vW.xz:vW.xy;vec3 b=vC;float gl=vM.x,ao=vB.z;
#ifdef MAP
vec4 tx=texture2D(map,vUv);if(tx.a<.35)discard;b*=tx.rgb*tx.rgb;
#else
if(vM.w<.5)b*=uTn;
if(vM.w<.5){float s=vn(q*vec2(11.,1.6))*.5+vn(q*vec2(2.,.6)+4.)*.5;b*=.82+.28*s;float rr=length(vW.xy),ra=rr>.01?dot(vW.xy,normalize(vN).xy)/rr:0.;bool hu=gl<.45&&vM.y<.1&&rr>.72&&ra<-.72,bk=gl<.45&&vM.y<.1&&a.z>.9;
if(hu)n=normalize(vN);if(hu||bk){vec2 g=hu?vec2(vW.z,atan(vW.x,-vW.y)*1.35):vW.xy;vec2 pz=hu?vec2(.72,.62):vec2(.58,.54);g+=vec2(.11,.07);vec2 c=g/pz;c.y+=hu?0.:.5;vec2 id=floor(c),f=fract(c),e=min(f,1.-f)*pz;float ed=min(e.x,e.y);
 float pn=h21(id+3.7);b*=.86+.24*pn;b=mix(b,b*vec3(1.08,1.02,.84),step(.6,fract(pn*7.3))*.6);
 float seam=smoothstep(.0075,.0025,ed),lip=smoothstep(.016,.010,ed)*(1.-seam);b*=1.-.62*seam;b*=1.+.22*lip;
 vec2 rv=e.x<e.y?vec2(e.x-.030,(fract(g.y/.062)-.5)*.062):vec2(e.y-.030,(fract(g.x/.062)-.5)*.062);float rd=length(rv);float rm=smoothstep(.0092,.0070,rd);b=mix(b,b*1.35+.012,rm*.8);b*=1.-.45*smoothstep(.0135,.0095,rd)*(1.-rm);n=normalize(n+vec3(rv.y,-rv.x,rv.x)*rm*28.);
 vec2 st=vec2((f.x-.5)*2.,(f.y-.5)*2.);float rim=max(abs(st.x),abs(st.y));float dn=smoothstep(.0,1.,rim);n=normalize(n+vec3(0.,st.y,st.x)*.10*dn);
 float gr=vn(vec2(g.x*2.2,g.y*.9)+5.)*.6+vn(g*7.)*.4;b*=.80+.36*gr;float dr=vn(vec2(g.x*26.,g.y*1.6))*vn(vec2(g.x*5.,g.y*.7));b=mix(b,b*vec3(.52,.46,.38),smoothstep(.34,.62,dr)*.55);
 float wr=smoothstep(.79,.92,vn(g*vec2(23.,27.))*.55+vn(g*vec2(71.,63.))*.45+.10*smoothstep(.05,.0,ed));b=mix(b,vec3(.30,.31,.30),wr*.30);gl=mix(gl,.75,wr*.6);b=mix(b,b*vec3(.50,.44,.36),smoothstep(.25,-.55,vW.y-(vW.z<-3.5?.55:0.))*.45);}
else{float ch=vn(q*23.)*.55+vn(q*61.)*.45;float k=smoothstep(.93,.98,ch+(1.-ao)*.05-vM.y*.3);b=mix(b,vec3(.27,.28,.27),k*.5);}b=mix(b,b*vec3(.6,.52,.42),smoothstep(.5,.95,1.-ao)*.4);}
else if(vM.w<1.5){float g=vn(vec2(q.y*38.,q.x*1.7+vn(q*3.)*1.4))*.6+vn(vec2(q.y*90.,q.x*4.))*.4;b*=.62+.62*g;}
else if(vM.w<2.5){b*=.8+.3*vn(q*70.)+.12*(vn(q*9.)-.5);}
else if(vM.w<3.5){vec2 g=q*13.;vec2 c=vec2(g.x+g.y,g.x-g.y);vec2 f=abs(fract(c)-.5);float e=step(.41,max(f.x,f.y))*step(min(f.x,f.y),.32);b*=.84+.35*e*step(.6,a.y)+.3*(vn(q*4.)-.5);}
else if(vM.w>9.5){vec2 g=q*vec2(62.,40.);g.y+=abs(fract(g.x)-.5)*.9;float r=abs(fract(g.y)-.5);b*=.66+.62*smoothstep(.42,.12,r)+.14*(vn(q*30.)-.5);}
else if(vM.w>8.5){vec2 g=vW.xz*vec2(7.,7.);vec2 c=floor(g*4.)/4.;vec2 f=abs(fract(c)-.5);float d=f.x+f.y;vec3 cr=vec3(.62,.50,.30),dk=b*.34;b=mix(b,cr,step(d,.20));b=mix(b,dk,step(.44,d)*step(d,.56));b=mix(b,cr*.8,step(.93,d));b*=.80+.28*vn(q*120.)+.16*(vn(q*6.)-.5);b*=.90+.14*step(.5,fract(vW.z*55.));}
else if(vM.w>7.5){vec2 g=q*7.5;vec2 f=fract(g);float s1=step(.30,f.x)*step(f.x,.62),s2=step(.30,f.y)*step(f.y,.62);vec3 dk=b*vec3(.26,.24,.30);b=mix(b,dk,(s1+s2)*.42);float ln=step(abs(f.x-.86),.028)+step(abs(f.y-.86),.028);b=mix(b,vec3(.62,.52,.32),min(ln,1.)*.62);b*=.84+.16*step(.5,fract((q.x+q.y)*95.))+.20*(vn(q*9.)-.5);}
else if(vM.w>6.5){float rr=length(vW.xy);vec2 g=vec2(vW.z,atan(vW.x,vW.y)*rr);vec2 c=vec2(g.x+g.y,g.x-g.y)*7.2;vec2 f=fract(c)-.5;vec2 e=.5-abs(f);float ed=min(e.x,e.y),pf=smoothstep(0.,.34,ed);n=normalize(vN);vec3 tz=vec3(0.,0.,1.),ta=normalize(cross(tz,n));vec2 gd=vec2(f.x+f.y,f.x-f.y)*(1.-pf*.55);n=normalize(n+(tz*gd.x-ta*gd.y)*.62+(vn(g*26.)-.5)*.10*ta);b*=.60+.44*pf;float st=smoothstep(.045,.02,ed)*step(.45,fract((abs(f.x)>abs(f.y)?c.y:c.x)*5.));b=mix(b,b*1.9+.02,st*.30);b*=.82+.30*vn(g*2.6+4.);b*=.90+.18*vn(g*90.);b=mix(b,b*vec3(.58,.50,.42),smoothstep(.52,.80,vn(g*1.7+9.)*vn(g*vec2(5.,2.)))*.7);}
else if(vM.w>5.5){vec2 g=fract(q*vec2(9.,9.))-.5;float d=abs(g.x)+abs(g.y);b*=.72+.5*step(d,.28)*vec3(1.3,1.05,.7)+.25*(vn(q*60.)-.5);}
n=normalize(n+(vec3(vn(q*48.),vn(q*48.+9.),vn(q*48.+17.))-.5)*.08*(1.2-gl));
#endif
vec3 WH=vec3(1.,.80,.54),RD=vec3(1.,.075,.035);vec3 L=WH*vL.x*vB.x+RD*vL.y*vB.y+SK*vB.w+vec3(.006,.008,.011)*ao;
vec3 vd=normalize(cameraPosition-vW),lp=vec3(0.,1.15,vL.z)-vW;vec3 h=normalize(normalize(lp)+vd);float sp=pow(max(dot(n,h),0.),8.+gl*gl*90.)*gl*(.5+vM.y);vec3 sc=mix(vec3(1.),b*2.2+.1,vM.y);
vec3 c=b*L*(1.-vM.y*.35)+sc*sp*(WH*vL.x*vB.x+RD*vL.y*vB.y)*1.4;c+=sc*SK*vB.w*pow(1.-clamp(dot(n,vd),0.,1.),3.)*gl*.5;
vec3 tl=vW-uTP;float td=length(tl);tl/=td;float cone=smoothstep(.86,.97,dot(tl,uTD));float tn=max(dot(n,-tl),0.);c+=(b*tn+sc*pow(max(dot(n,normalize(vd-tl)),0.),30.)*gl*.6)*vec3(1.,.9,.72)*uTI*cone*(.45+.55*ao)/(.5+td*td*.35);
vec3 fw=vec3(0.);for(int i=0;i<3;i++){if(uFl[i].w<=0.)continue;vec3 fl=uFl[i].xyz-vW;float fd=dot(fl,fl);vec3 fn_=fl/sqrt(fd+.001);float at=uFl[i].w/(.5+fd*.9);fw+=vec3(1.,.40,.09)*at;c+=vec3(1.,.40,.09)*at*(b*(max(dot(n,fn_),0.)*2.4+.25)+sc*pow(max(dot(n,normalize(vd+fn_)),0.),22.)*gl*1.2);}float sn=dot(n,uSL);if(sn>0.)c+=(b*sn*1.9+sc*pow(max(dot(n,normalize(vd+uSL)),0.),24.)*gl*.8)*uSC*sunin(vW+n*.012);c*=sc_;if(vM.z>2.5)c+=vC*(vM.z>3.5?0.:1.);else if(vM.z>1.5)c+=RD*vL.y*7.;else if(vM.z>.5)c+=WH*vL.x*6.;float fg=smo(vW,cameraPosition,uT);if(fg>.003){vec3 sm=(WH*(.05+vL.x*.16)+RD*vL.y*.10+uSk*.30)*mix(.34,1.05,uSg)*(.75+.5*vn(vW.zy*1.7+uT*.1))+min(fw,vec3(1.4))*.16;c=mix(c,sm,fg);}gl_FragColor=vec4(c,1.);}`;
const INMAT = new T.ShaderMaterial({ uniforms: IU, vertexShader: INMAT_V, fragmentShader: INMAT_F, side: T.DoubleSide });
M.carpet = [.02, 0, 0, 6]; M.leather = [.55, 0, 0, 0];

const VOX = { X0: -2, Y0: -1.7, Z0: -10.7, nx: 50, ny: 52, nz: 301, i: 12.5, g: null, L: [], init() { this.g = new Uint8Array(this.nx * this.ny * this.nz); }, at(x, y, z) { const a = (x - this.X0) * this.i | 0, b = (y - this.Y0) * this.i | 0, c = (z - this.Z0) * this.i | 0; return a < 0 || b < 0 || c < 0 || a >= this.nx || b >= this.ny || c >= this.nz ? 0 : this.g[(c * this.ny + b) * this.nx + a]; },
  mark(g) { const p = g.attributes.position.array, q = this.i; for (let t = 0; t < p.length; t += 9) { const ax = p[t], ay = p[t + 1], az = p[t + 2], bx = p[t + 3] - ax, by = p[t + 4] - ay, bz = p[t + 5] - az, cx = p[t + 6] - ax, cy = p[t + 7] - ay, cz = p[t + 8] - az, n = Math.ceil(Math.max(Math.hypot(bx, by, bz), Math.hypot(cx, cy, cz)) / .07) || 1; if (n > 46) continue; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, x = (ax + bx * u + cx * v - this.X0) * q | 0, y = (ay + by * u + cy * v - this.Y0) * q | 0, z = (az + bz * u + cz * v - this.Z0) * q | 0; if (x >= 0 && y >= 0 && z >= 0 && x < this.nx && y < this.ny && z < this.nz) this.g[(z * this.ny + y) * this.nx + x] = 1; } } },
  dirs: Array.from({ length: 14 }, (_, i) => { const y = 1 - (i + .5) / 14 * .93, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; }),
  bake(g, mw) {
    const P = g.attributes.position, N = g.attributes.normal, n = P.count, B = new Float32Array(n * 4), C = new Float32Array(n * 2), p = V(), q = V(), nm = mw && new T.Matrix3().getNormalMatrix(mw);
    for (let i = 0; i < n; i++) {
      p.fromBufferAttribute(P, i); q.fromBufferAttribute(N, i); if (mw) { p.applyMatrix4(mw); q.applyMatrix3(nm).normalize(); } let of = .125; while (of < .34 && this.at(p.x + q.x * of, p.y + q.y * of, p.z + q.z * of)) of += .07; const c = compAt(p.z), ox = p.x + q.x * of, oy = p.y + q.y * of, oz = p.z + q.z * of, sk = this.at(ox, oy, oz) ? .26 : 0; let tx = Math.abs(q.y) > .9 ? 1 : 0, ty = Math.abs(q.y) > .9 ? 0 : 1; let ux = ty * q.z, uy = -tx * q.z, uz = tx * q.y - ty * q.x; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul; const wx = q.y * uz - q.z * uy, wy = q.z * ux - q.x * uz, wz = q.x * uy - q.y * ux;
      let oc = 0; for (const d of this.dirs) { const dx = ux * d[0] + q.x * d[1] + wx * d[2], dy = uy * d[0] + q.y * d[1] + wy * d[2], dz = uz * d[0] + q.z * d[1] + wz * d[2]; for (let t = .03 + sk; t < .8; t += .09) if (this.at(ox + dx * t, oy + dy * t, oz + dz * t)) { oc += 1 - t * .95; break; } } const ao = .16 + .84 * clamp(1 - oc / 14 * 1.05);
      let w = 0, rd = 0, wi = 0, bz = 0, bd = 9; for (const l of this.L) { const dz0 = Math.abs(l.z - p.z); if (l.k < 2 && l.c !== c || l.k === 2 && dz0 > 3.2) continue; const lx = l.x - ox, ly = l.y - oy, lz = l.z - oz, d = Math.hypot(lx, ly, lz); if (!l.k && Math.abs(lz) < bd) { bd = Math.abs(lz); bz = l.z; } if (d > 4.6) continue; const dt = (lx * q.x + ly * q.y + lz * q.z) / d; if (dt < -.1) continue; let v = 0; for (let k = 0; k < 4; k++) { const of = .12 + k * .1, sx = p.x + q.x * of, sy = p.y + q.y * of, sz = p.z + q.z * of, mx = l.x - sx, my = l.y - sy, mz = l.z - sz, dd = Math.hypot(mx, my, mz); let ok = 1; for (let t = this.at(sx, sy, sz) ? .26 : .04; t < dd - .24; t += .09) if (this.at(sx + mx / dd * t, sy + my / dd * t, sz + mz / dd * t)) { ok = 0; break; } v += ok * .25; } if (!v) continue; const e = (dt * .9 + .1) / (.4 + d * d * .75) * l.i * v; if (l.k === 2) wi += e * clamp(-(lx * l.nx + ly * l.ny + lz * l.nz) / d * 1.4); else if (l.k) rd += e; else w += e; }
      B[i * 4] = w + ao * .14; B[i * 4 + 1] = rd + ao * .12; B[i * 4 + 2] = ao; B[i * 4 + 3] = wi + ao * .05; C[i * 2] = c; C[i * 2 + 1] = bz;
    } g.setAttribute('aBake', new T.BufferAttribute(B, 4)); g.setAttribute('aCz', new T.BufferAttribute(C, 2)); return g;
  },
  flat(g, w = 1) { const n = g.attributes.position.count, B = new Float32Array(n * 4), C = new Float32Array(n * 2); for (let i = 0; i < n; i++) { B[i * 4] = .05; B[i * 4 + 1] = .05; B[i * 4 + 2] = 1; B[i * 4 + 3] = w * (.45 + .55 * Math.max(0, g.attributes.normal.getY(i))); } g.setAttribute('aBake', new T.BufferAttribute(B, 4)); g.setAttribute('aCz', new T.BufferAttribute(C, 2)); return g; } };

// painted plates, paper labels and dials share one sheet
const ATLAS = { c: null, x: 4, y: 4, h: 0, S: 2048, Q: 2560, q: [], init() { this.c = document.createElement('canvas'); this.c.width = this.S; this.c.height = this.Q; this.g = this.c.getContext('2d'); }, put(w, h, f) { if (this.x + w + 4 > this.S) { this.x = 4; this.y += this.h + 4; this.h = 0; } const g = this.g; g.save(); g.translate(this.x, this.y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g, w, h); g.restore(); const r = [this.x / this.S, 1 - (this.y + h) / this.Q, (this.x + w) / this.S, 1 - this.y / this.Q]; this.x += w + 4; this.h = Math.max(this.h, h); return r; },
  quad(uv, w, h, x, y, z, ry = 0, rx = 0, rz = 0) { const g = new T.PlaneGeometry(w, h).toNonIndexed(), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, lerp(uv[0], uv[2], u.getX(i)), lerp(uv[1], uv[3], u.getY(i))); g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1))); this.q.push(g); },
  geo() { const P = [], N = [], U = [], C = [], A = []; for (const g of this.q) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); for (let i = 0; i < 6; i++) { C.push(1, 1, 1); A.push(.12, 0, 0, 0); } } const g = new T.BufferGeometry(), s = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); s('position', P, 3); s('normal', N, 3); s('uv', U, 2); s('color', C, 3); s('aMat', A, 4); return g; } };
const plate = (t, x, y, z, ry, w = .2, rx = 0, o = {}) => { const px = 230, L = t.split('|'), h = 24 + L.length * 38; ATLAS.quad(ATLAS.put(px, h, (g, W, H) => { g.fillStyle = o.bg || '#1b1d1c'; g.fillRect(0, 0, W, H); g.strokeStyle = o.fg || '#d9d4c0'; g.lineWidth = 3; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = o.fg || '#d9d4c0'; g.textAlign = 'center'; g.font = '600 32px "Barlow Semi Condensed",Arial Narrow,sans-serif'; L.forEach((s, i) => g.fillText(s, W / 2, 43 + i * 38, W - 24)); }), w, w * h / px, x, y, z, ry, rx); };
