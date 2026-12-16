import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const APP_M_20S_TOKENS = {
  fps: 30, frames: 600, width: 1080, height: 1920,
  safe: { left: 90, right: 990, top: 220, bottom: 1500 },
  headline: { top: 300, height: 260, min: 84, max: 96, weight: 800 },
  card: { width: 860, height: 560, centerY: 1000, radius: 56 },
  channel: { left: 110, top: 1340, width: 860, height: 130 },
  scenes: [
    { start: 0, end: 60, bg: "#07172F", accent: "#65C9FF", title: "Каждый день выходят сотни приложений.", key: "приложений", kind: "apps" },
    { start: 60, end: 120, bg: "#4A1030", accent: "#FF75B7", title: "Какие из них реально нужны?", key: "нужны", kind: "search" },
    { start: 120, end: 210, bg: "#4B2B08", accent: "#FFD45C", title: "Я тестирую их за тебя.", key: "тестирую", kind: "check" },
    { start: 210, end: 300, bg: "#063B3B", accent: "#75F3D2", title: "ИИ. Нейросети. Новые инструменты.", key: "Нейросети", kind: "chat" },
    { start: 300, end: 390, bg: "#29154D", accent: "#C5A2FF", title: "Обзоры и эксперименты.", key: "эксперименты", kind: "review" },
    { start: 390, end: 480, bg: "#103B2C", accent: "#B5F36A", title: "И собственные проекты.", key: "проекты", kind: "build" },
    { start: 480, end: 600, bg: "#082D62", accent: "#74C8FF", title: "Подписывайся.", key: "Подписывайся", kind: "cta" }
  ]
} as const;

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const Icon: React.FC<{ type: number; accent: string }> = ({ type, accent }) => {
  const paths = ["M12 2v20M2 12h20M5 5l14 14M19 5 5 19", "M4 4h16v16H4zM8 8h8v8H8z", "M4 12h16M12 4v16", "M5 5l14 14M19 5 5 19"];
  return <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="1.7" strokeLinecap="round"><path d={paths[type % paths.length]} /></svg>;
};

const Glass: React.FC<{ children: React.ReactNode; accent: string; tilt?: number; frame: number }> = ({ children, accent, tilt = 0, frame }) => {
  const { fps } = useVideoConfig();
  const enter = spring({ frame: Math.max(0, frame), fps, config: { damping: 18, stiffness: 110, mass: .75 } });
  const blur = interpolate(enter, [0, 1], [24, 0]);
  return <div style={{ position: "relative", left: 0, top: 0, width: 860, height: 560, boxSizing: "border-box", borderRadius: 56, border: "1px solid rgba(255,255,255,.18)", background: "rgba(255,255,255,.08)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)", boxShadow: "0 34px 100px rgba(0,0,0,.32), 0 0 70px "+accent+"22", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", transform: "perspective(1400px) translateY("+interpolate(enter,[0,1],[60,0])+"px) scale("+interpolate(enter,[0,1],[.92,1])+") rotateY("+tilt+"deg)", filter: "blur("+blur+"px)" }}>{children}</div>;
};

const SceneCard: React.FC<{ kind: string; accent: string; frame: number }> = ({ kind, accent, frame }) => {
  const white = "#F7FAFF"; const soft = "rgba(255,255,255,.64)";
  if (kind === "apps") return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: "rotate(-4deg)" }}>{[0,1,2,3,4].map((n)=><div key={n} style={{ width: 132, height: 178, borderRadius: 30, border: "1px solid #FFFFFF35", background: "linear-gradient(145deg,#FFFFFF20,#FFFFFF08)", display: "grid", placeItems: "center", transform: "translateY("+Math.abs(2-n)*-18+"px) rotate("+(n-2)*4+"deg)", boxShadow: "0 18px 44px #0003" }}><Icon type={n} accent={accent}/></div>)}</div>;
  if (kind === "search") return <div style={{ width: 710, display: "flex", flexDirection: "column", gap: 22 }}>
    <div style={{ height: 82, borderRadius: 24, border: "1px solid #FFFFFF40", background: "#FFFFFF12", display: "flex", alignItems: "center", padding: "0 28px", color: white, fontSize: 28 }}><span style={{fontSize:38}}>⌕</span><span style={{ marginLeft: 18 }}>{ "лучшие ИИ-приложения".slice(0, Math.max(0, Math.floor(frame*1.1))) }</span><span style={{ width: 2, height: 34, background: accent, marginLeft: 3 }}/></div>
    {[0,1,2].map(i=><div key={i} style={{ height: 88, borderRadius: 20, background: "#FFFFFF10", border: "1px solid #FFFFFF20", display: "flex", alignItems: "center", gap: 20, padding: "0 22px", opacity: interpolate(frame,[8+i*5,17+i*5],[0,1],clamp), transform: "translateY("+interpolate(frame,[8+i*5,17+i*5],[22,0],clamp)+"px)" }}><div style={{ width: 48, height: 48, borderRadius: 15, background: accent+"35", border: "1px solid "+accent }}/><div style={{ flex: 1 }}><div style={{ width: (70-i*9)+"%", height: 12, borderRadius: 8, background: white, opacity: .75 }}/><div style={{ width: "46%", height: 9, borderRadius: 8, background: soft, marginTop: 12, opacity: .5 }}/></div></div>)}
  </div>;
  if (kind === "check") return <div style={{ width: 660, display: "flex", flexDirection: "column", gap: 26 }}>{["Польза","Скорость","Удобство"].map((label,i)=>{const on=frame>10+i*12;return <div key={label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 28px", borderRadius: 24, background: "#FFFFFF12", border: "1px solid #FFFFFF28", color: white, fontSize: 38, fontWeight: 750 }}><span>{label}</span><div style={{ width: 82, height: 44, borderRadius: 30, background: on?accent:"#FFFFFF30", padding: 5, boxSizing: "border-box", transition: "none" }}><div style={{ width: 34, height: 34, borderRadius: "50%", background: "#FFFFFF", transform: "translateX("+ (on?38:0)+"px)" }}/></div></div>})}</div>;
  if (kind === "chat") return <div style={{ width: 690, display: "flex", flexDirection: "column", gap: 26 }}><div style={{ alignSelf: "flex-end", maxWidth: "78%", padding: 24, borderRadius: "26px 26px 6px 26px", background: accent+"35", color: white, fontSize: 27 }}>Как найти полезный инструмент?</div><div style={{ alignSelf: "flex-start", width: "84%", padding: 26, borderRadius: "26px 26px 26px 6px", background: "#FFFFFF16", border: "1px solid #FFFFFF22", color: white, fontSize: 25, lineHeight: 1.45 }}>{frame<25?"•••":"Сравнивай возможности, проверяй на практике и выбирай то, что решает задачу."}</div></div>;
  if (kind === "review") return <div style={{ width: 690, color: white, display: "flex", flexDirection: "column", gap: 34 }}><div style={{ fontSize: 34, fontWeight: 800 }}>ВЕРДИКТ</div><div style={{ height: 18, borderRadius: 12, background: "#FFFFFF25", overflow: "hidden" }}><div style={{ height: "100%", width: interpolate(frame,[0,50],[0,78],clamp)+"%", background: accent, borderRadius: 12 }}/></div><div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>{["ПЛЮСЫ","МИНУСЫ","ТЕСТ"].map((s,i)=><span key={s} style={{ padding: "18px 24px", borderRadius: 18, background: "#FFFFFF12", border: "1px solid "+accent+"66", fontSize: 22, fontWeight: 800 }}>{s}</span>)}</div></div>;
  if (kind === "build") return <div style={{ width: 690, display: "flex", flexDirection: "column", gap: 32, color: white }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 800 }}><span>СБОРКА ПРОЕКТА</span><span>{Math.min(100,Math.floor(frame*2.4))}%</span></div><div style={{ height: 22, borderRadius: 15, background: "#FFFFFF25", overflow: "hidden" }}><div style={{ height: "100%", width: Math.min(100,frame*2.4)+"%", background: accent, borderRadius: 15 }}/></div><div style={{ alignSelf: "center", padding: "20px 42px", borderRadius: 22, background: accent, color: "#0A2418", fontSize: 32, fontWeight: 900, opacity: frame>40?1:0, transform: "scale("+ (frame>40?1:0.86)+")" }}>Готово</div></div>;
  return <div style={{ width: 700, height: 300, display: "grid", placeItems: "center", position: "relative" }}><div style={{ position: "absolute", width: 350, height: 350, borderRadius: "50%", border: "3px solid "+accent, boxShadow: "0 0 48px "+accent+"88", transform: "scale("+(1+Math.sin(frame/5)*.06)+")", opacity: .7 }}/><div style={{ padding: "42px 48px", borderRadius: 28, background: accent, color: "#06172A", fontSize: 38, fontWeight: 900, textAlign: "center", boxShadow: "0 18px 70px "+accent+"55" }}>Подписаться<br/>на @app_1m</div></div>;
};

const Headline: React.FC<{ text: string; accent: string; keyWord: string; frame: number }> = ({ text, accent, keyWord, frame }) => {
  const words = text.split(" ");
  return <div style={{ position: "absolute", top: 300, left: 100, right: 100, minHeight: 250, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", columnGap: 20, rowGap: 4, color: "#F8FBFF", fontFamily: "Montserrat Variable, sans-serif", fontSize: 90, fontWeight: 800, letterSpacing: "-.045em", lineHeight: 1.08, textAlign: "center" }}>{words.map((word,i)=>{const p=spring({frame:Math.max(0,frame-i*3),fps:30,config:{damping:16,stiffness:130}});return <span key={i} style={{ display: "inline-block", color: word.replace(/[.,?!]/g,"").toLowerCase()===keyWord.toLowerCase()?accent:"#F8FBFF", opacity: interpolate(p,[0,1],[.25,1]), filter: "blur("+interpolate(p,[0,1],[12,0])+"px)", transform: "translateY("+interpolate(p,[0,1],[12,0])+"px)" }}>{word}</span>})}</div>;
};

export const AppMGlassPromo20: React.FC = () => {
  const f=useCurrentFrame(); const {fps}=useVideoConfig();
  const scenes=APP_M_20S_TOKENS.scenes;
  const index=Math.max(0,scenes.findIndex((s)=>f>=s.start&&f<s.end));
  const scene=scenes[index] ?? scenes[6];
  const local=f-scene.start;
  const enter=spring({frame:Math.max(0,local),fps,config:{damping:17,stiffness:115}});
  const exit=Math.max(0,local-(scene.end-scene.start-10));
  const out=interpolate(exit,[0,10],[0,1],clamp);
  const cardBlur=interpolate(out,[0,1],[0,20]);
  const cardScale=interpolate(out,[0,1],[1,1.06]);
  const zoom=index===0?interpolate(f,[0,59],[1,1.04],clamp):1;
  const grain=Array.from({length:90},(_,i)=><div key={i} style={{position:"absolute",left:((i*73)%100)+"%",top:((i*47)%100)+"%",width:2,height:2,borderRadius:"50%",background:"#FFFFFF",opacity:.10}}/>);
  return <AbsoluteFill style={{background:scene.bg,overflow:"hidden",fontFamily:"Montserrat Variable, sans-serif"}}>
    <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 48%,"+scene.accent+"55 0%,transparent 65%)"}}/>
    <div style={{position:"absolute",inset:-300,opacity:.12,backgroundImage:"repeating-linear-gradient(132deg,transparent 0px,transparent 82px,"+scene.accent+" 84px,transparent 86px)",transform:"translateX("+Math.sin(f/32)*30+"px)"}}/>
    {grain}
    <div style={{position:"absolute",inset:0,transform:"scale("+zoom+")"}}>
      <Headline text={scene.title} accent={scene.accent} keyWord={scene.key} frame={local}/>
      <div style={{position:"absolute",left:110,top:720,width:860,height:560,filter:"blur("+cardBlur+"px)",transform:"scale("+cardScale+")"}}>
        <Glass accent={scene.accent} tilt={Math.sin(local/24)*3} frame={local}><SceneCard kind={scene.kind} accent={scene.accent} frame={local}/></Glass>
      </div>
    </div>
    <div style={{position:"absolute",left:110,top:1340,width:860,height:130,boxSizing:"border-box",borderRadius:34,background:"#FFFFFF12",border:"1px solid #FFFFFF28",backdropFilter:"blur(24px)",display:"flex",alignItems:"center",padding:"0 28px",gap:22,boxShadow:"0 18px 55px #0003"}}>
      <div style={{width:70,height:70,borderRadius:"50%",border:"2px solid "+scene.accent,display:"grid",placeItems:"center",color:scene.accent,fontSize:34,fontWeight:700}}><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke={scene.accent} strokeWidth="1.7"><circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/></svg></div>
      <div style={{color:"#FFFFFF",fontSize:34,fontWeight:800,letterSpacing:"-.02em"}}>@app_1m</div>
      <div style={{position:"absolute",left:28,right:28,bottom:17,height:4,borderRadius:5,background:"#FFFFFF25",overflow:"hidden"}}><div style={{height:"100%",width:(f/599*100)+"%",background:scene.accent,borderRadius:5}}/></div>
    </div>
  </AbsoluteFill>;
};
