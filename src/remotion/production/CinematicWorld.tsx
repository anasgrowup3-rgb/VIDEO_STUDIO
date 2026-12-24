import React from "react";
import {AbsoluteFill,useCurrentFrame} from "remotion";
import {cameraRail,seeded} from "./cinematic-motion";
const PARTICLES=Array.from({length:34},(_,i)=>({x:seeded(i+11)*1080,y:seeded(i+71)*1920,z:.25+seeded(i+131)*.75,r:2+seeded(i+191)*5,phase:seeded(i+251)*Math.PI*2}));
export const CinematicWorld:React.FC<{children:React.ReactNode}>=({children})=>{
 const f=useCurrentFrame(),cam=cameraRail(f),float=Math.sin(f/43)*14;
 return <AbsoluteFill style={{overflow:"hidden",background:"radial-gradient(ellipse at 50% 28%,#263d60 0%,#111c31 48%,#080e1b 100%)"}}>
  <div style={{position:"absolute",inset:"-14%",background:"radial-gradient(ellipse at 24% 20%,#6e85b944,transparent 42%),radial-gradient(ellipse at 82% 64%,#3ec5bd2b,transparent 38%),radial-gradient(ellipse at 48% 96%,#8267ce30,transparent 44%)",filter:"blur(35px)",transform:"translate3d("+cam.x*55+"px,"+cam.y*45+"px,0) scale(1.06)"}}/>
  <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(#d8eaff 0.7px,transparent 1px)",backgroundSize:"44px 44px",opacity:.13,transform:"translate3d("+cam.x*22+"px,"+cam.y*18+"px,0)"}}/>
  <div style={{position:"absolute",width:920,height:920,left:-470,top:190,borderRadius:"50%",background:"radial-gradient(circle,#8d79df36,transparent 69%)",filter:"blur(18px)",transform:"translate3d("+cam.x*100+"px,"+float+"px,0)"}}/>
  <div style={{position:"absolute",width:760,height:760,right:-420,top:850,borderRadius:"50%",background:"radial-gradient(circle,#69e6d52d,transparent 70%)",filter:"blur(22px)",transform:"translate3d("+(-cam.x*130)+"px,"+(-float*.7)+"px,0)"}}/>
  {PARTICLES.map((p,i)=><i key={i} style={{position:"absolute",left:p.x,top:p.y+Math.sin(f/38+p.phase)*18*p.z,width:p.r,height:p.r,borderRadius:"50%",background:i%3===0?"#b8fff0":"#c5d8ff",opacity:.16+p.z*.28,boxShadow:"0 0 "+(p.r*5)+"px "+(i%3===0?"#77e8d4":"#93b9ff"),transform:"translate3d("+cam.x*80*p.z+"px,"+cam.y*65*p.z+"px,0)"}}/> )}
  <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#050b1870,transparent 30%,transparent 68%,#050b18a8)"}}/>
  <div style={{position:"absolute",inset:0,transformStyle:"preserve-3d",perspective:1100,transform:"translate3d("+(-cam.x*95)+"px,"+(-cam.y*95)+"px,0) scale("+cam.zoom+") rotate("+cam.rotate+"deg)",willChange:"transform"}}>{children}</div>
  <div style={{position:"absolute",inset:0,pointerEvents:"none",boxShadow:"inset 0 0 160px #03081588"}}/>
 </AbsoluteFill>;
};
