import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { APP_M_TOKENS } from "./app-m-design-tokens";

const palette = { bg: APP_M_TOKENS.background, white: APP_M_TOKENS.white, muted: APP_M_TOKENS.muted, cyan: APP_M_TOKENS.cyan, lime: APP_M_TOKENS.lime, panel: APP_M_TOKENS.panel };
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const progress = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const Backdrop: React.FC<{ accent?: string; scene: number }> = ({ accent = palette.cyan, scene }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 43%, #172A36 0%, #0A131D 48%, #03070C 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 0.13, backgroundImage: "linear-gradient(rgba(150,220,235,.25) 1px,transparent 1px),linear-gradient(90deg,rgba(150,220,235,.25) 1px,transparent 1px)", backgroundSize: "92px 92px", transform: "perspective(850px) rotateX(58deg) scale(1.55)", transformOrigin: "center 60%" }} />
    {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", width: 500 + i * 180, height: 500 + i * 180, left: "50%", top: "48%", border: "1px solid " + accent + (i === 0 ? "55" : "22"), borderRadius: "50%", transform: "translate(-50%,-50%) rotate(" + (f * (i % 2 ? -0.12 : 0.16) + scene * 24) + "deg)", boxShadow: i === 0 ? "0 0 90px " + accent + "15" : "none" }} />)}
    {Array.from({ length: 28 }, (_, i) => <div key={i} style={{ position: "absolute", left: ((i * 37 + 9) % 100) + "%", top: ((i * 61 + 11) % 100) + "%", width: i % 5 === 0 ? 5 : 2, height: i % 5 === 0 ? 5 : 2, borderRadius: "50%", background: accent, opacity: 0.14 + 0.13 * (1 + Math.sin(f / 12 + i)) }} />)}
  </AbsoluteFill>;
};

const Headline: React.FC<{ text: string; start?: number; size?: number; color?: string; align?: "center" | "left" }> = ({ text, start = 0, size = 100, color = palette.white, align = "center" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, f - start), fps, config: { damping: 17, stiffness: 105, mass: 0.72 } });
  const y = interpolate(p, [0, 1], [78, 0]);
  const blur = interpolate(p, [0, 0.78, 1], [9, 1, 0]);
  return <div style={{ color, fontSize: size, fontWeight: 900, letterSpacing: "-0.045em", lineHeight: 0.99, textAlign: align, whiteSpace: "pre-line", opacity: progress(f, start, start + 7), transform: "translateY(" + y + "px) scale(" + interpolate(p, [0, 1], [0.96, 1]) + ")", filter: "blur(" + blur + "px)", textShadow: color === palette.cyan || color === palette.lime ? "0 0 42px " + color + "55" : "0 10px 45px #0009" }}>{text.replace(/\\\\n/g, "\\n")}</div>;
};

const SceneHeader: React.FC<{ label: string }> = ({ label }) => <div style={{ position: "absolute", top: 250, left: 92, right: 92, display: "flex", justifyContent: "space-between", color: "#8A9AA5", fontFamily: "monospace", fontSize: 18, letterSpacing: 4 }}><span>APP M</span><span>{label}</span></div>;

const FloatingCard: React.FC<{ x: number; y: number; symbol: string; title: string; delay: number; accent?: string; rotate?: number }> = ({ x, y, symbol, title, delay, accent = palette.cyan, rotate = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, f - delay), fps, config: { damping: 16, stiffness: 82 } });
  return <div style={{ position: "absolute", left: x + "%", top: y + "%", width: 236, height: 280, borderRadius: 32, border: "1px solid " + accent + "66", background: "linear-gradient(145deg,#1C2D3AEF,#0B141EE8)", boxShadow: "0 28px 90px #0009,inset 0 1px #FFFFFF22,0 0 48px " + accent + "18", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, opacity: progress(f, delay, delay + 10), transform: "translate(-50%,-50%) perspective(900px) rotateY(" + (rotate + (1 - p) * -22) + "deg) rotateX(" + ((1 - p) * 15) + "deg) scale(" + (0.72 + p * 0.28) + ")" }}>
    <div style={{ width: 108, height: 108, borderRadius: 30, display: "grid", placeItems: "center", fontSize: 58, fontWeight: 900, color: accent, background: "linear-gradient(145deg," + accent + "25,#FFFFFF05)", border: "1px solid " + accent + "66", boxShadow: "0 0 38px " + accent + "22" }}>{symbol}</div>
    <div style={{ color: "#E3EDF1", fontSize: 22, fontWeight: 800, letterSpacing: 1 }}>{title}</div>
  </div>;
};

const Scene: React.FC<{ label: string; children: React.ReactNode; scene: number; accent?: string }> = ({ label, children, scene, accent }) => <AbsoluteFill><Backdrop accent={accent} scene={scene} /><SceneHeader label={label} />{children}</AbsoluteFill>;

export const AppMTelegramPromo: React.FC = () => {
  const f = useCurrentFrame();
  const musicVolume = interpolate(f, [0, 24, 840, 899], [0, 0.38, 0.38, 0], clamp);
  return <AbsoluteFill style={{ background: palette.bg, fontFamily: "Montserrat, Inter, Arial, sans-serif", overflow: "hidden" }}>
    <Audio src={staticFile("assets/music/cc0/menu-loop.ogg")} volume={musicVolume} loop />
    <Sequence from={0} durationInFrames={90}>
      <Scene label="01 / DISCOVER" scene={1}><div style={{ position: "absolute", top: 670, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <Headline text="APP M" start={4} size={180} /><div style={{ color: palette.cyan, fontSize: 22, letterSpacing: 10, fontWeight: 800 }}>TECHNOLOGY • IDEAS • ACTION</div>
        <div style={{ width: 210, height: 3, background: palette.cyan, boxShadow: "0 0 30px " + palette.cyan, transform: "scaleX(" + progress(f, 25, 66) + ")" }} />
        <Headline text="ТЕХНОЛОГИИ МЕНЯЮТ\nВОЗМОЖНОСТИ" start={20} size={55} color={palette.muted} />
      </div></Scene>
    </Sequence>
    <Sequence from={90} durationInFrames={120}>
      <Scene label="02 / AI" scene={2}><div style={{ position: "absolute", top: 640, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <Headline text="ИИ." size={150} /><Headline text="НЕЙРОСЕТИ." start={22} size={112} color={palette.cyan} />
        <div style={{ width: 420, height: 260, position: "relative", marginTop: 35 }}>{Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: (50 + Math.cos(i * Math.PI / 4) * 39) + "%", top: (50 + Math.sin(i * Math.PI / 4) * 39) + "%", width: i === 0 ? 64 : 28, height: i === 0 ? 64 : 28, borderRadius: "50%", background: i === 0 ? palette.cyan : "#B5F8F4", boxShadow: "0 0 28px " + palette.cyan, transform: "translate(-50%,-50%)", opacity: 0.7 + 0.25 * Math.sin(f / 8 + i) }} />)}</div>
        <div style={{ color: palette.muted, fontSize: 34, letterSpacing: 3 }}>ИНСТРУМЕНТЫ ДЛЯ НОВЫХ ИДЕЙ</div>
      </div></Scene>
    </Sequence>
    <Sequence from={210} durationInFrames={120}>
      <Scene label="03 / APPS" scene={3} accent={palette.lime}><FloatingCard x={24} y={51} symbol="✦" title="APPS" delay={0} rotate={-17} /><FloatingCard x={50} y={45} symbol="◎" title="TOOLS" delay={10} accent={palette.lime} /><FloatingCard x={76} y={51} symbol="↗" title="SERVICES" delay={20} rotate={17} /><div style={{ position: "absolute", top: 1270, left: 70, right: 70 }}><Headline text="ПРИЛОЖЕНИЯ.\nЦИФРОВЫЕ СЕРВИСЫ." size={62} /></div></Scene>
    </Sequence>
    <Sequence from={330} durationInFrames={150}>
      <Scene label="04 / EXPERIMENTS" scene={4}><div style={{ position: "absolute", top: 610, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 42 }}>
        <Headline text="ОБЗОРЫ." size={100} align="left" /><Headline text="ЭКСПЕРИМЕНТЫ." start={24} size={75} color={palette.cyan} align="left" /><Headline text="СОБСТВЕННЫЕ\nПРОЕКТЫ." start={50} size={83} align="left" />
      </div><div style={{ position: "absolute", bottom: 455, left: 110, right: 110, height: 190, borderRadius: 32, border: "1px solid " + palette.cyan + "66", background: "linear-gradient(110deg,#45E5EF1D,#C8FF5A0D)", boxShadow: "0 28px 90px #0009" }}><div style={{ position: "absolute", left: 55, top: 50, width: 88, height: 88, borderRadius: "50%", border: "2px solid " + palette.cyan, boxShadow: "0 0 42px " + palette.cyan }} /><div style={{ position: "absolute", left: 190, right: 45, top: 58, height: 12, borderRadius: 8, background: "#EAF7FA55" }} /><div style={{ position: "absolute", left: 190, right: 105, top: 100, height: 12, borderRadius: 8, background: "#EAF7FA28" }} /></div></Scene>
    </Sequence>
    <Sequence from={480} durationInFrames={180}>
      <Scene label="05 / USEFUL" scene={5} accent={palette.lime}><div style={{ position: "absolute", top: 650, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 38 }}>
        <Headline text="НЕ ПРОСТО\nРАССКАЗЫВАЕМ." size={76} /><Headline text="ПОКАЗЫВАЕМ," start={24} size={77} color={palette.lime} /><Headline text="КАК ИСПОЛЬЗОВАТЬ С ПОЛЬЗОЙ." start={48} size={80} />
      </div><div style={{ position: "absolute", top: 1240, left: 130, right: 130, display: "flex", justifyContent: "space-between", alignItems: "center" }}>{["ИДЕЯ", "ИНСТРУМЕНТ", "РЕЗУЛЬТАТ"].map((s, i) => <React.Fragment key={s}><div style={{ width: 165, height: 145, borderRadius: 28, border: "1px solid " + (i === 1 ? palette.lime : palette.cyan) + "77", background: "#FFFFFF09", display: "grid", placeItems: "center", color: palette.white, fontSize: 20, fontWeight: 800, boxShadow: "0 0 34px " + (i === 1 ? palette.lime : palette.cyan) + "22" }}>{s}</div>{i < 2 && <div style={{ width: 28, height: 2, background: palette.cyan }} />}</React.Fragment>)}</div></Scene>
    </Sequence>
    <Sequence from={660} durationInFrames={240}>
      <Scene label="06 / JOIN APP M" scene={6} accent={palette.lime}><div style={{ position: "absolute", top: 650, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <Headline text="APP M" size={165} /><Headline text="ОТКРОЙ БОЛЬШЕ" start={18} size={62} /><Headline text="ВОЗМОЖНОСТЕЙ." start={34} size={77} color={palette.lime} />
        <div style={{ marginTop: 38, padding: "28px 42px", borderRadius: 20, background: palette.cyan, color: "#061116", fontSize: 34, fontWeight: 950, letterSpacing: 1, boxShadow: "0 0 55px " + palette.cyan + "55", transform: "scale(" + interpolate(f, [45, 72], [0.9, 1], clamp) + ")" }}>ПОДПИСЫВАЙСЯ НА КАНАЛ</div>
      </div><div style={{ position: "absolute", bottom: 470, left: 0, right: 0, textAlign: "center", color: palette.muted, fontFamily: "monospace", fontSize: 20, letterSpacing: 5 }}>APP M  /  TELEGRAM</div></Scene>
    </Sequence>
  </AbsoluteFill>;
};
