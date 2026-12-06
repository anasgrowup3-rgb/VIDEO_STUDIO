import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdir, rm, stat } from "node:fs/promises";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { FRAMEJAM_STYLE_LIBRARY } from "../src/styles/framejam.js";
import { FONT_CATALOG } from "../src/assets/font-catalog.js";
import { probeMedia } from "../src/media/probe.js";

function run(command:string,args:string[]):Promise<void>{
 return new Promise((ok,fail)=>{const child=spawn(command,args,{stdio:["ignore","ignore","pipe"]});let stderr="";child.stderr.setEncoding("utf8").on("data",(c:string)=>stderr+=c);child.on("error",fail);child.on("close",(code)=>code===0?ok():fail(new Error(command+" failed: "+stderr.slice(-2000))));});
}
const uploads=resolve("public/uploads"),input=resolve(uploads,"resource-pack-smoke.mp4"),outDir="/tmp/video-studio-resource-pack-smoke";
await mkdir(uploads,{recursive:true});await mkdir(outDir,{recursive:true});
try{
 await run("ffmpeg",["-hide_banner","-y","-f","lavfi","-i","testsrc2=size=640x360:rate=30:duration=2","-an","-c:v","libx264","-pix_fmt","yuv420p",input]);
 const serveUrl=await bundle({entryPoint:resolve("src/index.ts")});
 const cases=[...FRAMEJAM_STYLE_LIBRARY.map((s)=>({id:s.id,styleId:s.id,effectId:s.recommendedEffectId,fontId:s.recommendedFontId,transitionId:s.recommendedTransitionId})),
 {id:"onda-blur-reveal",styleId:"cinematic-documentary",effectId:"onda-blur-reveal",fontId:"inter-semibold",transitionId:"remotion-dissolve"},
 {id:"onda-camera-shake",styleId:"cinematic-documentary",effectId:"onda-camera-shake",fontId:"inter-semibold",transitionId:"remotion-dissolve"}];
 for(const item of cases){
  const font=FONT_CATALOG.find((x)=>x.id===item.fontId);if(!font)throw new Error("Missing bundled font: "+item.fontId);
  const props={assetPath:"uploads/resource-pack-smoke.mp4",durationSeconds:2,outputWidth:1920,outputHeight:1080,fps:30,title:"VIDEO STUDIO · "+item.id,subtitle:"REAL RESOURCE PACK RENDER",styleId:item.styleId,audioPath:"",fontFamily:font.family,transitionId:item.transitionId,effectId:item.effectId,trimStartFrame:0,trimEndFrame:60,captions:[]};
  const composition=await selectComposition({serveUrl,id:"EditorVideo",inputProps:props});
  const output=resolve(outDir,item.id+".mp4");
  await renderMedia({composition,serveUrl,codec:"h264",outputLocation:output,inputProps:props,frameRange:[0,59],scale:0.25,concurrency:2,chromiumOptions:{gl:"swangle",features:{CanvasDrawElement:true}},timeoutInMilliseconds:120_000});
  const file=await stat(output),info=await probeMedia(output,item.id);
  if(!file.isFile()||file.size<10_000||info.kind!=="video"||info.width!==480||info.height!==270||Math.abs((info.durationSeconds??0)-2)>0.15)throw new Error("Resource MP4 failed ffprobe validation: "+item.id+" "+JSON.stringify(info)+" "+file.size+" bytes");
  process.stdout.write("Verified EditorVideo MP4: "+item.id+" · "+info.width+"x"+info.height+" · "+info.durationSeconds?.toFixed(2)+"s · "+file.size+" bytes\n");
 }
 process.stdout.write("All "+cases.length+" FrameJam/Onda resources rendered against generated footage and passed ffprobe validation.\n");
}finally{await rm(input,{force:true});}
