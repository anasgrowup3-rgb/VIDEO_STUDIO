import React from "react";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill, Audio, Sequence, Easing, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig
} from "remotion";

const W = 1080;
const H = 1920;
const WHITE = "#f7f5ff";
const LILAC = "#b7a4ff";
const CYAN = "#76e5ef";
const BG = "#05050b";

type SceneKind = "hook" | "practice" | "duel" | "shield" | "brand";

const Scene3D: React.FC<{ kind: SceneKind }> = ({ kind }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: f, fps, config: { damping: 16, stiffness: 82, mass: 0.8 } });
  const spin = f * 0.012;
  return (
    <>
      <color attach="background" args={["#05050b"]} />
      <fog attach="fog" args={["#05050b", 7, 23]} />
      <ambientLight intensity={0.38} />
      <hemisphereLight args={["#c7c3ff", "#080812", 0.85]} />
      <spotLight position={[3, 7, 6]} angle={0.5} penumbra={0.8} intensity={95} color="#d9d2ff" />
      <pointLight position={[-4, 1, 1]} intensity={55} color="#7957ff" />
      <pointLight position={[4, -2, -3]} intensity={38} color="#45d9e8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#080812" metalness={0.58} roughness={0.32} />
      </mesh>
      {kind === "hook" && (
        <group position={[0, -0.1, 0]} scale={0.95 + enter * 0.05}>
          <mesh position={[0, 0.1, 0]} castShadow>
            <capsuleGeometry args={[0.42, 1.05, 8, 24]} />
            <meshPhysicalMaterial color="#b8b4c8" metalness={0.72} roughness={0.24} clearcoat={1} />
          </mesh>
          <mesh position={[0, 1.05, 0]} castShadow>
            <icosahedronGeometry args={[0.38, 3]} />
            <meshPhysicalMaterial color="#e4e0f3" metalness={0.48} roughness={0.18} clearcoat={1} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.43, 0.72, 0]}>
              <mesh rotation={[0, 0, side * -0.42]} position={[side * 0.25, 0.2, 0]}>
                <cylinderGeometry args={[0.075, 0.09, 0.78, 20]} />
                <meshStandardMaterial color="#a8a4b8" metalness={0.7} roughness={0.24} />
              </mesh>
            </group>
          ))}
          {Array.from({ length: 7 }).map((_, i) => {
            const x = (i - 3) * 0.34;
            const snapped = f > 36 + i * 2;
            return (
              <group key={i}>
                <mesh position={[x, 2.2, 0]} rotation={[0, 0, snapped ? 0.2 * (i % 2 ? 1 : -1) : 0]}>
                  <cylinderGeometry args={[0.012, 0.012, snapped ? 0.5 : 1.15, 8]} />
                  <meshBasicMaterial color={snapped ? "#a78bfa" : "#b9b5d1"} transparent opacity={snapped ? 0.35 : 0.9} />
                </mesh>
                <mesh position={[x + (snapped ? (i % 2 ? 0.32 : -0.32) : 0), snapped ? 1.45 : 1.62, 0]}>
                  <sphereGeometry args={[0.035, 10, 10]} />
                  <meshBasicMaterial color={CYAN} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}
      {kind === "practice" && (
        <group rotation={[0.04, spin * 0.45, 0]} position={[0, 0, 0]}>
          {[0, 1, 2].map((i) => (
            <group key={i} position={[(i - 1) * 1.7, Math.sin(f / 17 + i) * 0.18, -0.1 - Math.abs(i - 1) * 0.3]} rotation={[0.05, (i - 1) * -0.18, (i - 1) * 0.12]}>
              <mesh scale={[1.12, 1.65, 0.12]} castShadow>
                <boxGeometry args={[1, 1, 1]} />
                <meshPhysicalMaterial color={i === 1 ? "#28214a" : "#141729"} metalness={0.48} roughness={0.19} transmission={0.16} thickness={0.45} clearcoat={1} />
              </mesh>
              <mesh position={[0, 0.42, 0.09]}>
                <torusGeometry args={[0.23, 0.035, 12, 48]} />
                <meshBasicMaterial color={i === 1 ? CYAN : LILAC} />
              </mesh>
              {[0, 1, 2].map((n) => (
                <mesh key={n} position={[0, -0.08 - n * 0.23, 0.09]}>
                  <boxGeometry args={[0.65 - n * 0.12, 0.025, 0.018]} />
                  <meshBasicMaterial color="#c7c2e5" transparent opacity={0.65 - n * 0.12} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}
      {kind === "duel" && (
        <group position={[0, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.2, -0.6]}>
            <torusGeometry args={[2.1, 0.035, 12, 100]} />
            <meshBasicMaterial color="#8068ff" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0.5, 0]} position={[0, -0.2, -0.6]}>
            <torusGeometry args={[1.6, 0.022, 10, 100]} />
            <meshBasicMaterial color="#51dce8" />
          </mesh>
          <mesh position={[interpolate(f, [0, 40], [-2.2, -0.12], { extrapolateRight: "clamp" }), 0.05, 0]} rotation={[spin, spin * 0.8, 0]} castShadow>
            <icosahedronGeometry args={[0.86, 2]} />
            <meshPhysicalMaterial color="#a18bff" metalness={0.84} roughness={0.16} clearcoat={1} />
          </mesh>
          <mesh position={[interpolate(f, [0, 40], [2.2, 0.12], { extrapolateRight: "clamp" }), 0.05, -0.2]} rotation={[-spin, spin, 0]} castShadow>
            <octahedronGeometry args={[0.92, 2]} />
            <meshPhysicalMaterial color="#70e5ed" metalness={0.78} roughness={0.18} clearcoat={1} />
          </mesh>
          {Array.from({ length: 18 }).map((_, i) => (
            <mesh key={i} position={[Math.sin(i * 9.3) * 2.8, Math.cos(i * 3.1) * 1.8, -0.8]} rotation={[i, i * 0.4, 0]}>
              <tetrahedronGeometry args={[0.055 + (i % 3) * 0.025]} />
              <meshBasicMaterial color={i % 2 ? CYAN : LILAC} />
            </mesh>
          ))}
        </group>
      )}
      {kind === "shield" && (
        <group position={[0, 0.05, 0]} rotation={[0, spin * 0.3, 0]} scale={0.9 + enter * 0.1}>
          <mesh rotation={[0, 0, Math.PI]} castShadow>
            <octahedronGeometry args={[1.45, 1]} />
            <meshPhysicalMaterial color="#c6c4e0" metalness={0.72} roughness={0.12} transmission={0.28} thickness={1.1} clearcoat={1} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI]} scale={0.72}>
            <octahedronGeometry args={[1.45, 1]} />
            <meshPhysicalMaterial color="#3e2c83" metalness={0.4} roughness={0.2} emissive="#5d35c7" emissiveIntensity={0.42} />
          </mesh>
          <mesh position={[0, 0.05, 0.8]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.55, 0.055, 16, 64]} />
            <meshBasicMaterial color="#e8e2ff" />
          </mesh>
          <mesh position={[0, 0.05, 0.82]}>
            <torusGeometry args={[0.3, 0.045, 12, 48]} />
            <meshBasicMaterial color={CYAN} />
          </mesh>
          {Array.from({ length: 12 }).map((_, i) => (
            <mesh key={i} position={[Math.sin(i * Math.PI / 6) * 1.8, Math.cos(i * Math.PI / 6) * 1.8, -0.3]} rotation={[0.3, i, i * 0.4]}>
              <tetrahedronGeometry args={[0.09]} />
              <meshBasicMaterial color="#a99aff" />
            </mesh>
          ))}
        </group>
      )}
      {kind === "brand" && (
        <group position={[0, 0, 0]} rotation={[0, spin * 0.18, 0]}>
          <mesh rotation={[Math.PI / 2.6, 0.2, 0]} castShadow>
            <torusKnotGeometry args={[1.45, 0.18, 180, 28, 2, 5]} />
            <meshPhysicalMaterial color="#b8a5ff" metalness={0.86} roughness={0.13} clearcoat={1} />
          </mesh>
          <mesh rotation={[0.4, -spin * 0.2, 0]}>
            <torusGeometry args={[2.15, 0.018, 8, 120]} />
            <meshBasicMaterial color="#6ee7ee" />
          </mesh>
          <mesh position={[0, 0, -1.1]}>
            <sphereGeometry args={[0.42, 32, 32]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      )}
    </>
  );
};

const WordReveal: React.FC<{ words: string[]; start: number; end: number; accentIndex?: number }> = ({ words, start, end, accentIndex = -1 }) => {
  const f = useCurrentFrame();
  const span = Math.max(1, end - start);
  const step = span / words.length;
  return (
    <div style={{ position: "absolute", left: 68, right: 68, top: "38%", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.16em 0.22em", textAlign: "center" }}>
      {words.map((word, i) => {
        const local = f - start - i * step;
        const p = spring({ frame: Math.max(0, local), fps: 30, config: { damping: 18, stiffness: 160, mass: 0.55 } });
        const opacity = interpolate(local, [-3, 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <span key={i} style={{
          color: i === accentIndex ? CYAN : WHITE, fontFamily: "Space Grotesk, Inter, sans-serif",
          fontSize: 68, lineHeight: 1.04, fontWeight: 750, letterSpacing: -2.5,
          opacity, scale: 0.78 + p * 0.22, filter: "blur(" + (1 - opacity) * 12 + "px)",
          textShadow: i === accentIndex ? "0 0 34px #68e7ef66" : "0 8px 28px #000a"
        }}>{word}</span>;
      })}
    </div>
  );
};

const SceneLabel: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ position: "absolute", top: 112, left: 76, right: 76, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "Roboto Mono, monospace", fontSize: 17, letterSpacing: 4, color: "#aaa5c5" }}>
    <span>ВЛИЯНИЕ</span><span>{label}</span>
  </div>
);

const Scene: React.FC<{ kind: SceneKind; label: string; words: string[]; start: number; end: number; accentIndex?: number }> = ({ kind, label, words, start, end, accentIndex }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const enter = spring({ frame, fps: 30, config: { damping: 22, stiffness: 80 } });
  const punch = interpolate(frame, [0, 8, 18], [1.08, 1, 1.025], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #19142e 0%, #090811 43%, #030308 100%)", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.25, 7.4 - punch * 0.3], fov: 38 }}>
        <Scene3D kind={kind} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(3,3,8,.15),transparent 24%,rgba(3,3,8,.08) 58%,#030308 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: "24%", height: 1, background: "linear-gradient(90deg,transparent,#b7a4ff55,transparent)", opacity: enter }} />
      <SceneLabel label={label} />
      <WordReveal words={words} start={start} end={end} accentIndex={accentIndex} />
      <div style={{ position: "absolute", bottom: 126, left: 76, right: 76, display: "flex", justifyContent: "space-between", alignItems: "center", color: "#77728e", fontFamily: "Roboto Mono, monospace", fontSize: 15, letterSpacing: 3 }}>
        <span>РАСПОЗНАЙ. ОТВЕТЬ. ВЛИЯЙ.</span><span>0{label.slice(0, 1)}</span>
      </div>
    </AbsoluteFill>
  );
};

const BrandEnd: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = spring({ frame: f, fps, config: { damping: 18, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 36%,#2a2050 0%,#0a0914 48%,#030308 100%)", overflow: "hidden" }}>
      <ThreeCanvas width={W} height={H} camera={{ position: [0, 0.2, 7], fov: 40 }}><Scene3D kind="brand" /></ThreeCanvas>
      <div style={{ position: "absolute", top: "35%", left: 35, right: 35, textAlign: "center", transform: "scale(" + (0.88 + reveal * 0.12) + ")", opacity: reveal }}>
        <div style={{ color: WHITE, fontFamily: "Space Grotesk, Inter, sans-serif", fontSize: 88, lineHeight: 0.95, fontWeight: 800, letterSpacing: -4, textShadow: "0 0 42px #9e8bff55" }}>ВЛИЯНИЕ</div>
        <div style={{ marginTop: 30, color: CYAN, fontSize: 22, fontWeight: 700, letterSpacing: 6 }}>ТРЕНАЖЁР ПРОТИВ МАНИПУЛЯЦИЙ</div>
      </div>
      <div style={{ position: "absolute", left: 76, right: 76, bottom: 250, textAlign: "center", opacity: reveal }}>
        <div style={{ color: WHITE, fontSize: 34, fontWeight: 750, letterSpacing: 1 }}>ОТКРОЙ МИНИ-АПП В TELEGRAM</div>
        <div style={{ marginTop: 22, color: CYAN, fontFamily: "Roboto Mono, monospace", fontSize: 30, letterSpacing: 4 }}>@app_1m</div>
      </div>
      <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, textAlign: "center", color: "#77728e", fontFamily: "Roboto Mono, monospace", fontSize: 16, letterSpacing: 5 }}>ЗАМЕЧАЙ • ТРЕНИРУЙСЯ • ОТВЕЧАЙ</div>
    </AbsoluteFill>
  );
};

const SoundDesign: React.FC = () => {
  const cues = [
    { at: 0, src: "assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg", volume: 0.62 },
    { at: 22, src: "assets/audio/cc0/whoosh/fs-683101-quick-woosh.ogg", volume: 0.5 },
    { at: 48, src: "assets/audio/cc0/impact/kenney-impact-impactpunch-heavy-000.ogg", volume: 0.55 },
    { at: 78, src: "assets/audio/cc0/typing/fs-323432-typing.ogg", volume: 0.34 },
    { at: 132, src: "assets/audio/cc0/pop/fs-467951-ui-button-click.ogg", volume: 0.55 },
    { at: 168, src: "assets/audio/cc0/whoosh/fs-264777-swoosh.ogg", volume: 0.5 },
    { at: 222, src: "assets/audio/cc0/impact/fs-177242-cinematic-impact.ogg", volume: 0.62 },
    { at: 270, src: "assets/audio/cc0/riser/fs-685256-riser-sound-effect-short-wav.ogg", volume: 0.42 },
    { at: 342, src: "assets/audio/cc0/impact/kenney-impact-impactpunch-heavy-000.ogg", volume: 0.58 },
    { at: 390, src: "assets/audio/cc0/pop/fs-447910-plop.ogg", volume: 0.52 },
    { at: 420, src: "assets/audio/cc0/transition/kenney-interface-maximize-005.ogg", volume: 0.42 }
  ];
  return (
    <>
      <Sequence from={0} durationInFrames={450}><Audio src={staticFile("assets/music/cc0/battle-loop.ogg")} volume={0.22} loop /></Sequence>
      {cues.map((cue, i) => <Sequence key={i} from={cue.at}><Audio src={staticFile(cue.src)} volume={cue.volume} /></Sequence>)}
      {["Тебя торопят?", "Давят на чувство вины?", "Заставляют сомневаться?", "Замечай манипуляции.", "Тренируйся. Отвечай. Побеждай.", "Влияние. Найди мини-апп в Telegram."].map((_, i) => (
        <Sequence key={i} from={[0, 75, 165, 255, 330, 390][i]}>
          <Audio src={staticFile("uploads/vliyanie-voice-" + (i + 1) + ".wav")} volume={1} />
        </Sequence>
      ))}
    </>
  );
};

export const VliyaniePromo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <Sequence from={0} durationInFrames={75}><Scene kind="hook" label="01 / ДАВЛЕНИЕ" words={["ТЕБЯ", "ТОРОПЯТ?"]} start={6} end={66} accentIndex={1} /></Sequence>
    <Sequence from={75} durationInFrames={90}><Scene kind="practice" label="02 / СЦЕНАРИИ" words={["ДАВЯТ", "НА", "ЧУВСТВО", "ВИНЫ?"]} start={5} end={78} accentIndex={3} /></Sequence>
    <Sequence from={165} durationInFrames={90}><Scene kind="duel" label="03 / ДУЭЛЬ" words={["ЗАСТАВЛЯЮТ", "СОМНЕВАТЬСЯ?"]} start={5} end={78} accentIndex={1} /></Sequence>
    <Sequence from={255} durationInFrames={75}><Scene kind="shield" label="04 / КОНТРОЛЬ" words={["ЗАМЕЧАЙ", "МАНИПУЛЯЦИИ."]} start={5} end={66} accentIndex={1} /></Sequence>
    <Sequence from={330} durationInFrames={60}><Scene kind="brand" label="05 / ДЕЙСТВИЕ" words={["ТРЕНИРУЙСЯ.", "ОТВЕЧАЙ.", "ПОБЕЖДАЙ."]} start={2} end={54} accentIndex={2} /></Sequence>
    <Sequence from={390} durationInFrames={60}><BrandEnd /></Sequence>
    <SoundDesign />
  </AbsoluteFill>
);
