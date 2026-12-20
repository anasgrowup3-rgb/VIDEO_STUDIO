import {mkdir,writeFile} from "node:fs/promises";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
const run=promisify(execFile),cmd=async(bin,args)=>{const r=await run(bin,args,{maxBuffer:50000000});return(r.stdout||"")+(r.stderr||"");};
await mkdir("out/app1m-v4/transitions",{recursive:true});
const checks=[];const add=(name,ok,details)=>checks.push({name,ok,details:String(details).replaceAll("|","/").replaceAll("\n"," ")});
try{
 await cmd("node",["scripts/generate-appm-audio.mjs"]);
 await cmd("npx",["remotion","render","src/index.ts","App1mV4","out/app1m-v4-raw.mp4","--codec=h264","--crf=17","--audio-codec=aac","--pixel-format=yuv420p","--concurrency=2","--gl=swangle"]);
 await cmd("ffmpeg",["-hide_banner","-y","-i","out/app1m-v4-raw.mp4","-map","0:v:0","-map","0:a:0","-c:v","copy","-af","highpass=f=35,loudnorm=I=-13:TP=-1.5:LRA=9","-c:a","aac","-b:a","192k","-ar","48000","-ac","2","-t","20","-movflags","+faststart","out/app1m-v4/app1m-v4.mp4"]);
 const p=JSON.parse(await cmd("ffprobe",["-v","error","-show_entries","stream=codec_name,codec_type,width,height,r_frame_rate,pix_fmt,sample_rate,channels","-show_entries","format=duration,size","-of","json","out/app1m-v4/app1m-v4.mp4"]));
 const v=p.streams.find(x=>x.codec_type==="video"),a=p.streams.find(x=>x.codec_type==="audio"),d=Number(p.format.duration),z=Number(p.format.size);
 add("1080×1920 / 30 FPS / 20.0 s / H.264 / AAC",v?.codec_name==="h264"&&v.width===1080&&v.height===1920&&v.r_frame_rate==="30/1"&&v.pix_fmt==="yuv420p"&&a?.codec_name==="aac"&&Math.abs(d-20)<.03,JSON.stringify({video:v,audio:a,duration:d}));
 add("MP4 < 50 MB",z<50*1024*1024,(z/1048576).toFixed(2)+" MB");
 await cmd("ffmpeg",["-v","error","-i","out/app1m-v4/app1m-v4.mp4","-f","null","-"]);add("Полный decode",true,"FFmpeg без ошибок");
 await cmd("ffmpeg",["-hide_banner","-y","-i","out/app1m-v4/app1m-v4.mp4","-vf","fps=2,scale=216:384,tile=5x8","-frames:v","1","out/app1m-v4/contact-sheet.png"]);add("Контактный лист 40 кадров",true,"2 fps, 5×8");
 const cuts=[72,150,228,306,384,462];
 for(let i=0;i<cuts.length;i++){const c=cuts[i];await cmd("ffmpeg",["-hide_banner","-loglevel","error","-y","-i","out/app1m-v4/app1m-v4.mp4","-vf",`select='between(n,${c-9},${c+9})*not(mod(n-${c-9},2))',setpts=N/(30*TB),scale=160:284,tile=10x1`,"-vsync","0","-frames:v","1",`out/app1m-v4/transitions/transition-${i+1}.jpg`]);}
 add("Шесть полос переходов",true,"каждый переход: шаг 2 кадра, 10 кадров на полосу");
 const loud=await cmd("ffmpeg",["-hide_banner","-i","out/app1m-v4/app1m-v4.mp4","-af","loudnorm=I=-14:TP=-1:print_format=json","-f","null","-"]),raw=loud.slice(loud.lastIndexOf("{"),loud.lastIndexOf("}")+1),m=JSON.parse(raw),integrated=Number(m.input_i),peak=Number(m.input_tp);
 add("Loudness / true peak",Number.isFinite(integrated)&&integrated>=-14.7&&integrated<=-13.3&&peak<=-1,"I="+integrated+" LUFS; TP="+peak+" dBTP");
 const report="# APP M V4 — QA report\n\n- Video: "+v?.width+"×"+v?.height+" @ "+v?.r_frame_rate+"; "+d.toFixed(3)+" s; "+(z/1048576).toFixed(2)+" MB.\n- Audio: "+a?.codec_name+" / "+a?.sample_rate+" Hz / "+a?.channels+" ch.\n- Integrated loudness: "+integrated+" LUFS; true peak: "+peak+" dBTP.\n- Voice-over: none.\n- Reference: user-provided 13.667 s clip; airy cyan/white palette, floating app tiles, glossy blue helper, crisp text and punchy UI timing.\n\n| Check | Result | Details |\n|---|---|---|\n"+checks.map(c=>"| "+c.name+" | "+(c.ok?"PASS":"FAIL")+" | "+c.details+" |").join("\n")+"\n\nArtifacts: contact-sheet.png; transitions/transition-*.jpg.\n\nVisual inspection is required for legibility and composition; the contact sheet and transition strips are included for review.\n";
 await writeFile("out/app1m-v4/qa-report.md",report);console.log(report);if(checks.some(c=>!c.ok))throw new Error("App1mV4 QA failed");
}catch(e){console.error(e);process.exitCode=1;}
