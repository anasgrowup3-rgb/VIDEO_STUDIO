import { spawnSync } from "node:child_process";
import { mkdir, stat } from "node:fs/promises";
import { existsSync, writeFileSync } from "node:fs";

const input = "out/app-m-glass-20s-silent.mp4";
const music = "public/assets/music/cc0/menu-loop.ogg";
const output = "out/app-m-telegram-20s.mp4";
if (!existsSync(input) || !existsSync(music)) throw new Error("Silent render or verified CC0 music is missing.");
await mkdir("out", { recursive: true });
const run = (args) => { const r = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }); if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed"); return r; };
// Escape expression commas so FFmpeg parses them as aevalsrc function arguments, not filter separators.
const fx = "aevalsrc=0.16*sin(2*PI*1050*t)*if(gt(between(t,1.96,2.04)+between(t,3.96,4.04)+between(t,6.96,7.04)+between(t,9.96,10.04)+between(t,12.96,13.04)+between(t,15.96,16.04)+between(t,4.35,4.40)+between(t,4.75,4.80)+between(t,5.15,5.20)\\,0)\\,1\\,0):s=48000:d=20";
const analysis = run(["-hide_banner","-i",input,"-stream_loop","-1","-i",music,"-f","lavfi","-i",fx,"-filter_complex","[1:a]atrim=0:20,asetpts=PTS-STARTPTS,volume=0.45[m];[2:a]volume=0.18[s];[m][s]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1:LRA=11:print_format=json[a]","-map","0:v:0","-map","[a]","-t","20","-f","null","-"]);
const match = analysis.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if (!match) throw new Error("Could not read first-pass loudnorm measurements.");
const measured = JSON.parse(match);
const second = "loudnorm=I=-14:TP=-1:LRA=11:measured_I="+measured.input_i+":measured_TP="+measured.input_tp+":measured_LRA="+measured.input_lra+":measured_thresh="+measured.input_thresh+":offset="+measured.target_offset+":linear=true:print_format=json";
const final = run(["-hide_banner","-y","-i",input,"-stream_loop","-1","-i",music,"-f","lavfi","-i",fx,"-filter_complex","[1:a]atrim=0:20,asetpts=PTS-STARTPTS,volume=0.45[m];[2:a]volume=0.18[s];[m][s]amix=inputs=2:duration=first:normalize=0,"+second+"[a]","-map","0:v:0","-map","[a]","-t","20","-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",output]);
const summary = final.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if (summary) writeFileSync("out/app-m-telegram-20s-loudnorm.json", summary);
const size = (await stat(output)).size;
if (size > 50 * 1024 * 1024) throw new Error("Output exceeds 50 MB: "+size);
console.log(JSON.stringify({ output, bytes: size, firstPass: measured, secondPass: summary ? JSON.parse(summary) : null }, null, 2));
