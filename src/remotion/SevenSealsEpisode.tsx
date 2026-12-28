import React from "react";
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const C = {ink:"#080b18", violet:"#a56cff", blue:"#78caff", red:"#ff435d", white:"#f4f2ff"};
const clamp = {extrapolateLeft:"clamp" as const, extrapolateRight:"clamp" as const};
const fade = (f:number,a:number,b:number) => interpolate(f,[a,a+12,b-12,b],[0,1,1,0],clamp);

const Dust:React.FC<{seed:number; count?:number; color?:string}> = ({seed,count=36,color="#b9a1ff"}) => <g>{Array.from({length:count},(_,i)=>{const x=(i*97+seed*31)%1080,y=(i*173+seed*67)%1920;return <circle key={i} cx={x} cy={y} r={1+(i%4)} fill={color} opacity={.2+(i%5)*.12}/>})}</g>;

const Backdrop:React.FC<{kind:"ruin"|"void"|"sky";seed:number}> = ({kind,seed}) => <svg viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" style={{position:"absolute",width:"100%",height:"100%"}}>
 <defs><linearGradient id="bg" x2="0" y2="1"><stop stopColor={kind==="sky"?"#1a2a51":"#11152c"}/><stop offset="1" stopColor={kind==="sky"?"#080d1e":"#03040b"}/></linearGradient><radialGradient id="glow"><stop stopColor={kind==="void"?"#9d56ff":"#3553a5"} stopOpacity=".75"/><stop offset="1" stopColor="#080b18" stopOpacity="0"/></radialGradient></defs>
 <rect width="1080" height="1920" fill="url(#bg)"/><ellipse cx="540" cy="930" rx="620" ry="720" fill="url(#glow)"/>
 {kind!=="sky"&&<g fill="#171b32" stroke="#353959" strokeWidth="5"><path d="M0 1050 0 520 130 400 235 530 235 1920H0Z"/><path d="M845 1920V560L940 420 1080 540V1920Z"/><path d="M300 1920V880L385 790 470 880V1920Z" opacity=".7"/></g>}
 {kind==="sky"&&<><circle cx="820" cy="300" r="170" fill="#b9c8ff" opacity=".1"/><path d="M0 1320 Q250 1160 540 1320T1080 1300V1920H0Z" fill="#0c1428"/></>}
 <g opacity=".35" stroke="#8e86ca" strokeWidth="3" fill="none"><path d="M0 1500 Q540 1350 1080 1500"/><path d="M0 1550 Q540 1400 1080 1550"/></g><Dust seed={seed}/>
 </svg>;

const Person:React.FC<{x:number;y:number;scale?:number;type:"kai"|"vard"|"mira";pose?:string;glow?:number}> = ({x,y,scale=1,type,pose="stand",glow=0})=>{
 const kai=type==="kai",vard=type==="vard",hair=kai?"#171526":vard?"#9e283c":"#e6e6f5",coat=kai?"#151827":vard?"#341322":"#dbe9ff",aura=kai?C.violet:vard?C.red:C.blue;
 const lean=pose==="attack"?-24:pose==="hit"?18:0;
 return <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${lean} 0 0)`}>
  {glow>0&&<ellipse cy="-110" rx={100+glow*25} ry={190+glow*20} fill={aura} opacity={glow*.12} filter="url(#blur)"/>}
  <path d="M-62 -80 Q-115 10 -100 145 L100 145 Q110 0 58 -80Z" fill={coat} stroke="#7780a8" strokeWidth="5"/>
  <path d="M-38 -78 0 15 40 -78" fill="none" stroke={aura} strokeWidth="8" opacity=".8"/>
  <path d="M-47 -170 Q-70 -255 0 -260 Q75 -245 52 -155 L40 -90 -42 -90Z" fill="#d7a58e"/>
  <path d={kai?"M-55 -168 Q-105 -275 -20 -290 L-55 -250 Q5 -325 35 -270 Q105 -250 60 -150 L45 -195 12 -175 -5 -220 -30 -180Z":vard?"M-58 -165 Q-100 -270 -15 -285 Q70 -300 65 -170 L42 -210 12 -175 -8 -230 -30 -190Z":"M-55 -175 Q-85 -280 -10 -290 Q65 -290 55 -170 L25 -210 0 -185 -25 -215Z"} fill={hair} stroke="#080b18" strokeWidth="7"/>
  <path d="M-35 -142 Q0 -158 38 -142" stroke="#35263a" strokeWidth="5" fill="none"/>
  <path d="M-36 -126h23 M15 -126h22" stroke={kai?"#bda6ff":vard?"#ff6877":"#8edbff"} strokeWidth="7" strokeLinecap="round"/>
  <path d="M-25 -95 Q0 -82 25 -95" stroke="#6b3b42" strokeWidth="4" fill="none"/>
  <path d="M-95 5 -150 95 -130 112 -60 45 M95 5 150 95 130 112 60 45" fill={coat} stroke="#7780a8" strokeWidth="12" strokeLinejoin="round"/>
  <path d="M-30 145 -55 260 -5 260 10 145 M30 145 45 260 95 260 60 145" fill="#111522" stroke="#59617f" strokeWidth="7"/>
 </g>
};

const FX:React.FC<{power:number;color:string;frame:number}> = ({power,color,frame})=><g transform={`translate(540 960) rotate(${frame*2})`} opacity={power}>
 <ellipse rx={100+power*210} ry={220+power*310} fill="none" stroke={color} strokeWidth={8+power*12} strokeDasharray="45 28"/>
 <ellipse rx={180+power*180} ry={90+power*180} fill="none" stroke="#fff" strokeWidth="4" opacity=".6"/>
 {Array.from({length:18},(_,i)=><path key={i} d={`M0 -${220+power*300} L${Math.sin(i*2.4+frame*.1)*80} -${430+power*560}`} stroke={color} strokeWidth={3+power*5} opacity=".65" transform={`rotate(${i*20})`}/>)}
 </g>;

const Caption:React.FC<{children:string}> = ({children})=><div style={{position:"absolute",bottom:240,left:65,right:65,textAlign:"center",fontFamily:"Arial,sans-serif",fontWeight:900,fontSize:48,color:"#fff",textShadow:"0 4px 4px #000,0 0 20px #8c68ff",letterSpacing:1}}>{children}</div>;

const Shot:React.FC<{kind:"ruin"|"void"|"sky";seed:number;title?:string;children:React.ReactNode}> = ({kind,seed,title,children})=><AbsoluteFill style={{overflow:"hidden",background:C.ink}}><Backdrop kind={kind} seed={seed}/>{children}{title&&<Caption>{title}</Caption>}</AbsoluteFill>;

const Intro:React.FC=()=>{const f=useCurrentFrame();return <Shot kind="ruin" seed={1} title="СЕМЬ ПЕЧАТЕЙ"><div style={{position:"absolute",top:350,left:0,right:0,textAlign:"center",fontSize:35,color:"#c9c6e8",letterSpacing:12}}>СЕРИЯ 01 · НЕ ТРОГАЙ ЕЁ</div><div style={{position:"absolute",top:720,left:0,right:0,textAlign:"center",transform:`scale(${1+Math.sin(f/8)*.04})`}}><div style={{fontSize:180,color:"#b99aff",textShadow:"0 0 60px #985cff"}}>VII</div><div style={{fontSize:30,letterSpacing:10,color:"#e9e5ff"}}>ЗАПЕЧАТАННАЯ СИЛА</div></div></Shot>};
const Ruin:React.FC=()=>{const f=useCurrentFrame();return <Shot kind="ruin" seed={2}><Person x={300+interpolate(f,[0,130],[0,130],clamp)} y={1450} type="kai" scale={1.25}/><Person x={790} y={1470} type="mira" scale={1}/><div style={{position:"absolute",top:250,left:70,fontSize:40,color:"#d9d8ee"}}>МИРА: «Кай… уходи!»</div></Shot>};
const Villain:React.FC=()=>{const f=useCurrentFrame();return <Shot kind="ruin" seed={3}><Person x={790-interpolate(f,[0,90],[0,150],clamp)} y={1440} type="vard" scale={1.4} pose="stand"/><Person x={270} y={1480} type="kai" scale={1.1}/><div style={{position:"absolute",top:300,left:60,right:60,textAlign:"center",fontSize:52,color:"#ff8090",fontWeight:900}}>ВАРД: «Отдай девчонку.»</div><FX power={.35+Math.sin(f/8)*.1} color={C.red} frame={f}/></Shot>};
const Clash:React.FC=()=>{const f=useCurrentFrame();const x=interpolate(f,[0,35,70,110],[250,470,720,540],clamp);return <Shot kind="void" seed={4}><Person x={x} y={1430} type="kai" scale={1.35} pose="attack"/><Person x={930-x*.35} y={1410} type="vard" scale={1.35} pose="hit"/><div style={{position:"absolute",top:500,left:0,right:0,textAlign:"center",fontSize:110,fontWeight:900,color:"#fff",textShadow:"0 0 30px #ff4560"}}>{f%20<10?"БУМ!":"!"}</div><FX power={.45+Math.abs(Math.sin(f/5))*.3} color={f%2?C.violet:C.red} frame={f}/></Shot>};
const Awakening:React.FC=()=>{const f=useCurrentFrame();const p=interpolate(f,[0,35,100],[0,1,1],clamp);return <Shot kind="void" seed={5} title="СЕДЬМАЯ ПЕЧАТЬ ПРОСНУЛАСЬ"><Person x={540} y={1480} type="kai" scale={1.55} glow={p} pose="stand"/><FX power={p} color={C.violet} frame={f}/><div style={{position:"absolute",top:260,left:0,right:0,textAlign:"center",fontSize:54,color:"#fff",fontWeight:900,textShadow:"0 0 30px #9d5cff"}}>«Я СКАЗАЛ… НЕ ТРОГАЙ ЕЁ!»</div></Shot>};
const Cliff:React.FC=()=>{const f=useCurrentFrame();return <Shot kind="sky" seed={6}><Person x={540} y={1480} type="kai" scale={1.25}/><div style={{position:"absolute",top:260,left:50,right:50,textAlign:"center",fontSize:44,color:"#e5ddff"}}>ГОЛОС ИЗ ТЬМЫ</div><div style={{position:"absolute",top:390,left:50,right:50,textAlign:"center",fontSize:54,color:"#fff",fontWeight:900}}>«Седьмая печать…<br/>значит, пророчество началось.»</div><div style={{position:"absolute",bottom:380,left:0,right:0,textAlign:"center",fontSize:40,color:"#b99aff",letterSpacing:8,opacity:.6+Math.sin(f/8)*.3}}>ПРОДОЛЖЕНИЕ СЛЕДУЕТ</div></Shot>};

export const SevenSealsEpisode:React.FC=()=>{const {fps}=useVideoConfig();return <AbsoluteFill style={{background:"#050611"}}><Sequence from={0} durationInFrames={90}><Intro/></Sequence><Sequence from={90} durationInFrames={210}><Ruin/></Sequence><Sequence from={300} durationInFrames={210}><Villain/></Sequence><Sequence from={510} durationInFrames={300}><Clash/></Sequence><Sequence from={810} durationInFrames={300}><Awakening/></Sequence><Sequence from={1110} durationInFrames={240}><Cliff/></Sequence><Audio src={staticFile("audio/episode.wav")} volume={0.85}/></AbsoluteFill>};
