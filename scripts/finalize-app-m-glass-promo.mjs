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
const pcm = Buffer.alloc(samples * 2);
const events = [
  ...[1.96,3.96,6.96,9.96,12.96,15.96].map(t=>({t,d:.12,kind:"tick"})),
  ...[.12,2.08,4.08,7.08,10.08,13.08,16.08].map(t=>({t,d:.42,kind:"sweep"}))
];
let seed=0x12345678;
const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296*2-1;};
for (const e of events) {
  const start=Math.floor(e.t*rate), count=Math.floor(e.d*rate);
  for(let i=0;i<count && start+i<samples;i++){
    const x=i/count, env=e.kind==="tick"?Math.exp(-x*22):Math.pow(Math.sin(Math.PI*x),1.7);
    const tone=e.kind==="tick"?Math.sin(2*Math.PI*(1450-400*x)*i/rate):Math.sin(2*Math.PI*(420+950*x)*i/rate)*.35+rand()*.65;
    const v=Math.max(-1,Math.min(1,(e.kind==="tick"?.23:.11)*env*tone));
    const value=Math.max(-32768,Math.min(32767,Math.round(v*32767)));
    const pos=(start+i)*2; pcm.writeInt16LE(value,pos);
  }
}
const wav=Buffer.alloc(44+pcm.length);
wav.write("RIFF",0); wav.writeUInt32LE(36+pcm.length,4); wav.write("WAVE",8);
wav.write("fmt ",12); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20);
wav.writeUInt16LE(1,22); wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28);
wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write("data",36);
wav.writeUInt32LE(pcm.length,40); pcm.copy(wav,44); await writeFile(sfx,wav);

const run = (args) => { const r = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }); if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed"); return r; };
const mix = "[1:a]atrim=0:20,asetpts=PTS-STARTPTS,volume=0.48[m];[2:a]volume=0.72[s];[m][s]amix=inputs=2:duration=first:normalize=0";
const analysis = run(["-hide_banner","-i",input,"-stream_loop","-1","-i",music,"-i",sfx,"-filter_complex",mix+",loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[a]","-map","0:v:0","-map","[a]","-t","20","-f","null","-"]);
const measuredText = analysis.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if (!measuredText) throw new Error("Could not read first-pass loudnorm measurements.");
const measured = JSON.parse(measuredText);
const second = "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I="+measured.input_i+":measured_TP="+measured.input_tp+":measured_LRA="+measured.input_lra+":measured_thresh="+measured.input_thresh+":offset="+measured.target_offset+":linear=true:print_format=json";
const final = run(["-hide_banner","-y","-i",input,"-stream_loop","-1","-i",music,"-i",sfx,"-filter_complex",mix+","+second+"[a]","-map","0:v:0","-map","[a]","-t","20","-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",output]);
const summary = final.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if (summary) writeFileSync("out/app-m-telegram-20s-loudnorm.json", summary);
const size = (await stat(output)).size;
if (size > 50*1024*1024) throw new Error("Output exceeds 50 MB: "+size);
console.log(JSON.stringify({output,bytes:size,firstPass:measured,secondPass:summary?JSON.parse(summary):null},null,2));
