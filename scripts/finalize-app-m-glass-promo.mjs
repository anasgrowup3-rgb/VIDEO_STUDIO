import { spawnSync } from "node:child_process";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { existsSync, writeFileSync } from "node:fs";

const input = "out/app-m-glass-20s-silent.mp4";
const music = "public/assets/music/cc0/menu-loop.ogg";
const sfx = "out/app-m-glass-sfx.wav";
const output = "out/app-m-telegram-20s.mp4";
if (!existsSync(input) || !existsSync(music)) throw new Error("Silent render or verified CC0 music is missing.");
await mkdir("out", { recursive: true });

// Synthesize short transition ticks and soft noise swishes as PCM WAV.
// This avoids FFmpeg's fragile aevalsrc expression parser entirely.
const rate = 48000, seconds = 20, samples = rate * seconds;
const mixed = new Float32Array(samples);
const scenes = [
  {start:0,title:"Каждый день выходят сотни приложений."},
  {start:60,title:"Какие из них реально нужны?"},
  {start:120,title:"Я тестирую их за тебя."},
  {start:210,title:"ИИ. Нейросети. Новые инструменты."},
  {start:300,title:"Обзоры и эксперименты."},
  {start:390,title:"И собственные проекты."},
  {start:480,title:"Подписывайся."}
];
const events = [
  ...scenes.flatMap(s=>s.title.split(" ").map((word,i)=>({t:(s.start+i*3)/30,d:.06,kind:"word"}))),
  ...[.10,2.10,4.10,7.10,10.10,13.10,16.10].map(t=>({t,d:.28,kind:"pop"})),
  ...[3,63,123,213,303,393,483].map(frame=>({t:frame/30,d:.28,kind:"sweep"})),
  ...[130,142,154].map(frame=>({t:frame/30,d:.11,kind:"click"})),
  {t:8.5,d:.16,kind:"pop"},{t:14.5,d:.18,kind:"click"},
  ...[44,104,194,284,374,464].map(frame=>({t:frame/30,d:.42,kind:"sweep"})),
  ...[52,112,202,292,382,472,483].map(frame=>({t:frame/30,d:.18,kind:"impact"})),
  {t:15.0,d:1.05,kind:"rise"}
];
let seed=0x12345678;
const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296*2-1;};
for (const e of events) {
  const start=Math.floor(e.t*rate), count=Math.floor(e.d*rate);
  const pitch=e.kind==="word"?(2*rand()):0;
  for(let i=0;i<count && start+i<samples;i++){
    const x=i/count;
    const base=e.kind==="word"?1450*Math.pow(2,pitch/12):e.kind==="click"?1850:e.kind==="impact"?95:e.kind==="pop"?760:420+950*x;
    const env=(e.kind==="word"||e.kind==="click")?Math.exp(-x*24):e.kind==="impact"?Math.exp(-x*15):Math.pow(Math.sin(Math.PI*x),e.kind==="rise"?.8:1.7);
    const tone=e.kind==="sweep"||e.kind==="rise"?Math.sin(2*Math.PI*base*i/rate)*.35+rand()*.65:Math.sin(2*Math.PI*base*i/rate);
    const gain=e.kind==="word"?.126:e.kind==="click"?.16:e.kind==="impact"?.20:e.kind==="pop"?.14:.09;
    const v=Math.max(-1,Math.min(1,gain*env*tone));
    const value=Math.max(-32768,Math.min(32767,Math.round(v*32767)));
    mixed[start+i] += v;
  }
}
const pcm=Buffer.alloc(samples*2);\nfor(let i=0;i<samples;i++){\n  const limited=Math.tanh(mixed[i]*1.15)/1.15;\n  pcm.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(limited*32767))),i*2);\n}\nconst wav=Buffer.alloc(44+pcm.length);
wav.write("RIFF",0); wav.writeUInt32LE(36+pcm.length,4); wav.write("WAVE",8);
wav.write("fmt ",12); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20);
wav.writeUInt16LE(1,22); wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28);
wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write("data",36);
wav.writeUInt32LE(pcm.length,40); pcm.copy(wav,44); await writeFile(sfx,wav);

const run = (args) => { const r = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }); if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed"); return r; };
const mix = "[1:a]atrim=0:20,asetpts=PTS-STARTPTS,volume=0.48[m];[2:a]volume=0.72[s];[m][s]amix=inputs=2:duration=first:normalize=0";
const analysis = run(["-hide_banner","-i",input,"-stream_loop","-1","-i",music,"-i",sfx,"-filter_complex",mix+",loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json[a]","-map","0:v:0","-map","[a]","-t","20","-f","null","-"]);
const measuredText = analysis.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if (!measuredText) throw new Error("Could not read first-pass loudnorm measurements.");
const measured = JSON.parse(measuredText);
const second = "loudnorm=I=-14:TP=-1.2:LRA=11:measured_I="+measured.input_i+":measured_TP="+measured.input_tp+":measured_LRA="+measured.input_lra+":measured_thresh="+measured.input_thresh+":offset="+measured.target_offset+":linear=true:print_format=json";
const final = run(["-hide_banner","-y","-i",input,"-stream_loop","-1","-i",music,"-i",sfx,"-filter_complex",mix+","+second+"[a]","-map","0:v:0","-map","[a]","-t","20","-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",output]);
const summary = final.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if (summary) writeFileSync("out/app-m-telegram-20s-loudnorm.json", summary);
const size = (await stat(output)).size;
if (size > 50*1024*1024) throw new Error("Output exceeds 50 MB: "+size);
console.log(JSON.stringify({output,bytes:size,firstPass:measured,secondPass:summary?JSON.parse(summary):null},null,2));
