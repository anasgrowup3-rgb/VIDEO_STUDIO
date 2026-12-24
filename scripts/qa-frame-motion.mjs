import {spawnSync} from "node:child_process";
const file=process.argv[2];
if(!file)throw new Error("Usage: node scripts/qa-frame-motion.mjs <video>");
const r=spawnSync("ffmpeg",["-hide_banner","-v","error","-i",file,"-vf","fps=5,scale=96:170,format=gray","-f","rawvideo","pipe:1"],{encoding:null,maxBuffer:16*1024*1024});
if(r.status!==0)throw new Error((r.stderr||Buffer.from("ffmpeg failed")).toString());
const frameSize=96*170;
if(r.stdout.length%frameSize!==0)throw new Error("Raw frame buffer is not aligned");
const count=r.stdout.length/frameSize;
if(count<100)throw new Error("Too few sampled frames: "+count);
const diffs=[];
for(let f=1;f<count;f++){let sum=0,off=f*frameSize,prev=off-frameSize;for(let i=0;i<frameSize;i++)sum+=Math.abs(r.stdout[off+i]-r.stdout[prev+i]);diffs.push(sum/frameSize);}
const sorted=[...diffs].sort((a,b)=>a-b),pct=p=>sorted[Math.min(sorted.length-1,Math.floor((sorted.length-1)*p))];
const accel=[];for(let i=1;i<diffs.length;i++)accel.push(Math.abs(diffs[i]-diffs[i-1]));
const sortedA=[...accel].sort((a,b)=>a-b),p95a=sortedA[Math.min(sortedA.length-1,Math.floor((sortedA.length-1)*.95))];
const metrics={sampledFrames:count,sampleFps:5,meanAbsFrameDifference:+(diffs.reduce((a,b)=>a+b,0)/diffs.length).toFixed(3),medianAbsFrameDifference:+pct(.5).toFixed(3),p95AbsFrameDifference:+pct(.95).toFixed(3),maxAbsFrameDifference:+sorted.at(-1).toFixed(3),nearStaticPairs:diffs.filter(x=>x<.05).length,p95DifferenceAcceleration:+p95a.toFixed(3),maxDifferenceAcceleration:+Math.max(...accel).toFixed(3)};
metrics.pass=metrics.meanAbsFrameDifference>1&&metrics.nearStaticPairs===0&&metrics.p95DifferenceAcceleration<10&&metrics.maxDifferenceAcceleration<20;
console.log(JSON.stringify(metrics,null,2));
if(!metrics.pass)process.exit(1);
