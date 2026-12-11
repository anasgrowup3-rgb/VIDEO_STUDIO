import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { OndaBlurReveal } from "./effects/OndaBlurReveal";

const BG = "#070b13";
const BLUE = "#8bb8ff";
const PURPLE = "#a68bff";
const WHITE = "#f4f7fc";
const MUTED = "#9aaac2";

const SceneFrame: React.FC<{ children: React.ReactNode; kicker: string }> = ({ children, kicker }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(circle at 50% 34%, #1a2944 0%, #0a111e 42%, " + BG + " 78%)", fontFamily: "Inter, sans-serif" }}>
    <div style={{ position: "absolute", inset: 48, border: "1px solid #ffffff12", borderRadius: 34, pointerEvents: "none" }} />
    <div style={{ position: "absolute", top: 94, left: 78, right: 78, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ color: "#b8c9e2", fontFamily: "Roboto Mono, monospace", fontSize: 18, letterSpacing: 4 }}>APPNEST</div>
      <div style={{ color: "#6f83a2", fontFamily: "Roboto Mono, monospace", fontSize: 15, letterSpacing: 3 }}>{kicker}</div>
    </div>
    <div style={{ position: "absolute", width: 760, height: 760, borderRadius: "50%", border: "1px solid #8bb8ff12", left: "50%", top: 480, transform: "translateX(-50%)", boxShadow: "0 0 100px #8bb8ff0a" }} />
    {children}
    <div style={{ position: "absolute", left: 78, right: 78, bottom: 88, height: 1, background: "linear-gradient(90deg, transparent, #8bb8ff55, transparent)" }} />
  </AbsoluteFill>
);

const SceneCaption: React.FC<{ text: string; from?: number; end: number }> = ({ text, from = 0, end }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [from, from + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const leave = interpolate(frame, [end - 10, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: 76, right: 76, bottom: 150, display: "flex", justifyContent: "center", opacity: Math.min(enter, leave), transform: "translateY(" + ((1 - enter) * 18) + "px)", pointerEvents: "none" }}>
    <div style={{ maxWidth: 900, width: "100%", padding: "24px 30px", borderRadius: 22, border: "1px solid #9fc7ff55", background: "rgba(8,14,25,.94)", boxShadow: "0 18px 60px #0008", color: WHITE, textAlign: "center", fontSize: 30, fontWeight: 600, lineHeight: 1.28, letterSpacing: -.4 }}>{text}</div>
  </div>;
};

const AppTile: React.FC<{ symbol: string; label: string; accent?: string }> = ({ symbol, label, accent = BLUE }) => (
  <div style={{ minWidth: 0, padding: 18, borderRadius: 22, background: "linear-gradient(145deg,#1a2940,#101827)", border: "1px solid #ffffff20", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
    <div style={{ width: 74, height: 74, borderRadius: 22, display: "grid", placeItems: "center", color: accent, fontSize: 42, fontWeight: 700, background: "linear-gradient(145deg,#8bb8ff20,#a68bff20)", border: "1px solid " + accent + "66", boxShadow: "0 0 28px " + accent + "18" }}>{symbol}</div>
    <div style={{ color: "#aebdd2", fontSize: 15, letterSpacing: 2 }}>{label}</div>
  </div>
);

const Title: React.FC<{ small: string; large: string }> = ({ small, large }) => (
  <div style={{ position: "absolute", top: 260, left: 80, right: 80, textAlign: "center" }}>
    <div style={{ color: BLUE, fontFamily: "Roboto Mono, monospace", fontSize: 19, letterSpacing: 5 }}>{small}</div>
    <div style={{ color: WHITE, fontSize: 58, fontWeight: 750, lineHeight: 1.08, letterSpacing: -2, marginTop: 24 }}>{large}</div>
  </div>
);

export const AppNestScene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 20, stiffness: 85 } });
  return <SceneFrame kicker="01 / DISCOVER">
    <Title small="ANDROID APP DISCOVERY" large="Хорошие приложения — ближе, чем кажется" />
    <div style={{ position: "absolute", top: 570, left: "50%", width: 420, height: 760, transform: "translateX(-50%) translateY(" + ((1 - reveal) * 70) + "px)", opacity: reveal, borderRadius: 54, padding: 12, background: "linear-gradient(145deg,#dbe5f3,#6b7b94 25%,#121c2b 70%,#dbe5f3)", boxShadow: "0 50px 120px #000c,0 0 90px #8bb8ff22" }}>
      <div style={{ position: "absolute", inset: 12, borderRadius: 44, background: "#080e18", border: "1px solid #ffffff44", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 18, left: "50%", transform: "translateX(-50%)", width: 86, height: 16, borderRadius: 20, background: "#02050a" }} />
        <div style={{ padding: "76px 26px 24px" }}>
          <div style={{ color: "#f4f7fc", fontSize: 27, fontWeight: 700 }}>APPNEST</div>
          <div style={{ color: "#8194b2", fontSize: 16, marginTop: 8, letterSpacing: 2 }}>ОТКРЫВАЙ НОВОЕ</div>
          <div style={{ marginTop: 34, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <AppTile symbol="✦" label="APP" />
            <AppTile symbol="◈" label="APP" accent={PURPLE} />
            <AppTile symbol="⌘" label="APP" accent="#70d9c5" />
            <AppTile symbol="◉" label="APP" accent="#d6a7ff" />
          </div>
          <div style={{ marginTop: 26, height: 10, borderRadius: 20, background: "#ffffff14" }} />
          <div style={{ marginTop: 12, width: "70%", height: 10, borderRadius: 20, background: "#ffffff0d" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: -24, right: -54, padding: "14px 20px", borderRadius: 30, color: "#d9e8ff", fontSize: 18, background: "#182942", border: "1px solid #8bb8ff66", boxShadow: "0 12px 40px #0008" }}>ANDROID</div>
    </div>
    <div style={{ position: "absolute", top: 1370, left: 0, right: 0, textAlign: "center", color: "#a9b8ce", fontSize: 22, letterSpacing: 4 }}>ИЩИ • ВЫБИРАЙ • ОТКРЫВАЙ</div>
    <SceneCaption text="Хорошие Android-приложения не обязательно должны стоить денег." end={150} />
  </SceneFrame>;
};

export const AppNestScene2: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = spring({ frame, fps: 30, config: { damping: 18, stiffness: 95 } });
  return <SceneFrame kicker="02 / EXPLORE">
    <Title small="БИБЛИОТЕКА В ТВОЁМ КАРМАНЕ" large="Открывай полезные приложения" />
    <div style={{ position: "absolute", top: 510, left: "50%", width: 650, height: 1020, transform: "translateX(-50%) translateY(" + ((1 - reveal) * 50) + "px)", opacity: reveal, borderRadius: 64, padding: 14, background: "linear-gradient(145deg,#e8eef8,#6c7c95 25%,#111a2a 72%,#e5edf8)", boxShadow: "0 50px 120px #000c,0 0 100px #8bb8ff22" }}>
      <div style={{ position: "absolute", inset: 14, borderRadius: 52, background: "#080e18", overflow: "hidden", border: "1px solid #ffffff44" }}>
        <div style={{ position: "absolute", top: 18, left: "50%", transform: "translateX(-50%)", width: 94, height: 18, borderRadius: 20, background: "#02050a" }} />
        <div style={{ padding: "78px 28px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: WHITE, fontSize: 30, fontWeight: 750 }}>APPNEST</div>
            <div style={{ color: BLUE, fontSize: 16, letterSpacing: 2 }}>ANDROID</div>
          </div>
          <div style={{ marginTop: 22, padding: "16px 20px", borderRadius: 18, background: "#ffffff0b", border: "1px solid #ffffff16", color: "#8496b1", fontSize: 18 }}>Найти приложение...</div>
          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 15 }}>
            <AppTile symbol="✦" label="APP" />
            <AppTile symbol="◈" label="APP" accent={PURPLE} />
            <AppTile symbol="⌘" label="APP" accent="#70d9c5" />
            <AppTile symbol="◉" label="APP" accent="#d6a7ff" />
            <AppTile symbol="⌁" label="APP" accent="#f0b56c" />
            <AppTile symbol="✧" label="APP" accent="#8fe1d4" />
          </div>
          <div style={{ marginTop: 24, padding: "14px 18px", borderRadius: 16, background: "#8bb8ff16", color: "#b9d5ff", fontSize: 17, textAlign: "center", letterSpacing: 2 }}>БЕСПЛАТНЫЕ ПРИЛОЖЕНИЯ</div>
        </div>
      </div>
    </div>
    <SceneCaption text="В APPNEST ты сможешь находить бесплатные приложения для Android и открывать для себя новые полезные инструменты." from={18} end={228} />
  </SceneFrame>;
};

export const AppNestScene3: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = spring({ frame, fps: 30, config: { damping: 20, stiffness: 90 } });
  return <SceneFrame kicker="03 / CREATE">
    <Title small="ТВОЯ ИДЕЯ МОЖЕТ СТАТЬ ПРИЛОЖЕНИЕМ" large="Создаёшь что-то своё?" />
    <div style={{ position: "absolute", left: 76, top: 560, width: 450, height: 570, borderRadius: 28, padding: 24, background: "linear-gradient(145deg,#15233a,#0b121f)", border: "1px solid #8bb8ff44", boxShadow: "0 35px 90px #0008", opacity: progress, transform: "translateX(" + ((1 - progress) * -45) + "px)" }}>
      <div style={{ display: "flex", gap: 9, marginBottom: 28 }}><i style={{ width: 12, height: 12, borderRadius: 20, background: "#ff8f9c" }} /><i style={{ width: 12, height: 12, borderRadius: 20, background: "#f3c16e" }} /><i style={{ width: 12, height: 12, borderRadius: 20, background: "#75d7b7" }} /><span style={{ color: "#7186a6", fontFamily: "Roboto Mono", fontSize: 15, marginLeft: 12 }}>your-app</span></div>
      {["// твоя идея", "const app = createProject();", "app.build();", "app.share();"].map((line, index) => <div key={line} style={{ marginTop: 25, color: index === 0 ? "#7185a3" : index === 3 ? "#a68bff" : "#b9d6ff", fontFamily: "Roboto Mono, monospace", fontSize: 19, whiteSpace: "nowrap" }}>{line}</div>)}
      <div style={{ marginTop: 44, height: 2, background: "linear-gradient(90deg,#8bb8ff,#a68bff,transparent)" }} />
      <div style={{ marginTop: 18, color: "#91a4c0", fontSize: 16, letterSpacing: 2 }}>BUILD / SHARE / DISCOVER</div>
    </div>
    <div style={{ position: "absolute", right: 90, top: 660, width: 400, height: 520, borderRadius: 44, padding: 12, background: "linear-gradient(145deg,#dbe5f3,#66758c 30%,#111a2a)", boxShadow: "0 35px 90px #0009", transform: "translateY(" + ((1 - progress) * 55) + "px)", opacity: progress }}>
      <div style={{ position: "absolute", inset: 12, borderRadius: 34, background: "#080e18", overflow: "hidden", padding: 28 }}>
        <div style={{ color: "#7f94b4", fontSize: 16, letterSpacing: 3 }}>ТВОЙ ПРОЕКТ</div>
        <div style={{ marginTop: 54, width: 120, height: 120, borderRadius: 34, display: "grid", placeItems: "center", fontSize: 58, color: BLUE, background: "linear-gradient(145deg,#8bb8ff24,#a68bff24)", border: "1px solid #8bb8ff66" }}>✦</div>
        <div style={{ color: WHITE, fontSize: 27, fontWeight: 700, marginTop: 34 }}>APP PROJECT</div>
        <div style={{ color: MUTED, fontSize: 16, marginTop: 12 }}>Готов поделиться</div>
        <div style={{ marginTop: 50, height: 48, borderRadius: 18, background: "#8bb8ff1d", border: "1px solid #8bb8ff66", display: "grid", placeItems: "center", color: "#c4dcff", fontSize: 16, letterSpacing: 2 }}>SHARE</div>
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", color: "#a8b9d1", fontSize: 20, letterSpacing: 4 }}>ОТ ИДЕИ — К ПРИЛОЖЕНИЮ</div>
    <SceneCaption text="А если ты сам создаёшь приложения — поделись своей работой. Пусть другие узнают о твоём проекте и попробуют его." from={18} end={258} />
  </SceneFrame>;
};

export const AppNestScene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 1 + Math.sin(frame / 10) * .025;
  const reveal = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  return <SceneFrame kicker="04 / CONNECT">
    <Title small="ОДНА ПЛОЩАДКА" large="Те, кто ищет. И те, кто создаёт." />
    <svg style={{ position: "absolute", left: 70, top: 520, width: 940, height: 820, opacity: reveal }} viewBox="0 0 940 820">
      <path d="M160 210 L470 390 L780 210 M160 610 L470 390 L780 610 M160 210 L160 610 M780 210 L780 610" fill="none" stroke="#8bb8ff66" strokeWidth="3" strokeDasharray="8 13" />
      <circle cx="470" cy="390" r="170" fill="#8bb8ff08" stroke="#8bb8ff33" strokeWidth="2" />
    </svg>
    <div style={{ position: "absolute", left: 95, top: 720, width: 270, padding: 28, borderRadius: 26, textAlign: "center", background: "#17253b", border: "1px solid #8bb8ff55", boxShadow: "0 25px 70px #0008", color: WHITE, fontSize: 23, fontWeight: 700 }}>ПОЛЬЗОВАТЕЛИ</div>
    <div style={{ position: "absolute", right: 95, top: 720, width: 270, padding: 28, borderRadius: 26, textAlign: "center", background: "#1e1a36", border: "1px solid #a68bff66", boxShadow: "0 25px 70px #0008", color: WHITE, fontSize: 23, fontWeight: 700 }}>СОЗДАТЕЛИ</div>
    <div style={{ position: "absolute", left: "50%", top: 850, width: 290, height: 150, transform: "translateX(-50%) scale(" + pulse + ")", borderRadius: 32, display: "grid", placeItems: "center", background: "linear-gradient(135deg,#253c5c,#1b2340)", border: "1px solid #a9caff88", boxShadow: "0 0 90px #8bb8ff22,0 25px 70px #0008", color: WHITE, fontSize: 36, fontWeight: 800, letterSpacing: 3 }}>APPNEST</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1120, textAlign: "center", color: "#8fa4c3", fontSize: 18, letterSpacing: 4 }}>ОБМЕН ОТКРЫТИЯМИ И РАБОТАМИ</div>
    <SceneCaption text="Одно место для тех, кто ищет приложения, и тех, кто их создаёт." from={18} end={198} />
  </SceneFrame>;
};

export const AppNestScene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame, fps, config: { damping: 18, stiffness: 85 } });
  return <SceneFrame kicker="05 / APPNEST">
    <div style={{ position: "absolute", top: 450, left: 0, right: 0, height: 470 }}>
      <OndaBlurReveal text="APPNEST" color={WHITE} fontFamily="Space Grotesk, Inter, sans-serif" fontSize={142} delay={18} duration={40} />
    </div>
    <div style={{ position: "absolute", top: 1000, left: 80, right: 80, textAlign: "center", opacity: reveal, transform: "translateY(" + ((1 - reveal) * 24) + "px)" }}>
      <div style={{ color: BLUE, fontSize: 26, letterSpacing: 8, fontWeight: 700 }}>СОЗДАВАЙ</div>
      <div style={{ color: WHITE, fontSize: 44, letterSpacing: 4, marginTop: 22, fontWeight: 700 }}>ДЕЛИСЬ</div>
      <div style={{ color: PURPLE, fontSize: 26, letterSpacing: 8, marginTop: 22, fontWeight: 700 }}>ОТКРЫВАЙ</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", color: "#7f91ad", fontFamily: "Roboto Mono", fontSize: 16, letterSpacing: 3 }}>ANDROID APPS • PEOPLE • IDEAS</div>
    <SceneCaption text="APPNEST. Создавай. Делись. Открывай." from={18} end={138} />
  </SceneFrame>;
};
