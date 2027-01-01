import {P,I,G,J,B,ht,nv,PART,JI,JW,D} from './body.mjs';
console.log('ht',ht,'lo y',Math.min(...Array.from({length:nv},(_,i)=>P[i*3+1])));
const vs=k=>{const S=new Set();for(let i=G[k][1];i<G[k][1]+G[k][2];i++)S.add(I[i]);return [...S];};
for(const k of ['skin','jacket','trousers','boots','helmet','vest']){const v=vs(k);const b=[9,-9,9,-9,9,-9];for(const i of v)for(let c=0;c<3;c++){b[c*2]=Math.min(b[c*2],P[i*3+c]);b[c*2+1]=Math.max(b[c*2+1],P[i*3+c]);}console.log(k,v.length,b.map(x=>x.toFixed(3)).join(' '));}
const row=(k,y,xm)=>{const b=[9,-9,0];for(const i of vs(k)){const x=P[i*3],yy=P[i*3+1],z=P[i*3+2];if(Math.abs(yy-y)>.015||Math.abs(x)>xm)continue;b[0]=Math.min(b[0],z);b[1]=Math.max(b[1],z);b[2]=Math.max(b[2],Math.abs(x));}return b.map(v=>v.toFixed(3)).join(' ');};
for(let y=.9;y<1.58;y+=.05)console.log('jacket',y.toFixed(2),row('jacket',y,.26),'| skin',row('skin',y,.3));
for(let y=.15;y<1.05;y+=.1)console.log('trous',y.toFixed(2),row('trousers',y,.4));
// skin by bone
const c={};for(const i of vs('skin')){let w=-1,b=0;for(let k=0;k<4;k++)if(JW[i*4+k]>w){w=JW[i*4+k];b=JI[i*4+k];}const n=D.bones[b][0];c[n]=(c[n]||0)+1;}console.log(JSON.stringify(c));
