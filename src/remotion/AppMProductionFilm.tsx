import React from "react";
import {AbsoluteFill,Audio,Sequence,interpolate,staticFile,useCurrentFrame} from "remotion";
import {HeroV2} from "../components/appm/HeroV2";
import {CinematicWorld} from "./production/CinematicWorld";
import {AudioCueTrack} from "./production/AudioCueTrack";
import {easeOutBack,easeOutCubic,smoothstep} from "./production/cinematic-motion";
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const tileData=[
 {name:"NEURO DUO",line:"Испытания с друзьями",tone:"#81b8f5",at:95},
 {name:"ВЛИЯНИЕ",line:"Проверь, как влияешь на других",tone:"#b59cff",at:235},
 {name:"WHO KNOWS ME",line:"10 вопросов о тебе",tone:"#7ce1cf",at:375}
];
const GlassTile:React.FC<{name:string;line:string;tone:string;at:number;side:number}> = ({name,line,tone,at,side})=>{
 const f=useCurrentFrame(),d=f-at,p=easeOutBack(d/18),fade=smoothstep(at-7,at+5,f)*(1-smoothstep(at+96,at+110,f)),drift=(1-easeOutCubic(d/28))*side*170;
 return <div style={{position:"absolute",left:"50%",top:930,width:760,height:210,marginLeft:-380,opacity:fade,transform:"translate3d("+(side*150+drift)+"px,"+((1-p)*70)+"px,0) rotate("+side*5+"deg) scale("+(0.88+.12*easeOutCubic(d/20))+")",borderRadius:34,padding:"30px 38px",boxSizing:"border-box",background:"linear-gradient(135deg,#ffffff30,#c6e7ff10)",border:"1px solid #e3f5ff6e",boxShadow:"0 30px 75px #02071188,inset 0 1px 0 #ffffff70",backdropFilter:"blur(24px)",color:"#f4f8ff"}}>
  <div style={{display:"flex",alignItems:"center",gap:22}}>
   <div style={{width:68,height:68,borderRadius:22,background:"linear-gradient(145deg,"+tone+",#ffffff99)",boxShadow:"0 12px 28px "+tone+"66",display:"grid",placeItems:"center",fontSize:34,fontWeight:900,color:"#122238"}}>M</div>
   <div><div style={{fontSize:38,fontWeight:850,letterSpacing:"-.04em"}}>{name}</div><div style={{fontSize:24,color:"#c8d9ee",marginTop:7}}>{line}</div></div>
  </div>
 </div>;
};
const Word:React.FC<{text:string;at:number;top:number;size:number;accent?:boolean}> = ({text,at,top,size,accent=false})=>{
 const f=useCurrentFrame(),d=f-at,p=easeOutBack(d/15),o=smoothstep(at-3,at+7,f)*(1-smoothstep(at+70,at+82,f));
 return <div style={{position:"absolute",top,left:58,right:58,textAlign:"center",fontSize:size,fontWeight:900,letterSpacing:"-.055em",lineHeight:1.02,color:accent?"#9af2e3":"#f6f8ff",textShadow:"0 12px 45px #02071188",opacity:o,transform:"translate3d(0,"+((1-p)*52)+"px,0) scale("+(0.94+.06*easeOutCubic(d/16))+")"}}>{text}</div>;
};
const HeroActor:React.FC<{start:number;end:number;mood:"idle"|"look"|"hop"|"happy"|"surprised"|"wave";size:number;top:number}> = ({start,end,mood,size,top})=>{
 const f=useCurrentFrame(),life=smoothstep(start-8,start+4,f)*(1-smoothstep(end-8,end+5,f)),local=Math.max(0,f-start),bob=Math.sin(local/13)*7,hop=mood==="hop"?Math.max(0,Math.sin(Math.PI*interpolate(local,[0,34],[0,1],clamp))):0,tilt=Math.sin(local/29)*2.2;
 return <div style={{position:"absolute",left:"50%",top,width:size,height:size,marginLeft:-size/2,opacity:life,transform:"translate3d(0,"+(bob-hop*100)+"px,0) rotate("+tilt+"deg) scale("+(1-hop*.08)+")",filter:"drop-shadow(0 36px 52px #02071188)"}}>
  <HeroV2 frame={local} mood={mood} size="100%"/>
 </div>;
};
const OrbitRing:React.FC<{at:number}> = ({at})=>{const f=useCurrentFrame(),p=smoothstep(at-5,at+15,f)*(1-smoothstep(at+58,at+78,f));return <div style={{position:"absolute",left:"50%",top:700,width:800,height:800,marginLeft:-400,borderRadius:"50%",border:"1px solid #a8e8f066",boxShadow:"0 0 70px #7ddfd522,inset 0 0 70px #7ddfd522",opacity:p,transform:"rotateX(68deg) rotate("+f*1.1+"deg) scale("+(.7+.35*easeOutCubic((f-at)/28))+")"}}/>};
const Story:React.FC=()=>{
 const f=useCurrentFrame(),heroStart=f<85?0:f<225?85:f<365?225:f<505?365:505;
 const mood=f<85?"look":f<225?"hop":f<365?"happy":f<505?"wave":"happy";
 const sceneTitle=f<85?"ТЕХНОЛОГИИ — ЭТО ДЕЙСТВИЕ":f<225?"СОЗДАВАЙ ВМЕСТЕ":f<365?"ВЛИЯЙ НА МИР":f<505?"УЗНАЙ, КТО ТЕБЯ ЗНАЕТ":"APP M";
 return <CinematicWorld>
  <div style={{position:"absolute",inset:0,transformStyle:"preserve-3d"}}>
   <OrbitRing at={82}/>
   <Word text={sceneTitle} at={f<85?0:f<225?85:f<365?225:f<505?365:505} top={265} size={58}/>
   <HeroActor start={0} end={660} mood={mood as any} size={440} top={880}/>
   {tileData.map((tile,i)=><GlassTile key={tile.name} {...tile} side={i===1?1:i===2?-1:0}/>)}
   <Sequence from={0} durationInFrames={85}><Word text="Смотри, что можно создать." at={18} top={390} size={32} accent/></Sequence>
   <Sequence from={85} durationInFrames={140}><Word text="NEURO DUO · ИСПЫТАНИЯ С ДРУЗЬЯМИ" at={95} top={420} size={30} accent/></Sequence>
   <Sequence from={225} durationInFrames={140}><Word text="Влияние начинается с тебя." at={240} top={420} size={34} accent/></Sequence>
   <Sequence from={365} durationInFrames={140}><Word text="10 вопросов. Кто знает тебя лучше?" at={380} top={420} size={32} accent/></Sequence>
   <Sequence from={505} durationInFrames={155}><Word text="ТРИ МИНИ-АПА В TELEGRAM" at={510} top={390} size={28} accent/><Word text="ОТКРОЙ БОЛЬШЕ ВОЗМОЖНОСТЕЙ" at={545} top={500} size={56}/><Word text="ПОДПИСЫВАЙСЯ НА КАНАЛ" at={585} top={1390} size={30} accent/><Word text="@app_1m" at={610} top={1450} size={50}/></Sequence>
  </div>
 </CinematicWorld>;
};
export const AppMProductionFilm:React.FC=()=>{
 const f=useCurrentFrame(),music=interpolate(f,[0,20,620,660],[0,.3,.3,0],clamp);
 return <AbsoluteFill style={{background:"#080e1b"}}><Audio src={staticFile("assets/appm/appm-music.wav")} volume={music}/><AudioCueTrack/><Story/></AbsoluteFill>;
};
