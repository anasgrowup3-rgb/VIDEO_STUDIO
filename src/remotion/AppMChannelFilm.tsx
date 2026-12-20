import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

type Word = { text: string; at: number };
const words: Word[][] = [
 [{text:"ТЕХНОЛОГИИ —",at:8},{text:"ЭТО БОЛЬШЕ.",at:22}],
 [{text:"ТВОИ",at:4},{text:"ВОЗМОЖНОСТИ",at:14},{text:"РАСТУТ.",at:30}],
 [{text:"ИИ.",at:4},{text:"ПРИЛОЖЕНИЯ.",at:17},{text:"ИДЕИ.",at:34}],
 [{text:"ПРОБУЙ.",at:4},{text:"СОЗДАВАЙ.",at:18},{text:"ОТКРЫВАЙ.",at:34}],
 [{text:"ОБЗОРЫ.",at:4},{text:"ЭКСПЕРИМЕНТЫ.",at:17},{text:"ПРОЕКТЫ.",at:35}],
 [{text:"ОТКРОЙ БОЛЬШЕ",at:7},{text:"ВОЗМОЖНОСТЕЙ.",at:22}]
];
const WordLine:React.FC<{items:Word[];start:number;size?:number;top?:number}> = ({items,start,size=72,top=270})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 return <div style={{position:"absolute",top,left:40,right:40,display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"8px 20px",maxWidth:960,textAlign:"center",lineHeight:1.04,margin:"0 auto"}}>
 {items.map((w,i)=>{const d=f-start-w.at,p=spring({frame:Math.max(0,d),fps,config:{damping:16,stiffness:190,mass:.58}}),o=interpolate(d,[-3,0,7],[0,0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}),b=interpolate(d,[0,10],[14,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});return <span key={i} style={{opacity:o,filter:"blur("+b+"px)",transform:"translateY("+((1-p)*34)+"px) scale("+(.92+p*.08)+")",fontSize:size,fontWeight:850,letterSpacing:"-.06em",color:i===items.length-1?"#7CE8F2":"#F4F7FF",textShadow:"0 10px 45px #0005"}}>{w.text}</span>})}
 </div>;
};
const Backdrop:React.FC<{children:React.ReactNode;tone?:string}>=({children,tone="#07111F"})=>{
 const f=useCurrentFrame(),drift=Math.sin(f/55)*36;
 return <AbsoluteFill style={{background:tone,overflow:"hidden",fontFamily:"Inter,Arial,sans-serif"}}>
 <div style={{position:"absolute",width:980,height:980,left:-390+drift,top:-460,borderRadius:"50%",background:"radial-gradient(circle,#2359A64D 0%,#0B1D3A16 44%,transparent 72%)",filter:"blur(22px)"}}/>
 <div style={{position:"absolute",width:850,height:850,right:-400-drift,bottom:-390,borderRadius:"50%",background:"radial-gradient(circle,#0D8EAD3D 0%,transparent 68%)",filter:"blur(28px)"}}/>
 <div style={{position:"absolute",inset:0,opacity:.13,backgroundImage:"linear-gradient(#8AB8F5 1px,transparent 1px),linear-gradient(90deg,#8AB8F5 1px,transparent 1px)",backgroundSize:"90px 90px",maskImage:"linear-gradient(180deg,transparent,#000 35%,#000 80%,transparent)"}}/>
 <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,#02061155,transparent 32%,#02061177)"}}/>{children}
 </AbsoluteFill>;
};
const Hero:React.FC<{x:number;y:number;size?:number;start:number;pose?:number}> = ({x,y,size=500,start,pose=0})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:Math.max(0,f-start),fps,config:{damping:13,stiffness:90,mass:.85}}),bob=Math.sin((f-start)/13)*12,sx=pose===1?1.18:pose===2?.84:1,sy=pose===1?.84:pose===2?1.16:1,blink=(f%113)>108;
 return <div style={{position:"absolute",left:x-size/2,top:y-size/2+bob,width:size,height:size,opacity:p,transform:"translateY("+((1-p)*130)+"px) scale("+sx+","+sy+") rotate("+Math.sin((f-start)/24)*3+"deg)",filter:"drop-shadow(0 42px 80px #0008)"}}>
 <svg viewBox="0 0 520 520" width="100%" height="100%" style={{overflow:"visible"}}>
 <defs><radialGradient id="appmOrb" cx="32%" cy="24%" r="78%"><stop offset="0%" stopColor="#F7FFFF"/><stop offset="18%" stopColor="#B9F7FF"/><stop offset="48%" stopColor="#5DAEFF"/><stop offset="78%" stopColor="#3153C7"/><stop offset="100%" stopColor="#101C65"/></radialGradient><linearGradient id="appmRim" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#FFFFFF" stopOpacity=".95"/><stop offset=".42" stopColor="#8EEBFF" stopOpacity=".35"/><stop offset="1" stopColor="#4B65FF" stopOpacity=".12"/></linearGradient><filter id="appmGlow"><feGaussianBlur stdDeviation="18"/></filter></defs>
 <ellipse cx="260" cy="270" rx="210" ry="210" fill="#54BFFF" opacity=".2" filter="url(#appmGlow)"/>
 <path d="M260 30 C385 30 490 130 490 258 C490 390 390 490 260 490 C128 490 30 390 30 258 C30 130 130 30 260 30Z" fill="url(#appmOrb)" stroke="url(#appmRim)" strokeWidth="5"/>
 <ellipse cx="175" cy="120" rx="80" ry="38" fill="#FFFFFF" opacity=".24" transform="rotate(-28 175 120)"/>
 <path d="M85 270 C110 120 245 75 360 115" fill="none" stroke="#FFFFFF" strokeOpacity=".22" strokeWidth="8" strokeLinecap="round"/>
 <ellipse cx="192" cy="245" rx="21" ry={blink?3:29} fill="#071A43"/><ellipse cx="326" cy="245" rx="21" ry={blink?3:29} fill="#071A43"/>
 <circle cx="185" cy="235" r="7" fill="#FFFFFF"/><circle cx="319" cy="235" r="7" fill="#FFFFFF"/>
 <path d="M218 320 Q260 350 302 320" fill="none" stroke="#09275D" strokeWidth="13" strokeLinecap="round"/>
 <ellipse cx="138" cy="300" rx="25" ry="13" fill="#FFB6C7" opacity=".35"/><ellipse cx="382" cy="300" rx="25" ry="13" fill="#FFB6C7" opacity=".35"/>
 </svg></div>;
};
const Panel:React.FC<{x:number;y:number;width:number;height:number;start:number;kind:number;angle?:number}> = ({x,y,width,height,start,kind,angle=0})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:Math.max(0,f-start),fps,config:{damping:16,stiffness:105}}),title=kind===0?"ИИ":kind===1?"ПРИЛОЖЕНИЯ":"СВОИ ПРОЕКТЫ";
 return <div style={{position:"absolute",left:x-width/2,top:y-height/2,width,height,borderRadius:42,padding:28,background:"linear-gradient(145deg,#FFFFFF22,#A6CFFF0C)",border:"1px solid #D8F1FF55",boxShadow:"0 35px 100px #0008,inset 0 1px 0 #FFFFFF55",backdropFilter:"blur(16px)",transform:"perspective(1100px) translateY("+((1-p)*110)+"px) rotateZ("+angle+"deg) rotateY("+((1-p)*18)+"deg) scale("+(0.86+p*.14)+")",opacity:p}}>
 <div style={{fontSize:22,letterSpacing:4,fontWeight:800,color:"#A7CFFF"}}>{title}</div>
 {kind===0?<div style={{height:height-110,display:"grid",placeItems:"center"}}><svg viewBox="0 0 260 220" width="100%"><g stroke="#8DE9FF" strokeWidth="4" opacity=".8"><path d="M130 34 55 90 205 90 80 180 180 180 130 34M55 90 80 180M205 90 180 180"/></g>{[[130,34],[55,90],[205,90],[80,180],[180,180],[130,115]].map(([cx,cy],i)=><circle key={i} cx={cx} cy={cy} r={i===5?25:12} fill={i===5?"#B8F8FF":"#5E9EFF"} stroke="#E6FFFF" strokeWidth="3"/>)}</svg></div>:kind===1?<div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:18,height:height-110,flexWrap:"wrap"}}>{["✦","◉","⌘","◇"].map((s,i)=><div key={i} style={{width:92,height:92,borderRadius:26,display:"grid",placeItems:"center",fontSize:48,color:"#F7FCFF",background:["linear-gradient(145deg,#64C8FF,#2860C7)","linear-gradient(145deg,#A3E5F3,#3866B7)","linear-gradient(145deg,#A68BFF,#4A4CB6)","linear-gradient(145deg,#73E4C3,#277F88)"][i],boxShadow:"0 16px 30px #0005"}}>{s}</div>)}</div>:<div style={{display:"grid",placeItems:"center",height:height-110}}><div style={{width:"86%",height:230,borderRadius:26,background:"linear-gradient(135deg,#1A3A64,#0A1426)",border:"1px solid #8FCBFF66",boxShadow:"0 20px 50px #0006",display:"grid",placeItems:"center"}}><div style={{fontSize:112,fontWeight:900,color:"#9FEAFF",letterSpacing:-9}}>M+</div></div></div>}
 </div>;
};
const Tag:React.FC<{children:string}>=({children})=><div style={{position:"absolute",top:104,left:70,right:70,textAlign:"center",fontSize:20,fontWeight:800,letterSpacing:5,color:"#8FAFD9"}}>{children}</div>;
const Scene:React.FC<{start:number;end:number;index:number}> = ({start,end,index})=>{
 const f=useCurrentFrame(),local=f-start,op=Math.min(interpolate(f,[start,start+9],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}),interpolate(f,[end-9,end],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}));
 return <AbsoluteFill style={{opacity:op}}><Backdrop tone={index===5?"#030812":index===2?"#06152A":"#07111F"}>
 {index===0&&<><Tag>APP M / DIGITAL FRONTIER</Tag><WordLine items={words[0]} start={start} size={76}/><Hero x={540} y={1120} size={720} start={start+3}/><div style={{position:"absolute",bottom:150,left:0,right:0,textAlign:"center",fontSize:23,letterSpacing:4,color:"#9DB5D4"}}>ТЕХНОЛОГИИ, КОТОРЫЕ МЕНЯЮТ ВОЗМОЖНОСТИ</div></>}
 {index===1&&<><Tag>НЕ СТОЙ НА МЕСТЕ</Tag><WordLine items={words[1]} start={start} size={70}/><div style={{position:"absolute",left:-120,top:770,width:1320,height:220,transform:"rotate(-13deg)",borderRadius:45,background:"linear-gradient(90deg,#152640,#45678C,#102039)",border:"2px solid #B9E9FF66",boxShadow:"0 35px 100px #000A"}}/><Hero x={540} y={1120} size={700} start={start+2} pose={1}/><div style={{position:"absolute",bottom:180,left:0,right:0,textAlign:"center",fontSize:24,color:"#A9C5E5",letterSpacing:3}}>СМОТРИ ДАЛЬШЕ. ПРОБУЙ НОВОЕ.</div></>}
 {index===2&&<><Tag>НОВЫЕ ИНСТРУМЕНТЫ</Tag><WordLine items={words[2]} start={start} size={76}/><div style={{position:"absolute",left:110,right:110,top:650,height:930,borderRadius:"50%",border:"3px solid #72DDF788",boxShadow:"0 0 90px #2F9FEA44,inset 0 0 80px #2F9FEA33",transform:"rotate("+local*-.35+"deg) scale("+(1+Math.sin(local/18)*.025)+")"}}/><Panel x={540} y={1130} width={610} height={500} start={start+8} kind={0}/><Hero x={540} y={1010} size={500} start={start+1}/></>}
 {index===3&&<><Tag>ПРОСТРАНСТВО ДЛЯ ИДЕЙ</Tag><WordLine items={words[3]} start={start} size={70}/><Panel x={250} y={1110} width={430} height={520} start={start+2} kind={1} angle={-8}/><Panel x={820} y={1080} width={430} height={520} start={start+10} kind={0} angle={8}/><Hero x={540} y={1220} size={500} start={start+5}/><div style={{position:"absolute",top:1580,left:0,right:0,textAlign:"center",fontSize:24,color:"#A6C6E8",letterSpacing:3}}>ПОЛЕЗНОЕ — В ОДНОМ МЕСТЕ</div></>}
 {index===4&&<><Tag>ОТ ИДЕИ К РЕЗУЛЬТАТУ</Tag><WordLine items={words[4]} start={start} size={66}/><Panel x={540} y={1120} width={760} height={720} start={start+3} kind={2}/><Hero x={540} y={1370} size={420} start={start+12} pose={2}/><div style={{position:"absolute",bottom:130,left:0,right:0,textAlign:"center",fontSize:24,color:"#A6C6E8",letterSpacing:3}}>ОБЗОРЫ • ЭКСПЕРИМЕНТЫ • СОЗДАНИЕ</div></>}
 {index===5&&<><div style={{position:"absolute",top:260,left:0,right:0,textAlign:"center",fontSize:28,fontWeight:800,letterSpacing:12,color:"#91B9F0"}}>APP M</div><Hero x={540} y={770} size={480} start={start+2}/><WordLine items={words[5]} start={start} size={67} top={1060}/><div style={{position:"absolute",bottom:270,left:90,right:90,textAlign:"center",padding:"30px 20px",borderRadius:34,background:"linear-gradient(145deg,#FFFFFF18,#A5D7FF0A)",border:"1px solid #C8EDFF66",boxShadow:"0 25px 90px #0008"}}><div style={{fontSize:22,fontWeight:750,letterSpacing:5,color:"#A9C9E9"}}>ПОДПИСЫВАЙСЯ НА КАНАЛ</div><div style={{fontSize:58,fontWeight:900,letterSpacing:-2,color:"#FFFFFF",marginTop:18}}>@app_1m</div><div style={{fontSize:22,color:"#9EB8D8",marginTop:14}}>Открой больше возможностей.</div></div></>}
 </Backdrop></AbsoluteFill>;
};
export const AppMChannelFilm:React.FC=()=>{
 const audio=[{at:0,file:"appm-hit.wav",volume:.5},{at:92,file:"appm-impact.wav",volume:.42},{at:184,file:"appm-portal.wav",volume:.48},{at:302,file:"appm-click.wav",volume:.4},{at:425,file:"appm-rise.wav",volume:.42},{at:520,file:"appm-hit.wav",volume:.55},{at:555,file:"appm-click.wav",volume:.35}],starts=[0,90,180,300,420,510],ends=[90,180,300,420,510,600];
 return <AbsoluteFill style={{background:"#030812"}}><Audio src={staticFile("assets/appm/appm-music.wav")} volume={.82}/>{audio.map((a,i)=><Sequence key={i} from={a.at} durationInFrames={30}><Audio src={staticFile("assets/appm/"+a.file)} volume={a.volume}/></Sequence>)}{starts.map((s,i)=><Sequence key={i} from={s} durationInFrames={ends[i]-s}><Scene start={0} end={ends[i]-s} index={i}/></Sequence>)}</AbsoluteFill>;
};
