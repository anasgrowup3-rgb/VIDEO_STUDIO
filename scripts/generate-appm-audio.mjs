import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const RATE = 48000;
const OUT = join(process.cwd(), "public", "assets", "appm-audio");
const TAU = Math.PI * 2;
const clamp = (x) => Math.max(-1, Math.min(1, x));
const smooth = (x) => { const t=Math.max(0,Math.min(1,x)); return t*t*(3-2*t); };
function wav(samples) {
  const bytes=samples.length*2, b=Buffer.alloc(44+bytes);
  b.write("RIFF",0); b.writeUInt32LE(36+bytes,4); b.write("WAVE",8); b.write("fmt ",12);
  b.writeUInt32LE(16,16); b.writeUInt16LE(1,20); b.writeUInt16LE(2,22);
  b.writeUInt32LE(RATE,24); b.writeUInt32LE(RATE*4,28); b.writeUInt16LE(4,32); b.writeUInt16LE(16,34);
  b.write("data",36); b.writeUInt32LE(bytes,40);
  for(let i=0;i<samples.length;i++) b.writeInt16LE(Math.round(clamp(samples[i])*32767),44+i*2);
  return b;
}
function render(seconds, fn) {
  const frames=Math.ceil(seconds*RATE), out=new Float32Array(frames*2);
  for(let i=0;i<frames;i++){ const t=i/RATE, [l,r]=fn(t,i,seconds); out[i*2]=clamp(l);out[i*2+1]=clamp(r); }
  return out;
}
const midi=n=>440*Math.pow(2,(n-69)/12);
const chordSets=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]];
const music=render(22,(t)=>{
  const beat=60/92, bar=Math.floor(t/(beat*4))%4, local=t%(beat*4), notes=chordSets[bar];
  let pad=0;
  for(let k=0;k<notes.length;k++){
    const hz=midi(notes[k]+12), phase=TAU*hz*t;
    pad+=(Math.sin(phase)+.34*Math.sin(phase*2+.2)+.12*Math.sin(phase*.5))*(.014/(1+k*.28));
  }
  const pulse=Math.pow(Math.max(0,Math.sin(TAU*(t/beat))),5);
  const bass=Math.sin(TAU*midi([36,33,29,31][bar])*t)*(.045+.035*pulse);
  const pluckT=t%beat, env=Math.exp(-pluckT*7);
  const pluck=(Math.sin(TAU*midi(notes[2]+24)*pluckT)+.25*Math.sin(TAU*midi(notes[2]+36)*pluckT))*env*.014;
  const swell=.76+.24*Math.sin(TAU*t/22);
  const fade=Math.min(1,t/.8,(22-t)/1.1);
  const s=(pad+bass+pluck)*swell*fade;
  return [s*.98,s*1.02];
});
function seededNoise(i,seed){let x=(i+seed)>>>0;x=(x^61)^(x>>>16);x=Math.imul(x,9);x=x^(x>>>4);x=Math.imul(x,0x27d4eb2d);x=x^(x>>>15);return (x>>>0)/4294967295*2-1;}
const impact=render(1.35,(t,i)=>{
 const env=Math.exp(-t*4.2), sub=Math.sin(TAU*(48-12*t)*t)*Math.exp(-t*3.2)*.28;
 const noise=seededNoise(i,31)*Math.exp(-t*26)*.12;
 const shimmer=Math.sin(TAU*720*t)*Math.exp(-t*9)*.035;
 const s=(sub+noise+shimmer)*Math.min(1,t/.006);
 return [s,s*.96];
});
const whoosh=render(1.1,(t,i)=>{
 const p=t/1.1, env=Math.pow(Math.sin(Math.PI*p),1.6), n=seededNoise(i,71);
 const sweep=Math.sin(TAU*(140+1500*p)*t)*.10;
 const airy=n*.10*Math.sin(Math.PI*p);
 const s=(sweep+airy)*env;
 return [s,s*.91];
});
const chime=render(.72,(t)=>{
 const env=Math.exp(-t*5.5), a=Math.sin(TAU*880*t)*.055, b=Math.sin(TAU*1320*t)*.032, c=Math.sin(TAU*1760*t)*.018;
 const s=(a+b+c)*env*Math.min(1,t/.008);
 return [s,s*.94];
});
const ambience=render(22,(t,i)=>{
 const bed=seededNoise(Math.floor(i/8),121)*.006;
 const hum=Math.sin(TAU*55*t)*.006+Math.sin(TAU*82.4*t)*.003;
 const swell=.55+.45*Math.sin(TAU*t/9);
 const s=(bed+hum)*swell;
 return [s,s*.98];
});
await mkdir(OUT,{recursive:true});
for(const [name,data] of [["music-bed.wav",music],["bass-impact.wav",impact],["airy-whoosh.wav",whoosh],["ui-chime.wav",chime],["ambience.wav",ambience],["soft-impact.wav",impact]]) await writeFile(join(OUT,name),wav(data));
console.log("Generated deterministic APP M audio:",["music-bed.wav","bass-impact.wav","airy-whoosh.wav","ui-chime.wav","ambience.wav","soft-impact.wav"].join(", "));
