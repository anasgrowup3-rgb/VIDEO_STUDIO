import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],clamp);
const textStyle:React.CSSProperties={position:"absolute",left:48,right:48,top:190,textAlign:"center",fontSize:58,lineHeight:1.08,fontWeight:900,letterSpacing:-2,color:"#F7FAFF",textShadow:"0 8px 35px #0008"};
const Appi:React.FC<{x:number;y:number;s:number;f:number;emotion?:string}> = ({x,y,s,f,emotion="curious"})=>{
 const hop=Math.abs(Math.sin(f/8))*34,tilt=Math.sin(f/17)*5,blink=(f%97)>92;
 return <div style={{position:"absolute",left:x-s/2,top:y-s/2-hop,width:s,height:s,transform:"rotate("+tilt+"deg)",filter:"drop-shadow(0 26px 30px #001a2b88)"}}>
 <svg viewBox="0 0 400 430" width="100%" height="100%" style={{overflow:"visible"}}>
 <defs><linearGradient id="appiBody" x2=".9" y2="1"><stop stopColor="#9BFFF3"/><stop offset=".4" stopColor="#35D7D0"/><stop offset="1" stopColor="#087E9D"/></linearGradient></defs>
 <path d="M200 65V24Q200 4 220 4" fill="none" stroke="#9BFFF3" strokeWidth="13" strokeLinecap="round"/><circle cx="224" cy="4" r="12" fill="#DFFFFC"/>
 <rect x="42" y="65" width="316" height="300" rx="82" fill="url(#appiBody)" stroke="#D9FFFA" strokeWidth="8"/>
 <path d="M78 110Q135 68 205 88" fill="none" stroke="#FFFFFF" strokeWidth="15" opacity=".3" strokeLinecap="round"/>
 <ellipse cx="145" cy="205" rx="17" ry={blink?2:25} fill="#07364C"/><ellipse cx="255" cy="205" rx="17" ry={blink?2:25} fill="#07364C"/>
 <circle cx="140" cy="196" r="6" fill="white"/><circle cx="250" cy="196" r="6" fill="white"/>
 {emotion==="surprised"?<ellipse cx="200" cy="270" rx="17" ry="24" fill="#06394B"/>:<path d="M170 266Q200 292 230 266" fill="none" stroke="#06394B" strokeWidth="10" strokeLinecap="round"/>}
 <path d="M105 360 92 402M295 360 308 402" stroke="#0D8296" strokeWidth="22" strokeLinecap="round"/>
 </svg></div>;
};
const Neuro:React.FC<{x:number;y:number;s:number;f:number;emotion?:string}> = ({x,y,s,f,emotion="thinking"})=>{
 const pulse=1+Math.sin(f/9)*.045;
 return <div style={{position:"absolute",left:x-s/2,top:y-s/2,width:s,height:s,transform:"scale("+pulse+")",filter:"drop-shadow(0 24px 42px #40108077)"}}>
 <svg viewBox="0 0 440 440" width="100%" height="100%" style={{overflow:"visible"}}>
 <defs><radialGradient id="neuroCore"><stop stopColor="#F5E9FF"/><stop offset=".32" stopColor="#C99AFF"/><stop offset="1" stopColor="#7133C5"/></radialGradient></defs>
 <g stroke="#DCC0FF" strokeWidth="7" opacity=".9"><path d="M220 220 220 42M220 220 370 305M220 220 70 305"/></g>
 {[0,1,2].map((i)=>{const a=f*.055+i*Math.PI*2/3;return <circle key={i} cx={220+178*Math.cos(a)} cy={220+178*Math.sin(a)} r="23" fill="#E7C7FF" stroke="#7A35C5" strokeWidth="6"/>})}
 <circle cx="220" cy="220" r="137" fill="url(#neuroCore)" stroke="#F4E6FF" strokeWidth="8"/>
 <ellipse cx="177" cy="210" rx="15" ry="23" fill="#311052"/><ellipse cx="263" cy="210" rx="15" ry="23" fill="#311052"/>
 <circle cx="172" cy="202" r="6" fill="white"/><circle cx="258" cy="202" r="6" fill="white"/>
 {emotion==="surprised"?<ellipse cx="220" cy="275" rx="17" ry="23" fill="#311052"/>:<path d="M190 270Q220 290 250 270" stroke="#311052" strokeWidth="10" fill="none" strokeLinecap="round"/>}
 </svg></div>;
};
const Loupe:React.FC<{x:number;y:number;s:number;f:number;emotion?:string}> = ({x,y,s,f,emotion="inspect"})=>{
 const angle=Math.sin(f/20)*10;
 return <div style={{position:"absolute",left:x-s/2,top:y-s/2,width:s,height:s,transform:"rotate("+angle+"deg)",filter:"drop-shadow(0 25px 35px #35190077)"}}>
 <svg viewBox="0 0 440 520" width="100%" height="100%" style={{overflow:"visible"}}>
 <defs><radialGradient id="loupeGlass"><stop stopColor="#FFF6D6" stopOpacity=".9"/><stop offset=".55" stopColor="#F7B84B" stopOpacity=".6"/><stop offset="1" stopColor="#B65A13" stopOpacity=".85"/></radialGradient></defs>
 <path d="M285 300 390 455Q410 488 382 505Q355 520 335 490L220 330" fill="none" stroke="#B96819" strokeWidth="48" strokeLinecap="round"/>
 <circle cx="205" cy="205" r="156" fill="#E6A63A" stroke="#FFE4A0" strokeWidth="18"/>
 <circle cx="205" cy="205" r="126" fill="url(#loupeGlass)" stroke="#FFF0C6" strokeWidth="7"/>
 <path d="M100 130Q155 65 230 88" stroke="#FFFFFF" strokeWidth="16" opacity=".55" fill="none" strokeLinecap="round"/>
 <ellipse cx="166" cy="196" rx="14" ry="22" fill="#542B0B"/><ellipse cx="242" cy="196" rx="14" ry="22" fill="#542B0B"/>
 <circle cx="161" cy="189" r="5" fill="white"/><circle cx="237" cy="189" r="5" fill="white"/>
 {emotion==="doubt"?<path d="M175 270Q205 255 235 270" stroke="#542B0B" strokeWidth="9" fill="none"/>:<path d="M175 260Q205 284 235 260" stroke="#542B0B" strokeWidth="9" fill="none" strokeLinecap="round"/>}
 </svg></div>;
};
const Back:React.FC<{tone:string;f:number}> = ({tone,f})=><AbsoluteFill style={{background:tone,overflow:"hidden"}}>
 <div style={{position:"absolute",inset:-200,opacity:.22,backgroundImage:"linear-gradient(115deg,transparent 20%,#FFFFFF 20.2%,transparent 20.7%,transparent 54%,#FFFFFF 54.2%,transparent 54.6%)",transform:"translateX("+Math.sin(f/35)*90+"px)"}}/>
 <div style={{position:"absolute",width:900,height:900,left:-300,top:250,borderRadius:"50%",background:"radial-gradient(circle,#FFFFFF22,transparent 68%)",filter:"blur(30px)"}}/>
 <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(#FFFFFF22 1px,transparent 1px)",backgroundSize:"36px 36px",opacity:.2}}/>
 </AbsoluteFill>;
const App1mV3Scene:React.FC<{index:number;start:number}> = ({index,start})=>{
 const f=useCurrentFrame(),t=f+start,local=f;
 const tones=["#062C3B","#30204C","#073A4B","#4A183B","#092C54","#071426"];
 const captions=["ПОТОК НОВЫХ ПРИЛОЖЕНИЙ","ПРОВЕРЯЙ КАЖДОЕ ПРИЛОЖЕНИЕ","ИИ И НЕЙРОСЕТИ","ОБЗОРЫ И ЭКСПЕРИМЕНТЫ","СОБСТВЕННЫЕ ПРОЕКТЫ","ПОДПИСАТЬСЯ · @app_1m"];
 const base=<Back tone={tones[index]} f={t}/>;
 const label=<div style={{...textStyle,opacity:index===5?0:1}}>{captions[index]}</div>;
 const appi=<Appi x={index===0?540:index===1?380:index===2?390:index===3?330:330} y={index===0?1050:1120} s={index===0?900:700} f={t} emotion={index===2?"surprised":index===3?"surprised":"curious"}/>;
 const loupe=<Loupe x={index===1?720:index===3?720:720} y={index===1?1100:1130} s={index===1?820:640} f={t} emotion={index===3?"doubt":"inspect"}/>;
 const neuro=<Neuro x={index===2?720:760} y={index===2?1070:1120} s={index===2?760:620} f={t} emotion={index===3?"surprised":"thinking"}/>;
 return <AbsoluteFill>{base}{label}
 {index===0&&<>{Array.from({length:12},(_,i)=><div key={i} style={{position:"absolute",left:50+(i%4)*250,top:650+Math.floor(i/4)*230,width:145,height:145,borderRadius:36,background:"linear-gradient(145deg,#8BFFF0,#1284A0)",border:"5px solid #D9FFFA",boxShadow:"0 20px 30px #0018",transform:"rotate("+(i*11-20)+"deg) scale("+(0.8+((t+i)%9)/25)+")"}}/>)}{appi}</>}
 {index===1&&<>{appi}{loupe}{[0,1,2,3].map((i)=><div key={i} style={{position:"absolute",left:130+i*215,top:760+(i%2)*170,fontSize:94,fontWeight:900,color:i%2?"#FF7E86":"#9AFFCE",textShadow:"0 10px 30px #0008"}}>{i%2?"×":"✓"}</div>)}</>}
 {index===2&&<>{appi}<div style={{position:"absolute",left:170,right:170,top:600,height:270,borderRadius:52,background:"#E9F5FF",border:"7px solid #FFFFFF",boxShadow:"0 30px 80px #0007"}}><div style={{fontSize:54,color:"#24324C",padding:45,fontWeight:800}}>•••</div></div>{neuro}</>}
 {index===3&&<>{appi}{loupe}{neuro}<div style={{position:"absolute",left:100,right:100,bottom:190,height:230,borderRadius:42,background:"#FFFFFF1C",border:"3px solid #FFFFFF77",display:"grid",placeItems:"center",fontSize:58,fontWeight:900,color:"#FFF"}}>ОШИБКА?!</div></>}
 {index===4&&<>{appi}{loupe}{neuro}<div style={{position:"absolute",left:105,right:105,bottom:170,height:220,borderRadius:38,background:"#07172DDD",border:"4px solid #A8F6E9",padding:30,boxSizing:"border-box"}}><div style={{fontSize:48,fontWeight:900,color:"#FFF"}}>APP READY</div><div style={{height:28,marginTop:30,background:"#29445A",borderRadius:20,overflow:"hidden"}}><div style={{width:Math.min(100,Math.max(0,(t-450)*1.15))+"%",height:"100%",background:"#57E8D7"}}/></div><div style={{fontSize:44,color:"#9DFFE9",fontWeight:900,marginTop:14}}>ГОТОВО</div></div></>}
 {index===5&&<><div style={{position:"absolute",top:210,left:0,right:0,textAlign:"center",fontSize:76,fontWeight:950,color:"#FFF"}}>APP M</div><Appi x={300} y={880} s={500} f={t}/><Neuro x={540} y={800} s={500} f={t}/><Loupe x={790} y={880} s={500} f={t}/><div style={{position:"absolute",left:75,right:75,bottom:210,height:200,borderRadius:48,background:"linear-gradient(100deg,#A5FFF2,#D6B2FF,#FFD58A)",boxShadow:"0 25px 90px #0009",display:"grid",placeItems:"center",fontSize:54,fontWeight:950,color:"#102036"}}>ПОДПИСАТЬСЯ · @app_1m</div></>}
 </AbsoluteFill>;
};

const TransitionFx:React.FC=()=>{
 const f=useCurrentFrame();
 const cuts=[90,210,330,450,540];
 return <AbsoluteFill style={{pointerEvents:"none",overflow:"hidden"}}>{cuts.map((c,i)=>{
 const p=interpolate(f,[c-9,c,c+9],[0,1,0],clamp);
 const scale=interpolate(f,[c-9,c+9],[.12,1.8],clamp);
 const blur=interpolate(Math.abs(f-c),[0,9],[0,20],clamp);
 const base:React.CSSProperties={position:"absolute",left:"50%",top:"50%",opacity:p,filter:"blur("+blur+"px)",transform:"translate(-50%,-50%)"};
 if(i===0)return <div key={i} style={{...base,width:520,height:520,borderRadius:110,background:"linear-gradient(145deg,#A5FFF4,#22B9C7)",boxShadow:"0 0 120px #8AFFF2",transform:"translate(-50%,-50%) translateY("+((c-f)*24)+"px) rotate("+(f-c)*6+"deg)"}}/>;
 if(i===1)return <div key={i} style={{...base,width:scale*820,height:scale*820,borderRadius:"50%",border:"38px solid #FFD38A",boxShadow:"0 0 100px #FFC66C,inset 0 0 80px #FFF4D6",background:"#FFF4D633"}}/>;
 if(i===2)return <div key={i} style={{...base,width:scale*900,height:scale*900,borderRadius:"50%",border:"28px solid #D6A7FF",boxShadow:"0 0 140px #A45BFF,inset 0 0 80px #E6C5FF"}}/>;
 if(i===3)return <div key={i} style={{...base,width:scale*780,height:scale*780,borderRadius:interpolate(f,[c-9,c+9],[90,4],clamp),background:"#5EE8E0",boxShadow:"0 0 120px #6BFFF2"}}/>;
 return <div key={i} style={{position:"absolute",left:0,right:0,top:"50%",height:interpolate(f,[c-9,c,c+9],[8,620,8],clamp),opacity:p,filter:"blur(24px)",background:"linear-gradient(90deg,transparent,#FFF,#8DF6FF,#FFF,transparent)",transform:"translateY(-50%) rotate(-12deg)",boxShadow:"0 0 100px #8CFBFF"}}/>;
 })}</AbsoluteFill>;
};

export const App1mV3:React.FC=()=>{
 const f=useCurrentFrame();
 const cuts=[0,90,210,330,450,540],ends=[90,210,330,450,540,600];
 const fx=[{at:0,file:"appm-hit.wav",v:.55},{at:78,file:"appm-rise.wav",v:.45},{at:90,file:"appm-impact.wav",v:.5},{at:198,file:"appm-portal.wav",v:.5},{at:210,file:"appm-impact.wav",v:.5},{at:318,file:"appm-portal.wav",v:.48},{at:330,file:"appm-impact.wav",v:.5},{at:438,file:"appm-rise.wav",v:.42},{at:450,file:"appm-click.wav",v:.5},{at:510,file:"appm-hit.wav",v:.45},{at:528,file:"appm-rise.wav",v:.4},{at:540,file:"appm-impact.wav",v:.58},{at:552,file:"appm-click.wav",v:.35}];
 return <AbsoluteFill style={{background:"#071426"}}><Audio src={staticFile("assets/appm/appm-music.wav")} volume={(fr)=>fr>=532&&fr<540?0:fr>=540?0.62:0.78}/>{cuts.map((s,i)=><Sequence key={i} from={s} durationInFrames={ends[i]-s}><App1mV3Scene index={i} start={s}/></Sequence>)}{fx.map((a,i)=><Sequence key={i} from={a.at} durationInFrames={30}><Audio src={staticFile("assets/appm/"+a.file)} volume={a.v}/></Sequence>)}<TransitionFx/></AbsoluteFill>;
};
