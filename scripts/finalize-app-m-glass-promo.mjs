import { spawnSync } from "node:child_process";
import { mkdir, stat, writeFile } from "node:fs/promises";
import { existsSync, writeFileSync } from "node:fs";

const input = "out/app-m-glass-20s-silent.mp4";
const music = "public/assets/music/cc0/menu-loop.ogg";
const keyboard = "out/app-m-ibm-m2-typing.wav";
const sfx = "out/app-m-glass-sfx.wav";
const output = "out/app-m-telegram-20s.mp4";
if (!existsSync(input) || !existsSync(music) || !existsSync(keyboard)) {
  throw new Error("Silent render, verified CC0 music, or real IBM Model M keyboard recording is missing.");
}
await mkdir("out", { recursive: true });

// Build a dense, frame-accurate sound score. Every word onset gets a real
// mechanical-keyboard transient cut from the CC0 IBM Model M recording;
// separate designed layers add UI ticks, soft clicks, swishes and impacts.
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
const wordEvents = scenes.flatMap(scene => scene.title.split(" ").map((word,index) => ({
  t:(scene.start + index*3)/30, d:.045, kind:"word"
})));
const events = [
  ...wordEvents,
  ...[0,60,120,210,300,390,480].map(frame=>({t:frame/30,d:.22,kind:"enter"})),
  ...[130,142,154,222,234,246,312,324,336,402,414,426].map(frame=>({t:frame/30,d:.085,kind:"click"})),
  ...[3,63,123,213,303,393,483].map(frame=>({t:frame/30,d:.30,kind:"sweep"})),
  ...[54,114,204,294,384,474].map(frame=>({t:frame/30,d:.38,kind:"reverse"})),
  ...[60,120,210,300,390,480,501].map(frame=>({t:frame/30,d:.20,kind:"impact"})),
  {t:8.5,d:.12,kind:"toggle"},{t:14.5,d:.14,kind:"toggle"},
  {t:15.0,d:.95,kind:"rise"},
  {t:16.0,d:.12,kind:"confirm"}
];
let seed=0x12345678;
const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296*2-1;};
for (const event of events) {
  const start=Math.floor(event.t*rate), count=Math.floor(event.d*rate);
  const pitch=event.kind==="word" ? rand()*1.8 : 0;
  for(let i=0;i<count && start+i<samples;i++){
    const x=i/count;
    let base=440, env=0, tone=0, gain=.1;
    if(event.kind==="word"||event.kind==="click"){
      base=event.kind==="word"?1250*Math.pow(2,pitch/12):event.t%0.2<0.1?1780:2260;
      env=Math.exp(-x*(event.kind==="word"?34:27));
      tone=Math.sin(2*Math.PI*base*i/rate)+.22*Math.sin(2*Math.PI*base*2.7*i/rate);
      gain=event.kind==="word"?.035:.09;
    } else if(event.kind==="enter"||event.kind==="confirm"){
      base=event.kind==="enter"?740:1120; env=Math.exp(-x*17);
      tone=Math.sin(2*Math.PI*base*i/rate)+.35*Math.sin(2*Math.PI*base*1.48*i/rate);
      gain=event.kind==="enter"?.13:.11;
    } else if(event.kind==="toggle"){
      base=980+340*x; env=Math.exp(-x*20); tone=Math.sin(2*Math.PI*base*i/rate); gain=.11;
    } else if(event.kind==="impact"){
      base=event.t%1<.5?72:96; env=Math.exp(-x*17);
      tone=Math.sin(2*Math.PI*base*i/rate)+.18*rand(); gain=.22;
    } else if(event.kind==="sweep"||event.kind==="reverse"||event.kind==="rise"){
      base=event.kind==="rise"?220+1150*x:event.kind==="reverse"?1500-1000*x:320+1250*x;
      env=Math.pow(Math.sin(Math.PI*x),event.kind==="rise"?.72:1.25);
      tone=Math.sin(2*Math.PI*base*i/rate)*.36+rand()*.64; gain=event.kind==="rise"?.075:.055;
    }
    mixed[start+i] += Math.max(-1,Math.min(1,gain*env*tone));
  }
}

// Write the designed sound layers as a clean PCM bed. Real keyboard transients
// are added separately by FFmpeg so their original timbre is preserved.
const pcm=Buffer.alloc(samples*2);
for(let i=0;i<samples;i++){
  const limited=Math.tanh(mixed[i]*1.12)/1.12;
  pcm.writeInt16LE(Math.max(-32768,Math.min(32767,Math.round(limited*32767))),i*2);
}
const wav=Buffer.alloc(44+pcm.length);
wav.write("RIFF",0); wav.writeUInt32LE(36+pcm.length,4); wav.write("WAVE",8);
wav.write("fmt ",12); wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20);
wav.writeUInt16LE(1,22); wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28);
wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write("data",36);
wav.writeUInt32LE(pcm.length,40); pcm.copy(wav,44); await writeFile(sfx,wav);

const run = (args) => {
  const result=spawnSync("ffmpeg",args,{encoding:"utf8",maxBuffer:16*1024*1024});
  if(result.status!==0) throw new Error(result.stderr||"ffmpeg failed");
  return result;
};
const keyboardEvents=wordEvents;
const splitLabels=keyboardEvents.map((_,i)=>`k${i}`);
const splitExpr=`[3:a]asplit=${keyboardEvents.length}${splitLabels.map(label=>`[${label}]`).join("")};`;
const keyFilters=keyboardEvents.map((event,i)=>{
  const sampleOffset=(i*.083)%3.95;
  const delay=Math.round(event.t*1000);
  return `[k${i}]atrim=start=${sampleOffset.toFixed(3)}:duration=0.072,asetpts=PTS-STARTPTS,highpass=f=180,lowpass=f=9000,volume=0.78,afade=t=out:st=0.045:d=0.027,adelay=${delay}|${delay}[key${i}]`;
});
const allKeyInputs=keyboardEvents.map((_,i)=>`[key${i}]`).join("");
const graph=[
  splitExpr,
  ...keyFilters,
  `[1:a]atrim=0:20,asetpts=PTS-STARTPTS,volume=0.42[music]`,
  `[2:a]volume=0.88[design]`,
  `${allKeyInputs}[music][design]amix=inputs=${keyboardEvents.length+2}:duration=longest:normalize=0:dropout_transition=0,atrim=0:20,alimiter=limit=0.93`
].join(";");
const baseArgs=["-hide_banner","-i",input,"-stream_loop","-1","-i",music,"-i",sfx,"-i",keyboard];
const analysisGraph=graph+",loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json[out]";
const analysis=run([...baseArgs,"-filter_complex",analysisGraph,"-map","0:v:0","-map","[out]","-t","20","-f","null","-"]);
const measuredText=analysis.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if(!measuredText) throw new Error("Could not read first-pass loudnorm measurements.");
const measured=JSON.parse(measuredText);
const second="loudnorm=I=-14:TP=-1.2:LRA=11:measured_I="+measured.input_i+":measured_TP="+measured.input_tp+":measured_LRA="+measured.input_lra+":measured_thresh="+measured.input_thresh+":offset="+measured.target_offset+":linear=true:print_format=json";
const finalGraph=graph+","+second+"[out]";
const final=run([...baseArgs,"-filter_complex",finalGraph,"-map","0:v:0","-map","[out]","-t","20","-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",output]);
const summary=final.stderr.match(/\{[\s\S]*?\}/g)?.at(-1);
if(summary) writeFileSync("out/app-m-telegram-20s-loudnorm.json",summary);
const size=(await stat(output)).size;
if(size>50*1024*1024) throw new Error("Output exceeds 50 MB: "+size);
console.log(JSON.stringify({output,bytes:size,keyboardWordEvents:keyboardEvents.length,designedSoundEvents:events.length,firstPass:measured,secondPass:summary?JSON.parse(summary):null},null,2));
