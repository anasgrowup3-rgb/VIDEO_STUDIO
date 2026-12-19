import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const W = 1080;
const ink = "#111827";
const blue = "#2368F5";
const muted = "#687386";

type Word = { text: string; frame: number };
const WordReveal: React.FC<{ words: Word[]; size?: number; align?: "left" | "center"; color?: string; accentWords?: string[] }> = ({ words, size = 76, align = "center", color = ink, accentWords = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.34, rowGap: size * 0.14, lineHeight: 1.04, textAlign: align, maxWidth: 930 }}>
    {words.map((word, i) => {
      const local = frame - word.frame;
      const p = spring({ frame: Math.max(0, local), fps, config: { damping: 17, stiffness: 210, mass: 0.65 } });
      const opacity = interpolate(local, [-2, 0, 7], [0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const blur = interpolate(local, [0, 9], [9, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      return <span key={i} style={{ display: "inline-block", opacity, filter: `blur(${blur}px)`, transform: `translateY(${(1-p)*28}px) scale(${0.94+p*0.06})`, color: accentWords.includes(word.text.replace(/[?!.,:]/g,"").toLowerCase()) ? blue : color, fontSize: size, fontWeight: 760, letterSpacing: "-0.045em", whiteSpace: "pre" }}>{word.text}</span>;
    })}
  </div>;
};

const WordSound: React.FC<{ words: Word[] }> = ({ words }) => <>{words.map((w,i) => <Sequence key={i} from={w.frame} durationInFrames={12}><Audio src={staticFile("assets/vliyanie/vliyanie-key.wav")} volume={0.42}/></Sequence>)}</>;

const Backdrop: React.FC<{ children: React.ReactNode; dark?: boolean; tint?: string }> = ({ children, dark = false, tint = "#EAF0FA" }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 48) * 34;
  return <AbsoluteFill style={{ overflow: "hidden", background: dark ? "radial-gradient(ellipse at 50% 42%, #26334A 0%, #101827 54%, #080D16 100%)" : `radial-gradient(ellipse at 50% 20%, #FFFFFF 0%, ${tint} 58%, #DCE5F2 100%)`, fontFamily: "Inter, Arial, sans-serif" }}>
    <div style={{ position:"absolute", width:760, height:760, borderRadius:"50%", top:-300, left:-260+drift, background:dark?"radial-gradient(circle,#527BCB30 0%,#527BCB00 70%)":"radial-gradient(circle,#FFFFFFD9 0%,#FFFFFF00 70%)", filter:"blur(10px)" }} />
    <div style={{ position:"absolute", width:680, height:680, borderRadius:"50%", right:-310-drift, bottom:-260, background:dark?"radial-gradient(circle,#4777C930 0%,#4777C900 70%)":"radial-gradient(circle,#9DBBEB35 0%,#9DBBEB00 70%)", filter:"blur(14px)" }} />
    <div style={{ position:"absolute", inset:0, opacity:dark?.12:.18, backgroundImage:"linear-gradient(120deg, transparent 0 48%, #ffffff 49%, transparent 50%), radial-gradient(circle at 80% 70%, #ffffff 0 1px, transparent 2px)", backgroundSize:"100% 100%, 22px 22px" }} />
    <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,#FFFFFF10 0%,transparent 34%,#17243A08 100%)", pointerEvents:"none" }} />
    {children}
  </AbsoluteFill>;
};

const Pill: React.FC<{ children: React.ReactNode; blueTone?: boolean }> = ({ children, blueTone }) => <div style={{ display:"inline-flex", alignItems:"center", padding:"14px 22px", borderRadius:100, background:blueTone?"#E8EFFF":"#FFFFFFB8", border:"1px solid #D6DEEA", color:blueTone?blue:"#4C586B", fontSize:22, fontWeight:650, letterSpacing:"-.02em", boxShadow:"0 8px 30px #18243B0C" }}>{children}</div>;

const MessageCard: React.FC<{ frame:number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config:{ damping:18, stiffness:90 }});
  return <div style={{ position:"absolute", left:92, right:92, top:690, borderRadius:34, padding:"34px 34px 38px", background:"#FFFFFF", border:"1px solid #DCE3ED", boxShadow:"0 38px 100px #25365320", transform:`perspective(1200px) rotateX(${(1-p)*9}deg) translateY(${(1-p)*75}px)`, opacity:p }}>
    <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:28}}>
      <div style={{width:48,height:48,borderRadius:16,background:"#FDE9E7",display:"grid",placeItems:"center",color:"#D94D42",fontSize:26,fontWeight:800}}>!</div>
      <div><div style={{fontSize:23,fontWeight:750,color:ink}}>Сообщение</div><div style={{fontSize:17,color:muted,marginTop:3}}>Пример давления</div></div>
      <div style={{marginLeft:"auto",fontSize:18,color:"#9AA4B3"}}>СЕЙЧАС</div>
    </div>
    <div style={{padding:"26px 28px",borderRadius:24,background:"#F4F6F9",fontSize:35,lineHeight:1.28,fontWeight:650,color:"#293346"}}>«Если ты действительно меня ценишь, ты должен согласиться»</div>
    <div style={{display:"flex",gap:12,marginTop:24,flexWrap:"wrap"}}><Pill>Чувство вины</Pill><Pill blueTone>Скрытое давление</Pill></div>
  </div>;
};

const Phone: React.FC<{ frame:number; compact?:boolean }> = ({ frame, compact=false }) => {
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config:{ damping:16, stiffness:82 }});
  return <div style={{ position:"absolute", top:compact?0:490, left:"50%", width:compact?520:610, height:compact?850:1060, marginLeft:compact?-260:-305, borderRadius:76, padding:15, background:"linear-gradient(135deg,#FFFFFF,#9DA9BB 28%,#283447 65%,#E6EBF3)", boxShadow:"0 60px 130px #10182735, inset 0 0 0 2px #FFFFFF", transform:`translateY(${(1-p)*120 + Math.sin(frame/14)*12}px) rotateY(${-7 + Math.sin(frame/22)*2}deg) rotateZ(${-1 + Math.sin(frame/32)*0.6}deg)`, opacity:p }}>
    <div style={{position:"absolute",inset:14,borderRadius:63,background:"#F8FAFD",overflow:"hidden",border:"1px solid #FFFFFF"}}>
      <div style={{height:44,display:"flex",justifyContent:"center",alignItems:"center"}}><div style={{width:110,height:22,borderRadius:20,background:"#141B27"}}/></div>
      <div style={{padding:"32px 30px"}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{width:60,height:60,borderRadius:20,background:"linear-gradient(145deg,#3C83FF,#1651D8)",display:"grid",placeItems:"center",color:"white",fontSize:31,fontWeight:800}}>В</div>
          <div><div style={{fontSize:31,fontWeight:800,color:ink}}>Влияние</div><div style={{fontSize:18,color:"#7B8799",marginTop:4}}>Тренировка уверенного ответа</div></div>
        </div>
        <div style={{marginTop:36,padding:24,borderRadius:25,background:"#FFFFFF",border:"1px solid #E1E7F0",boxShadow:"0 10px 30px #2639540B"}}>
          <div style={{fontSize:17,color:blue,fontWeight:750,letterSpacing:2}}>СИТУАЦИЯ 01</div>
          <div style={{fontSize:27,lineHeight:1.22,fontWeight:740,color:"#202B3D",marginTop:16}}>«Ты обязан это сделать, иначе ты меня подводишь»</div>
          <div style={{marginTop:22,height:1,background:"#E8EDF4"}}/>
          <div style={{fontSize:18,color:"#748197",marginTop:18}}>Как ответишь?</div>
          {["Спокойно обозначу границу","Попробую оправдаться"].map((s,i)=><div key={s} style={{marginTop:12,padding:"17px 16px",borderRadius:16,background:i===0?"#EAF1FF":"#F3F5F8",border:i===0?"2px solid #7FA6FF":"1px solid #E1E6EF",fontSize:19,fontWeight:650,color:i===0?blue:"#536176"}}>{s}</div>)}
        </div>
        <div style={{display:"flex",gap:12,marginTop:24}}>
          <div style={{flex:1,padding:18,borderRadius:18,background:"#EAF1FF",color:blue,fontWeight:750,fontSize:19,textAlign:"center"}}>Тренировка</div>
          <div style={{flex:1,padding:18,borderRadius:18,background:"#EEF1F6",color:"#536176",fontWeight:750,fontSize:19,textAlign:"center"}}>Дуэль</div>
        </div>
      </div>
    </div>
  </div>;
};


const SignalPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config:{ damping:17, stiffness:85, mass:.8 } });
  const rotate = interpolate(frame,[0,75],[-7,0],{extrapolateRight:"clamp"});
  return <div style={{position:"absolute",top:650,left:72,right:72,height:430,borderRadius:42,padding:34,background:"linear-gradient(145deg,#FFFFFFF2,#EAF0F8E8)",border:"1px solid #FFFFFF",boxShadow:"0 55px 130px #24365325, inset 0 1px 0 #FFFFFF",transform:`perspective(1400px) rotateX(${rotate}deg) translateY(${(1-p)*90}px) scale(${.94+p*.06})`,opacity:p}}>
    <div style={{display:"flex",alignItems:"center",gap:16}}>
      <div style={{width:64,height:64,borderRadius:22,background:"linear-gradient(145deg,#377DFF,#1453D7)",boxShadow:"0 12px 28px #2368F54A",display:"grid",placeItems:"center",color:"#FFFFFF",fontSize:34,fontWeight:850}}>!</div>
      <div style={{flex:1,height:14,borderRadius:20,background:"linear-gradient(90deg,#D9E2F0,#EEF2F8)",overflow:"hidden"}}><div style={{width:"68%",height:"100%",borderRadius:20,background:"linear-gradient(90deg,#5A91FF,#2368F5)"}}/></div>
      <div style={{width:14,height:14,borderRadius:20,background:"#2368F5",boxShadow:"0 0 0 9px #2368F51A"}}/>
    </div>
    <div style={{display:"flex",gap:14,marginTop:42,justifyContent:"center",flexWrap:"wrap"}}>
      <Pill>Давление</Pill><Pill>Вина</Pill><Pill blueTone>Скрытый приём</Pill>
    </div>
    <div style={{marginTop:42,display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14,alignItems:"end"}}>
      {[150,220,180].map((h,i)=><div key={i} style={{height:h,borderRadius:"18px 18px 8px 8px",background:i===1?"linear-gradient(180deg,#5B91FF,#2368F5)":"linear-gradient(180deg,#DCE6F5,#B9C9E1)",boxShadow:i===1?"0 18px 34px #2368F530":"none",transform:`translateY(${Math.sin((frame+i*8)/12)*4}px)`}}/>)}
    </div>
  </div>;
};

const SceneTransition: React.FC<{ kind:number }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame,[0,8,19],[0,1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  if (kind===0) return <AbsoluteFill style={{background:"radial-gradient(circle at 50% 50%,#FFFFFF 0%,#FFFFFFCC 18%,#FFFFFF00 68%)",transform:`scale(${.45+p*1.6})`,opacity:1-p*.92,pointerEvents:"none"}}/>;
  if (kind===1) return <AbsoluteFill style={{background:"linear-gradient(105deg,transparent 0 35%,#FFFFFFE8 48%,#8FB5FFCC 52%,transparent 66%)",transform:`translateX(${(1-p)*1250}px)`,opacity:Math.sin(p*Math.PI),pointerEvents:"none"}}/>;
  if (kind===2) return <AbsoluteFill style={{background:"linear-gradient(115deg,transparent 0 42%,#2368F5CC 49%,#FFFFFF 50%,#2368F500 58%)",transform:`translateX(${(1-p)*-1150}px)`,opacity:Math.sin(p*Math.PI),pointerEvents:"none"}}/>;
  return <AbsoluteFill style={{background:"radial-gradient(circle at 50% 50%,#FFFFFF00 0%,#080D16CC 62%,#080D16 100%)",transform:`scale(${1.3-p*.3})`,opacity:Math.sin(p*Math.PI)*.9,pointerEvents:"none"}}/>;
};

const SceneLabel: React.FC<{ text:string; dark?:boolean }> = ({text,dark}) => <div style={{position:"absolute",top:110,left:80,right:80,textAlign:"center",fontSize:19,fontWeight:750,letterSpacing:5,color:dark?"#AFC5F4":"#718099"}}>{text}</div>;

const WordSets = {
  hook: [{text:"ТЫ",frame:10},{text:"ЭТО",frame:17},{text:"ЗАМЕЧАЕШЬ?",frame:25}],
  terms: [{text:"ДАВЛЕНИЕ.",frame:4},{text:"ЧУВСТВО",frame:20},{text:"ВИНЫ.",frame:29},{text:"МАНИПУЛЯЦИЯ.",frame:43}],
  learn: [{text:"РАСПОЗНАВАЙ",frame:8},{text:"ПРИЁМЫ.",frame:22},{text:"ТРЕНИРУЙ",frame:43},{text:"ОТВЕТЫ.",frame:56}],
  duel: [{text:"ЗНАЙ",frame:7},{text:"СВОИ",frame:16},{text:"ГРАНИЦЫ.",frame:25},{text:"БРОСЬ",frame:53},{text:"ВЫЗОВ",frame:63},{text:"ДРУГУ.",frame:73}],
  cta: [{text:"ОТВЕЧАЙ",frame:10},{text:"УВЕРЕННО.",frame:23}]
};

export const VliyanieNewCampaign: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s1 = frame < 90;
  const s2 = frame >= 90 && frame < 180;
  const s3 = frame >= 180 && frame < 300;
  const s4 = frame >= 300 && frame < 420;
  const s5 = frame >= 420;
  const local = s1?frame:s2?frame-90:s3?frame-180:s4?frame-300:frame-420;
  const words = s1?WordSets.hook:s2?WordSets.terms:s3?WordSets.learn:s4?WordSets.duel:WordSets.cta;
  const headline = s1 ? "ТЫ ЭТО ЗАМЕЧАЕШЬ?" : s2 ? "ДАВЛЕНИЕ. ЧУВСТВО ВИНЫ. МАНИПУЛЯЦИЯ." : s3 ? "РАСПОЗНАВАЙ ПРИЁМЫ. ТРЕНИРУЙ ОТВЕТЫ." : s4 ? "ЗНАЙ СВОИ ГРАНИЦЫ. БРОСЬ ВЫЗОВ ДРУГУ." : "ОТВЕЧАЙ УВЕРЕННО.";
  const wordAudio = words.map(w=>({...w,frame:(s1?0:s2?90:s3?180:s4?300:420)+w.frame}));
  const enter = spring({frame:Math.max(0,local),fps,config:{damping:18,stiffness:100}});
  return <AbsoluteFill style={{background:"#F0F4FA",fontFamily:"Inter,Arial,sans-serif",overflow:"hidden"}}>
    <Audio src={staticFile("assets/vliyanie/vliyanie-voice.wav")} volume={1}/>
    <Audio src={staticFile("assets/vliyanie/vliyanie-music.wav")} volume={0.18}/>
    <WordSound words={wordAudio}/>
    {s1 && <Sequence from={0} durationInFrames={90}><Backdrop tint="#F4F6FA"><SceneLabel text="ПСИХОЛОГИЯ ОБЩЕНИЯ"/><div style={{position:"absolute",top:260,left:80,right:80,display:"flex",justifyContent:"center"}}><WordReveal words={WordSets.hook} size={86} accentWords={["ЗАМЕЧАЕШЬ?"]}/></div><MessageCard frame={local}/><div style={{position:"absolute",bottom:130,left:0,right:0,textAlign:"center",fontSize:22,color:"#7B8798",letterSpacing:2}}>НЕ ВСЁ ТАК ПРОСТО, КАК ЗВУЧИТ</div></Backdrop></Sequence>}
    {s2 && <Sequence from={90} durationInFrames={90}><Backdrop tint="#EDF2FA"><SceneLabel text="РАСПОЗНАЙ СИГНАЛ"/><div style={{position:"absolute",top:300,left:90,right:90,display:"flex",justifyContent:"center"}}><WordReveal words={WordSets.terms} size={61} accentWords={["МАНИПУЛЯЦИЯ."]}/></div><SignalPanel/><div style={{position:"absolute",bottom:190,left:100,right:100,height:190,borderRadius:34,background:"linear-gradient(145deg,#FFFFFF,#F5F8FC)",border:"1px solid #FFFFFF",boxShadow:"0 30px 85px #23334D20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,fontWeight:760,color:"#273348",textAlign:"center",padding:30,transform:"perspective(1000px) rotateX(2deg)"}}>Пойми, что происходит<br/>в разговоре</div></Backdrop></Sequence>}
    {s3 && <Sequence from={180} durationInFrames={120}><Backdrop tint="#E9EFF8"><SceneLabel text="ПРАКТИКА ВМЕСТО ТЕОРИИ"/><div style={{position:"absolute",top:250,left:70,right:70,display:"flex",justifyContent:"center"}}><WordReveal words={WordSets.learn} size={66} accentWords={["ОТВЕТЫ."]}/></div><Phone frame={local}/></Backdrop></Sequence>}
    {s4 && <Sequence from={300} durationInFrames={120}><Backdrop tint="#EEF2F8"><SceneLabel text="ТРЕНИРУЙСЯ И ПРОВЕРЯЙ СЕБЯ"/><div style={{position:"absolute",top:250,left:70,right:70,display:"flex",justifyContent:"center"}}><WordReveal words={WordSets.duel} size={64} accentWords={["ГРАНИЦЫ.","ДРУГУ."]}/></div><div style={{position:"absolute",top:700,left:90,right:90,display:"flex",gap:20,alignItems:"stretch"}}><div style={{flex:1,height:420,borderRadius:34,background:"linear-gradient(145deg,#FFFFFF,#E7EDF7)",boxShadow:"0 28px 70px #1A2C4718",padding:28,display:"flex",flexDirection:"column",justifyContent:"space-between"}}><div style={{fontSize:19,color:blue,fontWeight:800,letterSpacing:2}}>01 / СЛОВАРЬ</div><div style={{width:112,height:112,borderRadius:32,background:"linear-gradient(145deg,#FFFFFF,#DCE8FB)",boxShadow:"0 18px 34px #2368F526,inset 0 2px 0 #FFFFFF",display:"grid",placeItems:"center",fontSize:58,fontWeight:850,letterSpacing:"-5px",color:blue}}>Aa</div><div style={{fontSize:37,fontWeight:800,color:ink,lineHeight:1.1}}>Тактики<br/>и границы</div><div style={{fontSize:20,color:muted}}>Разбирай приёмы общения</div></div><div style={{flex:1,height:420,borderRadius:34,background:"linear-gradient(145deg,#17243A,#0C1422)",boxShadow:"0 28px 70px #1A2C4730",padding:28,display:"flex",flexDirection:"column",justifyContent:"space-between"}}><div style={{fontSize:19,color:"#AFC5F4",fontWeight:800,letterSpacing:2}}>02 / ДУЭЛЬ</div><div style={{width:112,height:112,borderRadius:32,background:"linear-gradient(145deg,#477FFF,#173B83)",boxShadow:"0 18px 36px #0007,inset 0 2px 0 #FFFFFF55",display:"grid",placeItems:"center",fontSize:36,fontWeight:900,color:"#FFFFFF",letterSpacing:-2}}>VS</div><div style={{fontSize:37,fontWeight:800,color:"#FFFFFF",lineHeight:1.1}}>Проверь<br/>себя</div><div style={{fontSize:20,color:"#A8B5C9"}}>Сразись с другом</div></div></div></Backdrop></Sequence>}
    {s5 && <Sequence from={420} durationInFrames={180}><Backdrop dark><SceneLabel text="ВЛИЯНИЕ • ТРЕНАЖЁР УВЕРЕННОГО ОБЩЕНИЯ" dark/><div style={{position:"absolute",top:260,left:80,right:80,display:"flex",justifyContent:"center"}}><WordReveal words={WordSets.cta} size={88} color="#FFFFFF" accentWords={["УВЕРЕННО."]}/></div><div style={{position:"absolute",top:500,left:100,right:100,display:"flex",justifyContent:"center"}}><Phone frame={Math.max(0,local-12)} compact/></div><div style={{position:"absolute",bottom:105,left:90,right:90,borderRadius:30,padding:"28px 32px",background:"#FFFFFF",boxShadow:"0 24px 80px #0005",textAlign:"center"}}><div style={{fontSize:22,color:"#7B8798",fontWeight:750,letterSpacing:3}}>НАЧНИ ТРЕНИРОВКУ В TELEGRAM</div><div style={{fontSize:42,fontWeight:850,color:blue,marginTop:14}}>@Vliyani_bot</div><div style={{height:1,background:"#E7ECF3",margin:"22px 0"}}/><div style={{fontSize:19,color:"#718096",fontWeight:650}}>КАНАЛ ПРОЕКТА</div><div style={{fontSize:34,fontWeight:800,color:ink,marginTop:7}}>@app_1m</div></div><div style={{position:"absolute",bottom:100,left:0,right:0,textAlign:"center",fontSize:20,color:"#B9C6D9",letterSpacing:3}}>ЗАМЕЧАЙ ПРИЁМЫ • ОТВЕЧАЙ УВЕРЕННО</div></Backdrop></Sequence>}
    {[75,150,270,390].map((at,i)=><React.Fragment key={at}><Sequence from={at-7} durationInFrames={18}><SceneTransition kind={i}/></Sequence><Sequence from={at} durationInFrames={24}><Audio src={staticFile(i===0?"assets/vliyanie/vliyanie-whoosh.wav":"assets/vliyanie/vliyanie-impact.wav")} volume={i===0?0.5:0.34}/></Sequence></React.Fragment>)}
    {[150,270,390,500,540].map((at)=><Sequence key={"tap"+at} from={at} durationInFrames={12}><Audio src={staticFile("assets/vliyanie/vliyanie-click.wav")} volume={0.48}/></Sequence>)}
  </AbsoluteFill>;
};
