import React from "react";
import {AbsoluteFill,Audio,interpolate,staticFile,useCurrentFrame} from "remotion";
import "@fontsource-variable/manrope";
import {HeroV2} from "../components/appm/HeroV2";
import {CinematicWorld} from "./production/CinematicWorld";
import {AudioCueTrack} from "./production/AudioCueTrack";
import {easeOutBack,easeOutCubic,hermite,smoothstep} from "./production/cinematic-motion";
const FONT='"Manrope Variable",Manrope,sans-serif';
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const phase=(f:number,a:number,b:number)=>smoothstep(a-8,a+5,f)*(1-smoothstep(b-8,b+6,f));
const Title:React.FC<{text:string;start:number;end:number;top:number;size:number;accent?:boolean}> = ({text,start,end,top,size,accent=false})=>{
 const f=useCurrentFrame(),p=easeOutBack((f-start)/17),o=phase(f,start,end);
 return <div style={{position:"absolute",top,left:42,right:42,textAlign:"center",fontFamily:FONT,fontSize:size,fontWeight:900,letterSpacing:"-.065em",lineHeight:.98,color:accent?"#9af1df":"#f5f8ff",textShadow:"0 14px 48px #020712aa",opacity:o,transform:"translate3d(0,"+((1-p)*60)+"px,0) scale("+(0.94+.06*easeOutCubic((f-start)/18))+")"}}>{text}</div>;
};
const Robot:React.FC<{start:number;end:number;size:number;x:number;top:number;mood:"idle"|"look"|"hop"|"happy"|"surprised"|"wave";delay?:number}> = ({start,end,size,x,top,mood,delay=0})=>{
 const f=useCurrentFrame(),o=phase(f,start,end),local=Math.max(0,f-start-delay),float=Math.sin((f-start)/16)*8,anticipation=smoothstep(start-2,start+5,f)*(1-smoothstep(start+7,start+14,f));
 return <div style={{position:"absolute",left:x+"%",top:top+float+anticipation*24,width:size,height:size,marginLeft:-size/2,opacity:o,transform:"translate3d(0,0,0) rotate("+Math.sin((f-start)/31)*2.8+"deg) scale("+(0.88+.12*easeOutCubic((f-start)/20)) +")",filter:"drop-shadow(0 42px 60px #020712aa)",transformOrigin:"50% 82%"}}>
  <HeroV2 frame={local} mood={mood} size="100%"/>
 </div>;
};
const GlassTile:React.FC<{label:string;sub:string;start:number;end:number;x:number;top:number;accent:string;angle:number}> = ({label,sub,start,end,x,top,accent,angle})=>{
 const f=useCurrentFrame(),d=f-start,p=easeOutBack(d/24,1.18),o=phase(f,start,end),settle=easeOutCubic(d/28),float=Math.sin((f-start)/17)*8;
 return <div style={{position:"absolute",left:x+"%",top:top+float,width:610,height:164,marginLeft:-305,boxSizing:"border-box",padding:"24px 30px",borderRadius:34,background:"linear-gradient(145deg,#f4f8ff35,#a8c7e916)",border:"1px solid #e6f4ff75",boxShadow:"0 28px 76px #02071188,inset 0 1px 0 #ffffff88",backdropFilter:"blur(26px)",opacity:o,transform:"perspective(1100px) translate3d(0,"+((1-p)*95)+"px,0) rotateY("+angle+"deg) rotateX(8deg) scale("+(0.86+.14*settle)+")"}}>
  <div style={{display:"flex",alignItems:"center",gap:22,height:"100%"}}>
   <div style={{width:68,height:68,borderRadius:22,flexShrink:0,display:"grid",placeItems:"center",fontFamily:FONT,fontSize:34,fontWeight:900,color:"#14233a",background:"linear-gradient(145deg,"+accent+",#ffffff)",boxShadow:"0 10px 30px "+accent+"77"}}>M</div>
   <div style={{minWidth:0}}><div style={{fontFamily:FONT,fontSize:34,fontWeight:900,letterSpacing:"-.04em",color:"#f7fbff"}}>{label}</div><div style={{fontFamily:FONT,fontSize:22,fontWeight:550,color:"#d5e5f6",marginTop:5}}>{sub}</div></div>
  </div>
 </div>;
};
const EnergyBall:React.FC=()=>{
 const f=useCurrentFrame(),o=phase(f,94,225),t=(f-94)/131,x=360+Math.sin(t*Math.PI*3)*290,y=850+Math.sin(t*Math.PI*6)*85,scale=.65+.25*(.5+.5*Math.sin(t*Math.PI*6));
 return <div style={{position:"absolute",left:x,top:y,width:58,height:58,borderRadius:"50%",opacity:o,transform:"translate(-50%,-50%) scale("+scale+")",background:"radial-gradient(circle at 30% 25%,#ffffff,#9df4ef 24%,#61aef4 60%,#8272ef)",boxShadow:"0 0 30px #8beeff,0 0 95px #6c8dff99"}}/>;
};
const InfluenceWaves:React.FC=()=>{
 const f=useCurrentFrame(),o=phase(f,238,360);
 return <>{[0,1,2,3].map(i=>{const p=((f-240-i*12)%72+72)%72/72;return <div key={i} style={{position:"absolute",left:"50%",top:1050,width:360+p*820,height:360+p*820,marginLeft:-(360+p*820)/2,marginTop:-(360+p*820)/2,borderRadius:"50%",border:"2px solid #9c8cff",opacity:o*(1-p)*.42,boxShadow:"0 0 40px #8d82ff44",transform:"rotateX(65deg) scaleY(.48)"}}/>})}</>;
};
const QuestionBubbles:React.FC=()=>{
 const f=useCurrentFrame(),o=phase(f,375,505);
 return <>{Array.from({length:10},(_,i)=>{const start=380+i*4,p=easeOutBack((f-start)/16),x=8+i*9.3,y=720-Math.sin((i/9)*Math.PI)*125+Math.sin(f/16+i)*10;return <div key={i} style={{position:"absolute",left:x+"%",top:y,width:66,height:66,marginLeft:-33,display:"grid",placeItems:"center",borderRadius:"50%",fontFamily:FONT,fontSize:25,fontWeight:850,color:"#17304a",background:"linear-gradient(145deg,#f9ffff,#9ee9e2)",border:"1px solid #ffffff",boxShadow:"0 10px 35px #6be5d966",opacity:o*p,transform:"translateY("+(1-p)*50+"px) scale("+(0.85+.15*p)+")"}}>{i+1}</div>})}</>;
};
const FinaleTiles:React.FC=()=>{
 const f=useCurrentFrame(),o=phase(f,510,660),items=[["NEURO DUO","#84b9f5"],["ВЛИЯНИЕ","#b49aff"],["WHO KNOWS ME","#79ddcb"]];
 return <>{items.map(([label,color],i)=>{const x=[23,50,77][i],y=1420+Math.sin(f/18+i)*12;return <div key={label} style={{position:"absolute",left:x+"%",top:y,width:255,height:118,marginLeft:-127,display:"grid",placeItems:"center",borderRadius:28,background:"linear-gradient(145deg,#ffffff30,#ffffff0d)",border:"1px solid #e4f4ff88",boxShadow:"0 18px 45px #02071288,inset 0 1px 0 #ffffff77",backdropFilter:"blur(18px)",fontFamily:FONT,fontSize:22,fontWeight:900,color:"#f5fbff",opacity:o,transform:"translateY("+(1-easeOutCubic((f-510)/26))*70+"px) scale("+(.88+.12*easeOutCubic((f-510)/25))+")"}}>{label}</div>})}</>;
};
const Story:React.FC=()=>{
 const f=useCurrentFrame(),heroX=hermite([{frame:0,value:50},{frame:100,value:36},{frame:210,value:36},{frame:280,value:50},{frame:660,value:50}],f),heroY=hermite([{frame:0,value:770},{frame:100,value:820},{frame:210,value:820},{frame:280,value:740},{frame:390,value:790},{frame:510,value:790},{frame:550,value:720},{frame:660,value:720}],f);
 return <CinematicWorld>
  <div style={{position:"absolute",inset:0,transformStyle:"preserve-3d",fontFamily:FONT}}>
   <Title text="ТЕХНОЛОГИИ" start={0} end={84} top={265} size={90}/>
   <Title text="КОТОРЫЕ МОЖНО СОЗДАВАТЬ" start={18} end={84} top={375} size={37} accent/>
   <Robot start={0} end={660} size={610} x={heroX} top={heroY} mood={f<80?"look":f<225?"hop":f<365?"happy":f<505?"wave":"happy"}/>
   <Title text="СОЗДАВАЙ ВМЕСТЕ" start={85} end={225} top={255} size={72}/>
   <Title text="ИСПЫТАНИЯ С ДРУЗЬЯМИ" start={102} end={225} top={365} size={34} accent/>
   <Robot start={88} end={225} size={430} x={73} top={930} mood="hop" delay={8}/>
   <EnergyBall/>
   <GlassTile label="NEURO DUO" sub="Испытания с друзьями" start={110} end={215} x={50} top={1390} accent="#84b9f5" angle={-8}/>
   <Title text="ВЛИЯЙ НА МИР" start={225} end={365} top={255} size={78}/>
   <Title text="ПРОВЕРЬ, КАК ТЫ ВЛИЯЕШЬ" start={243} end={365} top={365} size={34} accent/>
   <InfluenceWaves/>
   <GlassTile label="ВЛИЯНИЕ" sub="Проверь, как влияешь на других" start={260} end={355} x={50} top={1390} accent="#b49aff" angle={7}/>
   <Title text="УЗНАЙ, КТО ТЕБЯ ЗНАЕТ" start={365} end={505} top={255} size={68}/>
   <Title text="10 ВОПРОСОВ О ТЕБЕ" start={383} end={505} top={365} size={34} accent/>
   <QuestionBubbles/>
   <GlassTile label="WHO KNOWS ME" sub="10 вопросов о тебе" start={400} end={495} x={50} top={1390} accent="#79ddcb" angle={-6}/>
   <Title text="APP M" start={505} end={660} top={255} size={78}/>
   <Title text="ОТКРОЙ БОЛЬШЕ ВОЗМОЖНОСТЕЙ" start={530} end={660} top={365} size={53} accent/>
   <FinaleTiles/>
   <Title text="ПОДПИСЫВАЙСЯ НА КАНАЛ" start={570} end={660} top={1570} size={31}/>
   <Title text="@app_1m" start={590} end={660} top={1640} size={46}/>
  </div>
 </CinematicWorld>;
};
export const AppMProductionFilm:React.FC=()=>{
 const f=useCurrentFrame(),music=interpolate(f,[0,24,630,660],[0,.24,.24,0],clamp),ambient=interpolate(f,[0,35,625,660],[0,.09,.09,0],clamp);
 return <AbsoluteFill style={{background:"#080e1b",fontFamily:FONT}}>
  <Audio src={staticFile("assets/appm/appm-music.wav")} volume={music}/>
  <Audio src={staticFile("assets/appm/appm-ambient.wav")} volume={ambient}/>
  <AudioCueTrack/>
  <Story/>
 </AbsoluteFill>;
};
