import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type ThreeDExplainerScene = {
  id: string;
  index: number;
  purpose: string;
  onScreenText: string;
  narration: string;
  durationFrames: number;
};

export type ThreeDExplainerProps = {
  scenes: ThreeDExplainerScene[];
  outputWidth: number;
  outputHeight: number;
  fps: number;
  showTextOverlays?: boolean;
};

const VoxelCharacter: React.FC<{ frame: number }> = ({ frame }) => {
  const breathe = Math.sin(frame / 18) * 0.025;
  return <group position={[-0.8, -0.15 + breathe, 0.55]}>
    {/* One reusable seated host: fixed geometry, colors and proportions across every shot. */}
    <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[0.62, 0.78, 0.42]} /><meshStandardMaterial color="#327c91" roughness={0.86} /></mesh>
    <mesh position={[0, 1.02, 0.02]} castShadow><boxGeometry args={[0.56, 0.56, 0.5]} /><meshStandardMaterial color="#d6a77c" roughness={0.9} /></mesh>
    <mesh position={[0, 1.31, 0.02]} castShadow><boxGeometry args={[0.59, 0.16, 0.53]} /><meshStandardMaterial color="#26374b" roughness={0.9} /></mesh>
    <mesh position={[-0.13, 1.08, 0.275]}><boxGeometry args={[0.055, 0.07, 0.025]} /><meshStandardMaterial color="#1d2734" /></mesh>
    <mesh position={[0.13, 1.08, 0.275]}><boxGeometry args={[0.055, 0.07, 0.025]} /><meshStandardMaterial color="#1d2734" /></mesh>
    <mesh position={[-0.38, 0.16, 0.16]} rotation={[0, 0, -0.42]} castShadow><boxGeometry args={[0.22, 0.68, 0.24]} /><meshStandardMaterial color="#d6a77c" /></mesh>
    <mesh position={[0.37, 0.16, 0.16]} rotation={[0, 0, 0.42]} castShadow><boxGeometry args={[0.22, 0.68, 0.24]} /><meshStandardMaterial color="#d6a77c" /></mesh>
    <mesh position={[-0.22, -0.42, 0.42]} rotation={[Math.PI / 2.4, 0, 0]} castShadow><boxGeometry args={[0.25, 0.72, 0.25]} /><meshStandardMaterial color="#34465c" /></mesh>
    <mesh position={[0.2, -0.42, 0.42]} rotation={[Math.PI / 2.4, 0, 0]} castShadow><boxGeometry args={[0.25, 0.72, 0.25]} /><meshStandardMaterial color="#34465c" /></mesh>
  </group>;
};

const StudioRoom: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <ambientLight intensity={0.72} />
    <directionalLight position={[4, 7, 6]} intensity={2.1} castShadow />
    <pointLight position={[-3, 3, 3]} intensity={0.8} color="#78b8e8" />
    <pointLight position={[3, 2, -2]} intensity={0.65} color="#e6a66d" />
    <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#26364a" roughness={0.95} /></mesh>
    <mesh position={[0, 1.7, -2.7]} receiveShadow><boxGeometry args={[12, 6, 0.18]} /><meshStandardMaterial color="#182538" roughness={0.95} /></mesh>
    <mesh position={[-3.4, 1.55, -2.56]}><boxGeometry args={[1.7, 1.1, 0.06]} /><meshStandardMaterial color="#304b62" /></mesh>
    <mesh position={[3.2, 1.55, -2.55]}><boxGeometry args={[1.4, 1.45, 0.07]} /><meshStandardMaterial color="#263d53" /></mesh>
    {/* Desk, legs, monitor and keyboard. */}
    <mesh position={[0.15, -0.05, -0.05]} castShadow receiveShadow><boxGeometry args={[3.25, 0.16, 1.3]} /><meshStandardMaterial color="#8a6349" roughness={0.82} /></mesh>
    {[-1.25, 1.55].map((x) => <mesh key={x} position={[x, -0.68, -0.05]} castShadow><boxGeometry args={[0.13, 1.2, 0.13]} /><meshStandardMaterial color="#604632" /></mesh>)}
    <mesh position={[0.7, 0.65, -0.42]} castShadow><boxGeometry args={[1.15, 0.76, 0.12]} /><meshStandardMaterial color="#111b29" metalness={0.2} roughness={0.45} /></mesh>
    <mesh position={[0.7, 0.65, -0.345]}><boxGeometry args={[1.02, 0.62, 0.025]} /><meshStandardMaterial color="#4b8da7" emissive="#153e59" emissiveIntensity={0.35} /></mesh>
    <mesh position={[0.7, 0.18, -0.4]}><boxGeometry args={[0.13, 0.3, 0.13]} /><meshStandardMaterial color="#64778b" /></mesh>
    <mesh position={[0.05, 0.08, 0.43]}><boxGeometry args={[0.75, 0.045, 0.28]} /><meshStandardMaterial color="#b6c4d1" /></mesh>
    {/* Chair. */}
    <mesh position={[-0.82, -0.25, 1.0]}><boxGeometry args={[0.92, 0.16, 0.85]} /><meshStandardMaterial color="#263c58" /></mesh>
    <mesh position={[-0.82, 0.25, 1.38]}><boxGeometry args={[0.9, 1.15, 0.14]} /><meshStandardMaterial color="#304a69" /></mesh>
    {/* Warm desk lamp. */}
    <mesh position={[1.65, 0.32, -0.15]}><cylinderGeometry args={[0.19, 0.24, 0.12, 6]} /><meshStandardMaterial color="#d49a57" /></mesh>
    <mesh position={[1.65, 0.76, -0.15]} rotation={[0, 0, -0.28]}><cylinderGeometry args={[0.055, 0.07, 0.78, 6]} /><meshStandardMaterial color="#b9c4cf" /></mesh>
    <mesh position={[1.57, 1.14, -0.15]} rotation={[0, 0, -0.35]}><coneGeometry args={[0.28, 0.3, 6]} /><meshStandardMaterial color="#e5b46f" emissive="#9d5c24" emissiveIntensity={0.22} /></mesh>
    {/* Plant and shelf props establish a recognizable studio rather than abstract shapes. */}
    <mesh position={[2.7, -0.72, -0.7]}><cylinderGeometry args={[0.25, 0.3, 0.38, 6]} /><meshStandardMaterial color="#a56d4c" /></mesh>
    {[0, 1, 2].map((n) => <mesh key={n} position={[2.7 + Math.sin(n * 2) * 0.18, -0.25 + n * 0.06, -0.7]} rotation={[0.2, n * 0.8, 0.3]}><boxGeometry args={[0.16, 0.72, 0.16]} /><meshStandardMaterial color="#5e9b78" /></mesh>)}
    <mesh position={[-3.4, 0.55, -2.38]}><boxGeometry args={[1.8, 0.12, 0.48]} /><meshStandardMaterial color="#6d5947" /></mesh>
    <mesh position={[-3.8, 0.94, -2.35]}><boxGeometry args={[0.42, 0.55, 0.3]} /><meshStandardMaterial color="#d49b60" /></mesh>
    <mesh position={[-3.25, 0.88, -2.35]}><boxGeometry args={[0.42, 0.44, 0.3]} /><meshStandardMaterial color="#6b8eaf" /></mesh>
    {/* Small desk mascot; it stays identical from shot to shot. */}
    <mesh position={[1.35, 0.22, 0.42]}><boxGeometry args={[0.26, 0.26, 0.26]} /><meshStandardMaterial color="#e7b36d" /></mesh>
    <mesh position={[1.29, 0.25, 0.555]}><boxGeometry args={[0.035, 0.045, 0.02]} /><meshStandardMaterial color="#243246" /></mesh>
    <mesh position={[1.41, 0.25, 0.555]}><boxGeometry args={[0.035, 0.045, 0.02]} /><meshStandardMaterial color="#243246" /></mesh>
    <VoxelCharacter frame={frame} />
  </>
);

const ExplainerShot: React.FC<{ scene: ThreeDExplainerScene; shotIndex: number; showTextOverlays: boolean }> = ({ scene, shotIndex, showTextOverlays }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cameraPositions: [number, number, number][] = [[0, 2.1, 8.8], [-2.8, 1.8, 7.4], [1.9, 2.5, 6.4], [2.8, 1.8, 7.6]];
  const camera = cameraPositions[shotIndex % cameraPositions.length]!;
  const zoom = interpolate(frame, [0, Math.max(1, scene.durationFrames)], [0.15, 0.45], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "linear-gradient(155deg,#182a40,#0b1320 68%,#101b2b)" }}>
    <ThreeCanvas width={width} height={height} camera={{ position: [camera[0] * (1 - zoom), camera[1], camera[2] - zoom] as [number, number, number], fov: 36 }}>
      <StudioRoom frame={frame} />
    </ThreeCanvas>
    {showTextOverlays && <>
    <div style={{ position: "absolute", left: "7%", right: "7%", top: "8%", padding: "3.5% 4%", borderRadius: 18, background: "rgba(9,16,27,0.82)", border: "1px solid rgba(174,208,236,0.32)", boxShadow: "0 16px 45px rgba(0,0,0,0.28)" }}>
      <div style={{ color: "#80d8c2", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: Math.round(height * 0.017), letterSpacing: 3, marginBottom: 12 }}>VIDEO STUDIO · 3D EXPLAINER</div>
      <div style={{ color: "#f4f7fb", fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: Math.round(height * 0.038), lineHeight: 1.12 }}>{scene.onScreenText}</div>
    </div>
    <div style={{ position: "absolute", left: "7%", right: "7%", bottom: "8%", padding: "3% 4%", borderRadius: 14, background: "rgba(8,14,24,0.88)", borderLeft: "5px solid #80d8c2" }}>
      <div style={{ color: "#cbd8e6", fontFamily: "Inter, sans-serif", fontSize: Math.round(height * 0.019), lineHeight: 1.35 }}>{scene.narration}</div>
    </div>
    <div style={{ position: "absolute", right: "7%", top: "49%", color: "#80d8c2", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: Math.round(height * 0.016) }}>{String(scene.index).padStart(2, "0")} / 0{shotIndex + 1}</div>
    </>}

  </AbsoluteFill>;
};

export const ThreeDExplainer: React.FC<ThreeDExplainerProps> = ({ scenes, showTextOverlays = false }) => {
  let cursor = 0;
  return <AbsoluteFill style={{ backgroundColor: "#0b1320" }}>
    {scenes.map((scene, index) => {
      const from = cursor;
      cursor += scene.durationFrames;
      return <Sequence key={scene.id} from={from} durationInFrames={scene.durationFrames}>
        <ExplainerShot scene={scene} shotIndex={index} showTextOverlays={showTextOverlays} />
      </Sequence>;
    })}
  </AbsoluteFill>;
};
