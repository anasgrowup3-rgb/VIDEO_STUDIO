import React from "react";
import {
  AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig
} from "remotion";

const ink = "#17191d";
const muted = "#747981";
const blue = "#465df5";
const paper = "#f4f3ef";
const white = "#ffffff";

type Kind = "pressure" | "chat" | "practice" | "tactics" | "modes";

const RevealWords: React.FC<{words: string[]; accent?: number}> = ({words, accent = -1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <div style={{position:"absolute",top:190,left:88,right:88,display:"flex",justifyContent:"center",flexWrap:"wrap",gap:"0.12em 0.22em",textAlign:"center"}}>
    {words.map((word,i)=>{
      const p = spring({frame:Math.max(0,frame-i*4),fps,config:{damping:18,stiffness:150,mass:0.55}});
      const opacity = interpolate(frame-i*4,[-3,5],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
      return <span key={i} style={{fontFamily:"Montserrat, sans-serif",fontSize:78,fontWeight:800,letterSpacing:-3.5,lineHeight:1.02,color:i===accent?blue:ink,opacity,scale:0.82+p*0.18,filter:"blur("+(1-opacity)*12+"px)"}}>{word}</span>;
    })}
  </div>;
};

const Topline: React.FC<{n:string;label:string}> = ({n,label}) =>
  <div style={{position:"absolute",top:88,left:90,right:90,display:"flex",justifyContent:"space-between",fontFamily:"Roboto Mono,monospace",fontSize:19,letterSpacing:3,color:muted}}>
    <span>ВЛИЯНИЕ</span><span>{n} / {label}</span>
  </div>;

const GlassCard: React.FC<{children:React.ReactNode;style?:React.CSSProperties}> = ({children,style}) => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  const p=spring({frame:f-5,fps,config:{damping:18,stiffness:95,mass:0.8}});
  return <div style={{position:"absolute",left:84,right:84,top:650,height:760,borderRadius:48,background:"rgba(255,255,255,.88)",border:"1px solid rgba(255,255,255,.95)",boxShadow:"0 44px 110px rgba(35,40,58,.14),0 8px 24px rgba(35,40,58,.06)",padding:48,boxSizing:"border-box",transform:"perspective(1400px) rotateX("+(5*(1-p))+"deg) translateY("+(46*(1-p))+"px) scale("+(0.94+p*0.06)+")",opacity:p,...style}}>{children}</div>;
};

const Pill: React.FC<{children:React.ReactNode;active?:boolean}> = ({children,active=false}) =>
  <div style={{display:"inline-flex",alignItems:"center",borderRadius:999,padding:"18px 25px",background:active?blue:"#f0f1f4",color:active?white:ink,fontSize:36,fontWeight:700}}>{children}</div>;

const Visual: React.FC<{kind:Kind}> = ({kind}) => {
  if(kind==="pressure") return <GlassCard>
    <div style={{fontSize:26,color:muted,fontWeight:700,letterSpacing:2}}>СООБЩЕНИЕ • СЕЙЧАС</div>
    <div style={{marginTop:48,fontSize:50,lineHeight:1.15,fontWeight:750,color:ink}}>«Ответь немедленно. Потом будет поздно»</div>
    <div style={{marginTop:54,background:"#fff0e9",borderRadius:28,padding:28,color:"#c4512b",fontSize:38,fontWeight:700}}>Срочность — способ лишить тебя времени на решение.</div>
    <div style={{position:"absolute",bottom:46,left:48,right:48,display:"flex",justifyContent:"space-between",fontSize:29,color:muted}}><span>РАСПОЗНАЙ ДАВЛЕНИЕ</span><span>01</span></div>
  </GlassCard>;
  if(kind==="chat") return <GlassCard>
    <div style={{fontSize:26,color:muted,fontWeight:700,letterSpacing:2}}>ДИАЛОГ • ПРИМЕР</div>
    <div style={{marginTop:38,marginLeft:80,background:"#f0f1f4",borderRadius:"30px 30px 8px 30px",padding:28,fontSize:38,lineHeight:1.2,color:ink}}>«После всего, что я для тебя сделал…»</div>
    <div style={{marginTop:28,marginRight:80,background:"#e9edff",borderRadius:"30px 30px 30px 8px",padding:28,fontSize:38,lineHeight:1.2,color:ink}}>«Я могу быть благодарен, но решение приму сам»</div>
    <div style={{marginTop:44,display:"flex",gap:16,flexWrap:"wrap"}}><Pill active>Чувство вины</Pill><Pill>Границы</Pill></div>
  </GlassCard>;
  if(kind==="practice") return <GlassCard>
    <div style={{fontSize:26,color:muted,fontWeight:700,letterSpacing:2}}>ТРЕНАЖЁР • ВЫБЕРИ ОТВЕТ</div>
    <div style={{marginTop:35,fontSize:44,fontWeight:750,lineHeight:1.16}}>«Если ты откажешься — значит, тебе всё равно»</div>
    {["Ладно, сделаю как ты хочешь","Мне важно твоё мнение, но я решу сам","Извини, я виноват"].map((v,i)=><div key={i} style={{marginTop:22,padding:"25px 28px",borderRadius:24,border:i===1?"3px solid "+blue:"1px solid #e4e6eb",background:i===1?"#edf0ff":"#fafafa",fontSize:34,fontWeight:650,color:ink,display:"flex",gap:18,alignItems:"center"}}><span style={{width:42,height:42,borderRadius:50,background:i===1?blue:"#e6e8ed",color:white,display:"inline-flex",alignItems:"center",justifyContent:"center",fontSize:25}}>{String.fromCharCode(65+i)}</span>{v}</div>)}
  </GlassCard>;
  if(kind==="tactics") return <GlassCard>
    <div style={{fontSize:26,color:muted,fontWeight:700,letterSpacing:2}}>СЛОВАРЬ ПРИЁМОВ</div>
    <div style={{marginTop:38,display:"grid",gap:20}}>
      {[["01","Давление","Торопят с решением"],["02","Обесценивание","Заставляют сомневаться"],["03","Чувство вины","Перекладывают ответственность"]].map((row,i)=><div key={row[0]} style={{display:"flex",alignItems:"center",gap:24,padding:24,borderRadius:24,background:i===0?"#edf0ff":"#f7f7f8"}}><div style={{fontSize:28,color:blue,fontWeight:800}}>{row[0]}</div><div><div style={{fontSize:40,fontWeight:800,color:ink}}>{row[1]}</div><div style={{fontSize:30,color:muted,marginTop:7}}>{row[2]}</div></div></div>)}
    </div>
  </GlassCard>;
  return <GlassCard>
    <div style={{fontSize:26,color:muted,fontWeight:700,letterSpacing:2}}>ВЫБЕРИ ФОРМАТ</div>
    <div style={{marginTop:50,display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
      <div style={{borderRadius:30,background:"#edf0ff",padding:30,minHeight:310}}><div style={{fontSize:70,color:blue}}>✦</div><div style={{fontSize:42,fontWeight:800,color:ink,marginTop:35}}>Тренировка</div><div style={{fontSize:29,color:muted,marginTop:12}}>Разбирай ситуации</div></div>
      <div style={{borderRadius:30,background:"#f3f3f1",padding:30,minHeight:310}}><div style={{fontSize:70,color:ink}}>↗</div><div style={{fontSize:42,fontWeight:800,color:ink,marginTop:35}}>Дуэль</div><div style={{fontSize:29,color:muted,marginTop:12}}>Проверь себя с другом</div></div>
    </div>
    <div style={{marginTop:38,background:blue,borderRadius:24,padding:27,textAlign:"center",fontSize:37,fontWeight:800,color:white}}>НАЧАТЬ</div>
  </GlassCard>;
};

const Scene: React.FC<{n:string;label:string;words:string[];kind:Kind;accent?:number}> = ({n,label,words,kind,accent}) => {
  const frame=useCurrentFrame();
  const bg=interpolate(frame,[0,12],[0.96,1],{extrapolateRight:"clamp"});
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 72%,#ffffff 0%,#f2f1ed 58%,#e9e8e3 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:0,opacity:.18,backgroundImage:"linear-gradient(115deg,transparent 0%,rgba(255,255,255,.9) 48%,transparent 49%)",backgroundSize:"420px 420px"}}/>
    <Topline n={n} label={label}/>
    <RevealWords words={words} accent={accent}/>
    <div style={{transform:"scale("+bg+")"}}><Visual kind={kind}/></div>
    <div style={{position:"absolute",bottom:112,left:90,right:90,display:"flex",justifyContent:"space-between",fontSize:22,fontWeight:700,letterSpacing:3,color:muted}}><span>ЗАМЕЧАЙ • ТРЕНИРУЙСЯ • ОТВЕЧАЙ</span><span>ВЛИЯНИЕ</span></div>
  </AbsoluteFill>;
};

const EndCard: React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const p=spring({frame:f-3,fps,config:{damping:18,stiffness:100}});
 return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 38%,#ffffff 0%,#f0efeb 65%,#e7e6e1 100%)",justifyContent:"center",alignItems:"center"}}>
  <div style={{opacity:p,scale:0.9+p*0.1,textAlign:"center",position:"absolute",top:530,left:70,right:70}}>
   <div style={{fontSize:30,fontWeight:800,letterSpacing:8,color:blue}}>МИНИ-ПРИЛОЖЕНИЕ TELEGRAM</div>
   <div style={{fontSize:112,fontWeight:850,letterSpacing:-7,color:ink,marginTop:32}}>Влияние</div>
   <div style={{fontSize:42,color:muted,marginTop:24}}>Распознавай. Тренируйся. Отвечай.</div>
  </div>
  <div style={{position:"absolute",left:90,right:90,bottom:330,opacity:p,background:blue,color:white,borderRadius:32,padding:"38px 30px",textAlign:"center",fontSize:43,fontWeight:800,boxShadow:"0 24px 70px #465df544"}}>ОТКРЫТЬ В TELEGRAM</div>
  <div style={{position:"absolute",bottom:225,left:0,right:0,textAlign:"center",fontSize:36,fontWeight:700,color:ink,opacity:p}}>@app_1m</div>
 </AbsoluteFill>;
};

const SoundDesign: React.FC=()=>{
 const cues=[
  {at:0,src:"assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg",volume:.45},
  {at:22,src:"assets/audio/cc0/typing/fs-323432-typing.ogg",volume:.28},
  {at:48,src:"assets/audio/cc0/impact/kenney-impact-impactpunch-heavy-000.ogg",volume:.4},
  {at:78,src:"assets/audio/cc0/typing/fs-323432-typing.ogg",volume:.25},
  {at:132,src:"assets/audio/cc0/pop/fs-467951-ui-button-click.ogg",volume:.4},
  {at:168,src:"assets/audio/cc0/whoosh/fs-264777-swoosh.ogg",volume:.35},
  {at:222,src:"assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg",volume:.4},
  {at:270,src:"assets/audio/cc0/riser/fs-685256-riser-sound-effect-short-wav.ogg",volume:.3},
  {at:342,src:"assets/audio/cc0/pop/fs-467951-ui-button-click.ogg",volume:.42},
  {at:390,src:"assets/audio/cc0/impact/kenney-impact-impactpunch-heavy-000.ogg",volume:.38},
  {at:420,src:"assets/audio/cc0/pop/fs-447910-plop.ogg",volume:.34}
 ];
 return <>
  <Sequence from={0} durationInFrames={450}><Audio src={staticFile("assets/music/cc0/battle-loop.ogg")} volume={.17} loop/></Sequence>
  {cues.map((c,i)=><Sequence key={i} from={c.at}><Audio src={staticFile(c.src)} volume={c.volume}/></Sequence>)}
  {[0,75,165,255,330,390].map((at,i)=><Sequence key={i} from={at}><Audio src={staticFile("uploads/vliyanie-voice-"+(i+1)+".wav")} volume={1}/></Sequence>)}
 </>;
};

export const VliyaniePromoApple: React.FC=()=> <AbsoluteFill style={{background:paper}}>
 <Sequence from={0} durationInFrames={75}><Scene n="01" label="ДАВЛЕНИЕ" words={["ТЕБЯ","ТОРОПЯТ?"]} kind="pressure" accent={1}/></Sequence>
 <Sequence from={75} durationInFrames={90}><Scene n="02" label="ЧУВСТВО ВИНЫ" words={["ДАВЯТ","НА","ЧУВСТВО","ВИНЫ?"]} kind="chat" accent={3}/></Sequence>
 <Sequence from={165} durationInFrames={90}><Scene n="03" label="ПРАКТИКА" words={["ЗАСТАВЛЯЮТ","СОМНЕВАТЬСЯ?"]} kind="practice" accent={1}/></Sequence>
 <Sequence from={255} durationInFrames={75}><Scene n="04" label="РАСПОЗНАВАНИЕ" words={["ЗАМЕЧАЙ","МАНИПУЛЯЦИИ."]} kind="tactics" accent={1}/></Sequence>
 <Sequence from={330} durationInFrames={60}><Scene n="05" label="ТРЕНИРОВКА" words={["ТРЕНИРУЙСЯ.","ОТВЕЧАЙ."]} kind="modes" accent={1}/></Sequence>
 <Sequence from={390} durationInFrames={60}><EndCard/></Sequence>
 <SoundDesign/>
</AbsoluteFill>;
