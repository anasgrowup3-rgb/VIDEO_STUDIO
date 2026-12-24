import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import HeroV2 from "../components/appm/HeroV2";

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)};
const enter=(f:number,a:number,b:number)=>ease((f-a)/(b-a));
const show=(f:number,a:number,b:number,c:number,d:number)=>enter(f,a,b)*(c>=d?1:1-enter(f,c,d));

const TextBeat:React.FC<{from:number;to:number;top:number;children:React.ReactNode;size?:number;center?:boolean;mint?:boolean}> = ({from,to,top,children,size=82,center=false,mint=false})=>{
 const f=useCurrentFrame(), p=enter(f,from,from+22), out=1-enter(f,to-16,to+8);
 const lift=(1-p)*66;
 return <div style={{position:"absolute",top,left:center?"50%":78,width:center?950:920,opacity:p*out,transform:center?`translate3d(-50%,${lift}px,0) scale(${.94+.06*p})`:`translate3d(0,${lift}px,0) scale(${.94+.06*p})`,fontFamily:"Inter,Arial,sans-serif",fontWeight:850,fontSize:size,lineHeight:.98,letterSpacing:-3,color:mint?"#c7fff1":"#f7fbff",textAlign:center?"center":"left",whiteSpace:"pre-line",textShadow:"0 12px 55px #10273b99"}}>{children}</div>;
};

const LightOrb:React.FC<{x:number;y:number;size:number;phase:number;mint?:boolean;opacity?:number}> = ({x,y,size,phase,mint=false,opacity=1})=>{
 const f=useCurrentFrame(), drift=Math.sin(f/43+phase)*20;
 return <div style={{position:"absolute",left:x,top:y,width:size,height:size,borderRadius:"50%",opacity,transform:`translate3d(0,${drift}px,-300px)`,background:mint?"radial-gradient(circle at 30% 25%,#f4fff9,#9debdc 38%,#4c8492 78%)":"radial-gradient(circle at 30% 25%,#fff,#c9c2ff 32%,#786ac9 78%)",boxShadow:mint?"0 0 95px #8af1d966":"0 0 110px #a79bff66"}} />;
};

const Hero:React.FC<{offset:number;left:number;top:number;size:number;mood:"idle"|"look"|"hop"|"happy"|"surprised"|"wave";opacity?:number}> = ({offset,left,top,size,mood,opacity=1})=>{
 const f=useCurrentFrame(), bob=Math.sin((f-offset)/32)*5, appear=enter(f,offset-12,offset+14);
 const hop=mood==="hop"?Math.sin(Math.PI*enter(f,offset,offset+28)):0;
 return <div style={{position:"absolute",left,top,opacity:opacity*appear,transform:`translate3d(0,${bob-hop*80}px,0) scale(${1+hop*.05})`,transformOrigin:"50% 100%",filter:"drop-shadow(0 34px 40px #122b405c)"}}><HeroV2 frame={f-offset} mood={mood} size={size}/></div>;
};

const Dust:React.FC<{frame:number}> = ({frame})=><>{Array.from({length:36},(_,i)=>{
 const x=(i*173+37)%1080, y=((i*293+91+frame*.45)%2050)-60, s=2+(i%4)*1.5;
 return <i key={i} style={{position:"absolute",left:x+Math.sin(frame/51+i*.73)*30,top:y,width:s,height:s,borderRadius:"50%",background:i%3===0?"#b8fff0":"#fff",opacity:.12+(i%5)*.035,boxShadow:"0 0 14px #baf9ef",transform:`translateZ(${-360+(i%7)*80}px)`}}/>;
})}</>;

export const AppMCinematicAd:React.FC=()=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig();
 const intro=spring({frame:f,fps,config:{damping:18,stiffness:72,mass:1.1}});
 const cx=interpolate(f,[0,120,240,360,480,660],[-24,28,-18,32,-10,0],{easing:Easing.inOut(Easing.cubic)});
 const cy=interpolate(f,[0,120,240,360,480,660],[12,-28,16,-24,18,0],{easing:Easing.inOut(Easing.cubic)});
 const cz=interpolate(f,[0,100,220,340,470,660],[-90,72,-58,96,-92,35],{easing:Easing.inOut(Easing.cubic)});
 const rot=interpolate(f,[0,120,240,360,480,660],[1.8,-2.4,1.2,-2,1.5,0],{easing:Easing.inOut(Easing.cubic)});
 const duo=show(f,94,114,202,220), influence=show(f,218,238,322,340), quiz=show(f,335,355,452,472), finale=enter(f,470,520);
 const ballX=interpolate(f,[110,142,165,190],[500,820,360,560],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});
 const ballY=interpolate(f,[110,142,165,190],[870,760,680,850],{extrapolateLeft:"clamp",extrapolateRight:"clamp",easing:Easing.inOut(Easing.cubic)});
 return <AbsoluteFill style={{overflow:"hidden",perspective:1250,background:"radial-gradient(ellipse at 50% 16%,#eaf5f8 0%,#aebfca 42%,#667b91 100%)"}}>
  <AbsoluteFill style={{background:"radial-gradient(ellipse at 20% 38%,#c3b8ff8a,transparent 34%),radial-gradient(ellipse at 84% 63%,#86f1d65c,transparent 29%),radial-gradient(ellipse at 53% 100%,#243e5b8a,transparent 48%)"}}/>
  <div style={{position:"absolute",inset:"-16%",background:"conic-gradient(from 20deg at 52% 48%,transparent 0deg,#ffffff18 34deg,transparent 78deg,#9b8cff22 132deg,transparent 195deg,#b6fff01c 260deg,transparent 330deg)",filter:"blur(38px)",transform:`rotate(${f*.08}deg)`}}/>
  <div style={{position:"absolute",inset:0,transformStyle:"preserve-3d",transform:`translate3d(${cx}px,${cy}px,${cz}px) rotate(${rot}deg) scale(${1+intro*.025})`}}>
   <div style={{position:"absolute",inset:"-10%",transform:"translateZ(-460px)",filter:"blur(14px)",opacity:.72}}><LightOrb x={-80} y={230} size={490} phase={.2} opacity={.6}/><LightOrb x={770} y={940} size={360} phase={2} mint opacity={.5}/></div>
   <div style={{position:"absolute",inset:0,transform:"translateZ(-230px)",filter:"blur(3px)"}}><div style={{position:"absolute",left:-250,top:930,width:1500,height:700,borderRadius:"50%",border:"1px solid #ffffff55",boxShadow:"0 0 90px #a5baff45"}}/><div style={{position:"absolute",right:-150,top:250,width:550,height:550,borderRadius:"50%",background:"radial-gradient(circle,#c7c0ff55,transparent 70%)"}}/></div>
   <div style={{position:"absolute",inset:0,transform:"translateZ(-90px)"}}><Dust frame={f}/></div>
   <div style={{position:"absolute",left:"-35%",top:"76%",width:"170%",height:"58%",transform:"translateZ(-20px) rotateX(72deg)",background:"radial-gradient(ellipse at 50% 0%,#eaf4f7 0%,#aabac8 45%,#60758a 100%)",boxShadow:"0 -30px 100px #d8f4f166"}}/>
   <div style={{position:"absolute",left:80,top:145,opacity:show(f,20,40,76,94),fontSize:22,letterSpacing:8,fontWeight:700,color:"#c4fff0"}}>APP M / DIGITAL PLAYGROUND</div>
   <TextBeat from={0} to={90} top={245} size={86}>Хватит просто{"\n"}читать про технологии.</TextBeat>
   <TextBeat from={96} to={210} top={225} size={90}>ИГРАЙ{"\n"}ВМЕСТЕ.</TextBeat>
   <div style={{position:"absolute",left:82,top:438,opacity:show(f,112,132,188,207),fontSize:28,color:"#eaf5ff"}}>NEURO DUO · Испытания с друзьями</div>
   <TextBeat from={220} to={328} top={230} size={88}>ТВОЁ ВЛИЯНИЕ{"\n"}ОЩУТИМО.</TextBeat>
   <div style={{position:"absolute",left:84,top:455,opacity:show(f,236,254,306,326),fontSize:28,color:"#eaf5ff"}}>Проверь, как сильно ты влияешь на других.</div>
   <TextBeat from={337} to={458} top={220} size={86}>КТО ЗНАЕТ{"\n"}ТЕБЯ ЛУЧШЕ?</TextBeat>
   <div style={{position:"absolute",left:82,top:445,opacity:show(f,352,372,435,455),fontSize:28,color:"#eaf5ff"}}>Who Knows Me · 10 вопросов о тебе</div>
   <TextBeat from={474} to={660} top={235} size={110} center>APP M</TextBeat>
   <div style={{position:"absolute",left:"50%",top:385,transform:"translateX(-50%)",opacity:show(f,500,526,660,660),fontSize:48,fontWeight:800,color:"#eafffa",whiteSpace:"nowrap"}}>Открой больше возможностей!</div>
   <div style={{position:"absolute",left:"50%",top:475,transform:"translateX(-50%)",opacity:show(f,535,552,660,660),fontSize:24,fontWeight:700,letterSpacing:4,color:"#c4fff0",whiteSpace:"nowrap"}}>ТРИ МИНИ-АПА В TELEGRAM</div>
   <div style={{position:"absolute",left:"50%",top:1570,transform:"translateX(-50%)",opacity:show(f,565,585,660,660),fontSize:24,fontWeight:750,letterSpacing:5,color:"#f4fbff",whiteSpace:"nowrap"}}>ПОДПИСЫВАЙСЯ НА КАНАЛ</div>
   <div style={{position:"absolute",left:"50%",top:1620,transform:"translateX(-50%)",opacity:show(f,585,600,660,660),fontSize:20,fontWeight:600,letterSpacing:2,color:"#b8fff0",whiteSpace:"nowrap"}}>@твой_канал</div>
   <Hero offset={0} left={310} top={850} size={450} mood="look"/>
   <Hero offset={100} left={130} top={870} size={370} mood="hop" opacity={duo}/>
   <Hero offset={100} left={590} top={900} size={350} mood="wave" opacity={duo}/>
   <div style={{position:"absolute",left:ballX,top:ballY,width:42,height:42,borderRadius:"50%",opacity:duo,transform:`translateZ(190px) scale(${.8+Math.sin(f/5)*.12})`,background:"radial-gradient(circle at 30% 25%,#fff,#9cfff0 36%,#4f9fd2 75%)",boxShadow:"0 0 30px #9efff2,0 0 90px #a7f7ff"}}/>
   <div style={{position:"absolute",left:490,top:930,width:190,height:190,borderRadius:"50%",border:"2px solid #a8fff0",opacity:influence*(.28+.55*Math.sin(f/5)**2),transform:`translateZ(160px) scale(${.5+enter(f,242,258)*1.6})`,boxShadow:"0 0 35px #9bfff4"}}/>
   <div style={{position:"absolute",left:360,top:790,width:380,height:380,borderRadius:"50%",border:"1px solid #c3b8ff",opacity:influence*.7,transform:`translateZ(100px) scale(${.6+enter(f,242,258)*1.2})`,boxShadow:"0 0 50px #9c8cff77"}}/>
   {Array.from({length:10},(_,i)=>{const x=105+i*91,y=970+Math.sin(i*1.7)*42,p=enter(f,350+i*3,365+i*3);return <div key={i} style={{position:"absolute",left:x,top:y,width:62,height:62,borderRadius:"50%",opacity:quiz*p,transform:`translate3d(0,${Math.sin(f/24+i)*12}px,${120+i*9}px) scale(${.7+.3*p})`,background:"linear-gradient(145deg,#f7ffff,#a9e6e0 55%,#9b94df)",boxShadow:"0 12px 38px #223a5366,0 0 28px #c7fff466",display:"grid",placeItems:"center",color:"#314c5e",fontSize:24,fontWeight:850}}>{i+1}</div>;})}
   <Hero offset={338} left={300} top={1000} size={390} mood="look" opacity={quiz}/>
   <Hero offset={474} left={330} top={950} size={420} mood="happy" opacity={finale}/>
   <div style={{position:"absolute",left:"50%",top:1080,width:820,height:820,transform:`translateX(-50%) translateZ(-100px) scale(${.75+finale*.5})`,borderRadius:"50%",background:"radial-gradient(circle,#b9fff044,transparent 68%)",opacity:finale}}/>
  </div>
  <div style={{position:"absolute",inset:0,pointerEvents:"none",background:"linear-gradient(180deg,#152c4400 55%,#172d4a38 100%)"}}/>
  <Audio src={staticFile("assets/appm-audio/music-bed.wav")} volume={v=>.22*Math.min(1,v/18,(660-v)/24)}/>
  <Audio src={staticFile("assets/appm-audio/ambience.wav")} volume={.12}/>
  <Sequence from={0}><Audio src={staticFile("assets/appm-audio/soft-impact.wav")} volume={.34}/></Sequence>
  <Sequence from={96}><Audio src={staticFile("assets/appm-audio/airy-whoosh.wav")} volume={.32}/></Sequence>
  <Sequence from={112}><Audio src={staticFile("assets/appm-audio/ui-chime.wav")} volume={.28}/></Sequence>
  <Sequence from={220}><Audio src={staticFile("assets/appm-audio/bass-impact.wav")} volume={.38}/></Sequence>
  <Sequence from={238}><Audio src={staticFile("assets/appm-audio/airy-whoosh.wav")} volume={.25}/></Sequence>
  <Sequence from={340}><Audio src={staticFile("assets/appm-audio/ui-chime.wav")} volume={.28}/></Sequence>
  <Sequence from={468}><Audio src={staticFile("assets/appm-audio/bass-impact.wav")} volume={.3}/></Sequence>
  <Sequence from={520}><Audio src={staticFile("assets/appm-audio/airy-whoosh.wav")} volume={.22}/></Sequence>
 </AbsoluteFill>;
};
