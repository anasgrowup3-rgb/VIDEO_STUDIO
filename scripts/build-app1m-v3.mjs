import {mkdir,writeFile} from "node:fs/promises";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
const run=promisify(execFile),cmd=async(bin,args)=>{const r=await run(bin,args,{maxBuffer:50000000});return(r.stdout||"")+(r.stderr||"");};
await mkdir("out/app1m-v3/poses",{recursive:true});await mkdir("out/app1m-v3/transitions",{recursive:true});
const checks=[];const add=(name,ok,details)=>checks.push({name,ok,details:String(details).replaceAll("|","/").replaceAll("\n"," ")});
try{
 await cmd("node",["scripts/generate-appm-audio.mjs"]);
 await cmd("npx",["remotion","render","src/index.ts","App1mV3","out/app1m-v3-raw.mp4","--codec=h264","--crf=17","--audio-codec=aac","--pixel-format=yuv420p","--concurrency=2","--gl=swangle"]);
 await cmd("ffmpeg",["-hide_banner","-y","-i","out/app1m-v3-raw.mp4","-map","0:v:0","-map","0:a:0","-c:v","copy","-af","highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=9","-c:a","aac","-b:a","192k","-ar","48000","-ac","2","-t","20","-movflags","+faststart","out/app1m-v3/app1m-v3.mp4"]);
 const p=JSON.parse(await cmd("ffprobe",["-v","error","-show_entries","stream=codec_name,codec_type,width,height,r_frame_rate,pix_fmt,sample_rate,channels","-show_entries","format=duration,size","-of","json","out/app1m-v3/app1m-v3.mp4"]));
 const v=p.streams.find(x=>x.codec_type==="video"),a=p.streams.find(x=>x.codec_type==="audio"),d=Number(p.format.duration),z=Number(p.format.size);
 add("1080×1920 / 30 FPS / 20.0 s / H.264 / AAC",v?.codec_name==="h264"&&v.width===1080&&v.height===1920&&v.r_frame_rate==="30/1"&&v.pix_fmt==="yuv420p"&&a?.codec_name==="aac"&&Math.abs(d-20)<.03,JSON.stringify({video:v,audio:a,duration:d}));
 add("MP4 < 50 MB",z<50*1024*1024,(z/1048576).toFixed(2)+" MB");
 await cmd("ffmpeg",["-v","error","-i","out/app1m-v3/app1m-v3.mp4","-f","null","-"]);add("Полный decode",true,"FFmpeg без ошибок");
 await cmd("ffmpeg",["-hide_banner","-y","-i","out/app1m-v3/app1m-v3.mp4","-vf","fps=2,scale=216:384,tile=5x8","-frames:v","1","out/app1m-v3/contact-sheet.png"]);add("Контактный лист 40 кадров",true,"2 fps, 5×8");
 const poses=[{n:"appi",t:[1,1.4,2,3.4,4,5.5,8,10,12,16,18.4]},{n:"neuro",t:[7.4,8,9,10,11.5,13,15.5,18.4]},{n:"loupe",t:[3.4,4,5,6.4,11.5,13,15.5,18.4]}];
 for(const g of poses){for(let i=0;i<g.t.length;i++)await cmd("ffmpeg",["-hide_banner","-loglevel","error","-y","-ss",String(g.t[i]),"-i","out/app1m-v3/app1m-v3.mp4","-frames:v","1","-q:v","3",`out/app1m-v3/poses/${g.n}-${i+1}.jpg`]);}
 await cmd("ffmpeg",["-hide_banner","-loglevel","error","-y","-pattern_type","glob","-i","out/app1m-v3/poses/appi-*.jpg","-vf","scale=180:320,tile=4x3","-frames:v","1","out/app1m-v3/poses/appi-pose-sheet.jpg"]);
 await cmd("ffmpeg",["-hide_banner","-loglevel","error","-y","-pattern_type","glob","-i","out/app1m-v3/poses/neuro-*.jpg","-vf","scale=180:320,tile=4x2","-frames:v","1","out/app1m-v3/poses/neuro-pose-sheet.jpg"]);
 await cmd("ffmpeg",["-hide_banner","-loglevel","error","-y","-pattern_type","glob","-i","out/app1m-v3/poses/loupe-*.jpg","-vf","scale=180:320,tile=4x2","-frames:v","1","out/app1m-v3/poses/loupe-pose-sheet.jpg"]);
 add("Листы поз трёх героев",true,"Аппи / Нейро / Лупа");
 const transitions=[90,210,330,450,540];
 for(let i=0;i<transitions.length;i++){const c=transitions[i];await cmd("ffmpeg",["-hide_banner","-loglevel","error","-y","-i","out/app1m-v3/app1m-v3.mp4","-vf",`select='between(n,${c-18},${c+18})',setpts=N/(30*TB),scale=180:320,tile=6x7`,"-vsync","0","-frames:v","1",`out/app1m-v3/transitions/transition-${i+1}.jpg`]);}
 add("Пять полос переходов",true,"кадры вокруг каждой склейки, 6×7");
 const loud=await cmd("ffmpeg",["-hide_banner","-i","out/app1m-v3/app1m-v3.mp4","-af","loudnorm=I=-14:TP=-1:print_format=json","-f","null","-"]),raw=loud.slice(loud.lastIndexOf("{"),loud.lastIndexOf("}")+1),m=JSON.parse(raw),integrated=Number(m.input_i),peak=Number(m.input_tp);
 add("Loudness / true peak",Number.isFinite(integrated)&&integrated>=-15.2&&integrated<=-12.8&&peak<=-1, "I="+integrated+" LUFS; TP="+peak+" dBTP");
 const report="# APP M V3 — QA report\n\n- Video: "+v?.width+"×"+v?.height+" @ "+v?.r_frame_rate+"; "+d.toFixed(3)+" s; "+(z/1048576).toFixed(2)+" MB.\n- Audio: "+a?.codec_name+" / "+a?.sample_rate+" Hz / "+a?.channels+" ch.\n- Integrated loudness: "+integrated+" LUFS; true peak: "+peak+" dBTP.\n- Voice-over: none.\n\n| Check | Result | Details |\n|---|---|---|\n"+checks.map(c=>"| "+c.name+" | "+(c.ok?"PASS":"FAIL")+" | "+c.details+" |").join("\n")+"\n\nArtifacts: contact-sheet.png; poses/*-pose-sheet.jpg; transitions/*.jpg.\n\nIMPORTANT: generated sheets are inspection aids; visual acceptance still requires human inspection of every sheet. This automated report does not claim that character scale, continuity, text legibility, transition uniqueness, or lower-frame occupancy passed without visual review.\n";
 await writeFile("out/app1m-v3/qa-report.md",report);console.log(report);if(checks.some(c=>!c.ok))throw new Error("App1mV3 QA failed");
}catch(e){console.error(e);process.exitCode=1;}
