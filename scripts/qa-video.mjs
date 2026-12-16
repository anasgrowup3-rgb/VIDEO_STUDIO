#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const input = process.argv[2];
const target = process.argv[3] === undefined ? null : Number(process.argv[3]);
if (!input || !fs.existsSync(input) || !Number.isFinite(target ?? 1)) {
  console.error("Usage: node scripts/qa-video.mjs <video.mp4> [target-seconds]");
  process.exit(2);
}
const video = path.resolve(input);
const dir = path.dirname(video);
const stem = path.basename(video, path.extname(video));
const outDir = path.join(dir, `${stem}-qa`);
fs.mkdirSync(outDir, { recursive: true });
const run = (bin, args, allowFailure = false) => {
  const r = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  if (r.error || (r.status !== 0 && !allowFailure)) throw new Error(`${bin} failed: ${r.error?.message ?? r.stderr ?? r.status}`);
  return { stdout: r.stdout ?? "", stderr: r.stderr ?? "", status: r.status };
};
const probe = JSON.parse(run("ffprobe", ["-v","error","-select_streams","v:0","-show_entries","stream=width,height,avg_frame_rate,codec_name:format=duration","-of","json",video]).stdout);
const stream = probe.streams?.[0] ?? {};
const duration = Number(probe.format?.duration ?? 0);
const fpsParts = String(stream.avg_frame_rate ?? "0/1").split("/").map(Number);
const fps = fpsParts[1] ? fpsParts[0] / fpsParts[1] : fpsParts[0];
const checks = [];
const add = (name, value, ok, detail="") => checks.push({name,value,ok,detail});
add("Resolution", `${stream.width}x${stream.height}`, stream.width===1080 && stream.height===1920);
add("FPS", fps, Math.abs(fps-30)<0.01);
add("Video codec", stream.codec_name, stream.codec_name==="h264");
add("Duration (s)", duration.toFixed(3), target===null || Math.abs(duration-target)<=0.1, target===null?"target not supplied":`target ${target}s`);
const loud = run("ffmpeg", ["-hide_banner","-i",video,"-af","ebur128=peak=true","-f","null","-"], true).stderr;
const integrated = [...loud.matchAll(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)].map(m=>Number(m[1])).at(-1);
const truePeak = [...loud.matchAll(/Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)].map(m=>Number(m[1])).at(-1);
add("Integrated loudness", integrated===undefined?"not detected":integrated.toFixed(2)+" LUFS", integrated!==undefined && integrated>=-15 && integrated<=-13);
add("True peak", truePeak===undefined?"not detected":truePeak.toFixed(2)+" dBFS", truePeak!==undefined && truePeak<=-1);
const detect = run("ffmpeg", ["-hide_banner","-i",video,"-vf","blackdetect=d=0.01:pix_th=0.02,freezedetect=n=-50dB:d=1.0","-an","-f","null","-"], true).stderr;
const black = [...detect.matchAll(/black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)/g)].map(m=>({start:+m[1],end:+m[2],duration:+m[3]}));
const frozen = [...detect.matchAll(/freeze_start:([\d.]+)|freeze_end:([\d.]+)/g)].map(m=>m[0]);
add("Black frames", black.length, black.length===0, JSON.stringify(black));
add("Frozen stretches >1s", frozen.length, frozen.length===0, frozen.join("; "));
const luma = run("ffmpeg", ["-hide_banner","-i",video,"-vf","fps=10,signalstats,metadata=print","-an","-f","null","-"], true).stderr;
const brightSamples = [...luma.matchAll(/lavfi\.signalstats\.YAVG=([\d.]+)/g)].map((m,i)=>({frame:i,mean:+m[1]})).filter(x=>x.mean>190);
const flashRuns=[];
for(const sample of brightSamples){const last=flashRuns.at(-1);if(last&&sample.frame===last.end+1){last.end=sample.frame;last.max=Math.max(last.max,sample.mean);}else flashRuns.push({start:sample.frame,end:sample.frame,max:sample.mean});}
const sustainedFlashes=flashRuns.filter(x=>x.end-x.start+1>=2);
add("Full-frame bright flashes",sustainedFlashes.length,sustainedFlashes.length===0,JSON.stringify(sustainedFlashes));
const contact = path.join(outDir,"contact-sheet.jpg");
run("ffmpeg", ["-y","-hide_banner","-loglevel","error","-i",video,"-vf","fps=2,scale=180:320:force_original_aspect_ratio=decrease,pad=180:320:(ow-iw)/2:(oh-ih)/2,tile=5x6","-frames:v","1",contact], true);
const stillsDir = path.join(outDir,"stills");
fs.mkdirSync(stillsDir,{recursive:true});
const seconds = Math.max(1,Math.ceil(duration));
for(let s=0;s<seconds;s++){
  run("ffmpeg",["-y","-hide_banner","-loglevel","error","-ss",String(s),"-i",video,"-frames:v","1","-q:v","2",path.join(stillsDir,`second-${String(s).padStart(3,"0")}.jpg`)],true);
}
const rawResult = spawnSync("ffmpeg", ["-hide_banner","-loglevel","error","-i",video,"-vf","fps=1,scale=90:160:flags=area,format=gray","-f","rawvideo","-"], { encoding: null, maxBuffer: 32 * 1024 * 1024 });
if (rawResult.error) throw rawResult.error;
const raw = rawResult.stdout ?? Buffer.alloc(0);
const frameBytes=90*160;
const frames=[];
for(let offset=0;offset+frameBytes<=raw.length;offset+=frameBytes){
  const data=raw.subarray(offset,offset+frameBytes);
  const regions=[];
  for(const [name,y0,y1] of [["top",0,53],["middle",53,106],["bottom",91,125]]){
    let sum=0,sum2=0,n=0;
    for(let y=y0;y<y1;y++)for(let x=0;x<90;x++){const v=data[y*90+x];sum+=v;sum2+=v*v;n++;}
    const variance=sum2/n-(sum/n)**2;
    regions.push({name,variance:+variance.toFixed(1)});
  }
  frames.push(regions);
}
const emptyBottom=frames.map((f,i)=>({second:i,variance:f[2].variance})).filter(x=>x.variance<18);
const emptyRuns=[];
for(const item of emptyBottom){const last=emptyRuns.at(-1);if(last&&item.second===last.end+1)last.end=item.second;else emptyRuns.push({start:item.second,end:item.second});}
const warnings=emptyRuns.filter(r=>r.end-r.start+1>1);
add("Bottom region variance",warnings.length?"WARN":"OK",warnings.length===0, warnings.map(r=>`${r.start}-${r.end}s`).join(", ")||"no >1s low-variance run");
const rows=checks.map(c=>`| ${c.name} | ${c.value} | ${c.ok?"PASS":"FAIL"} | ${c.detail} |`).join("\n");
const report=`# Video QA report — ${path.basename(video)}

- Video: ${video}
- Generated: ${new Date().toISOString()}
- Contact sheet: ${contact}
- Per-second stills: ${stillsDir}

| Check | Result | Status | Notes |
|---|---:|---|---|
${rows}

## Region variance samples
${frames.map((f,i)=>`- ${i}s: ${f.map(x=>`${x.name}=${x.variance}`).join(", ")}`).join("\n")}

## Detection output
- Black intervals: ${JSON.stringify(black)}
- Bright flash runs: ${JSON.stringify(sustainedFlashes)}
- Freeze events: ${frozen.join("; ")||"none"}
- Bottom low-variance runs: ${JSON.stringify(emptyRuns)}

## Visual review
Automated checks cannot judge typography, safe-area composition, pacing, palette, or whether the scene communicates clearly. Open the contact sheet and stills and record a human review before delivery.
`;
fs.writeFileSync(path.join(dir,"qa-report.md"),report);
console.log(`QA outputs: ${outDir}`);
console.log(`Report: ${path.join(dir,"qa-report.md")}`);
console.log("| Check | Result | Status |");
console.log("|---|---:|---|");
for(const c of checks) console.log(`| ${c.name} | ${c.value} | ${c.ok?"PASS":"FAIL"} |`);
if(checks.some(c=>!c.ok)) process.exitCode=1;
