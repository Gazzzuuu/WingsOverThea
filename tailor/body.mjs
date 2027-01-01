import fs from 'fs'; import zlib from 'zlib';
const s=fs.readFileSync('/home/claude/crew/js/mendata.js','utf8'); export const D=new Function(s.replace(/^const MEND/m,'var MEND')+';return MEND')();
const buf=zlib.gunzipSync(Buffer.from(D.bin,'base64')); const u=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length); export const nv=D.nv, m0=D.men[0];
const raw=new Uint16Array(u,m0.at,nv*3); export const P=new Float32Array(nv*3); let lo=9,hi=-9; for(let i=0;i<nv*3;i++){P[i]=m0.lo[i%3]+raw[i]*m0.sc[i%3];} for(let i=1;i<nv*3;i+=3){lo=Math.min(lo,P[i]);hi=Math.max(hi,P[i]);}
export const ht=hi-lo; for(let i=0;i<nv*3;i++)P[i]*=1.8/ht; export const I=new Uint16Array(u,D.idx[0],D.idx[1]), JI=new Uint8Array(u,D.ji,nv*4), JW=new Uint8Array(u,D.jw,nv*4), PART=new Uint8Array(u,D.part,nv);
export const G=Object.fromEntries(D.groups.map(g=>[g[0],g])); export const J=m0.joint.map(j=>j.map(v=>v*1.8/ht)); export const B={}; D.bones.forEach((b,i)=>B[b[0]]=i);
