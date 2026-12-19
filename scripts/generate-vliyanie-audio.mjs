import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const RATE = 48000;
const out = resolve("public/assets/vliyanie");
await mkdir(out, { recursive: true });

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), i * 2);
  const header = Buffer.alloc(44);
  header.write("RIFF",0); header.writeUInt32LE(36 + data.length,4); header.write("WAVE",8);
  header.write("fmt ",12); header.writeUInt32LE(16,16); header.writeUInt16LE(1,20); header.writeUInt16LE(1,22);
  header.writeUInt32LE(RATE,24); header.writeUInt32LE(RATE*2,28); header.writeUInt16LE(2,32); header.writeUInt16LE(16,34);
  header.write("data",36); header.writeUInt32LE(data.length,40);
  return Buffer.concat([header,data]);
}
function save(name, seconds, fn) {
  const n = Math.floor(RATE * seconds), samples = new Float32Array(n);
  for (let i=0;i<n;i++) samples[i]=fn(i/RATE,i,n);
  return writeFile(resolve(out,name),wav(samples));
}
const env = (t,d,a=0.004,r=0.045)=>Math.max(0,Math.min(1,t/a,(d-t)/r));
await save("vliyanie-key.wav",0.105,(t)=> {
  const e=env(t,.105,.002,.065);
  const click=(Math.sin(2*Math.PI*1850*t)+.42*Math.sin(2*Math.PI*3100*t))*Math.exp(-t*48);
  const body=Math.sin(2*Math.PI*(420-90*t)*t)*Math.exp(-t*38);
  return (click*.24+body*.13)*e;
});
await save("vliyanie-click.wav",0.16,(t)=> {
  const e=env(t,.16,.002,.09);
  return (Math.sin(2*Math.PI*1250*t)*Math.exp(-t*27)*.22+Math.sin(2*Math.PI*230*t)*Math.exp(-t*38)*.12)*e;
});
await save("vliyanie-impact.wav",0.62,(t)=> {
  const e=env(t,.62,.003,.35);
  const low=Math.sin(2*Math.PI*(72-22*t)*t)*Math.exp(-t*5);
  const snap=(Math.sin(2*Math.PI*1450*t)+.5*Math.sin(2*Math.PI*2250*t))*Math.exp(-t*24);
  return (low*.34+snap*.12)*e;
});
await save("vliyanie-whoosh.wav",0.55,(t,sampleIndex)=> {
  const p=t/.55, e=Math.sin(Math.PI*p)**1.4;
  const noise=(Math.sin(sampleIndex*12.9898)*.5+Math.sin(sampleIndex*78.233)*.5)*(.45-p*.12);
  const tone=Math.sin(2*Math.PI*(180+950*p)*t)*.18;
  return (noise*.11+tone)*e;
});
await save("vliyanie-music.wav",20.1,(t)=> {
  const beat=60/104, bar=beat*4;
  const kickPhase=t%beat, kick=Math.sin(2*Math.PI*54*kickPhase)*Math.exp(-kickPhase*18);
  const bass=Math.sin(2*Math.PI*110*t)*.035 + Math.sin(2*Math.PI*164.81*t)*.018;
  const pulse=(Math.sin(2*Math.PI*220*t)+Math.sin(2*Math.PI*277.18*t)*.55+Math.sin(2*Math.PI*329.63*t)*.35)*.025;
  const pad=(Math.sin(2*Math.PI*110*t)+Math.sin(2*Math.PI*164.81*t)*.5)*.035;
  const beatClick=Math.exp(-(((kickPhase-.015)/.012)**2))*.045;
  const fade=Math.min(1,t/.6,(20.1-t)/1.2);
  return (kick*.04+bass+pulse+pad+beatClick)*Math.max(0,fade);
});
console.log("Generated campaign audio assets in public/assets/vliyanie");
