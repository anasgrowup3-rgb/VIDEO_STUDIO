import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useFrame, useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

export const CHANNEL_HANDLE = "@app_1m";
const TOTAL_FRAMES = 660;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const cameraEase = (t: number) => t * t * (3 - 2 * t);
const fade = (f: number, start: number, end: number, edge = 14) =>
  interpolate(f, [start, start + edge, end - edge, end], [0, 1, 1, 0], clamp);

const makePath = () => new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0.15, 16),
  new THREE.Vector3(0.2, 0.62, 12),
  new THREE.Vector3(-0.8, -0.42, 8),
  new THREE.Vector3(1.0, 0.32, 3),
  new THREE.Vector3(-0.95, -0.5, -3),
  new THREE.Vector3(0.62, 0.48, -8),
  new THREE.Vector3(-0.2, 0.18, -13.8),
  new THREE.Vector3(0, 0.08, -8.5)
], false, "catmullrom", 0.52);

const makeTextTexture = (text: string, color: string, fontSize: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable for world typography");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 " + fontSize + "px Montserrat, Arial, sans-serif";
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width * 0.96);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
};

const TextPlane: React.FC<{
  text: string; color?: string; fontSize?: number; width?: number; height?: number;
  position: [number, number, number]; opacity?: number; blur?: number; rotation?: [number, number, number];
}> = ({ text, color = "#F7F5FF", fontSize = 170, width = 5.4, height = 0.82, position, opacity = 1, blur = 0, rotation = [0, 0, 0] }) => {
  const texture = useMemo(() => makeTextTexture(text, color, fontSize), [text, color, fontSize]);
  const material = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uMap: { value: texture }, uBlur: { value: blur }, uOpacity: { value: opacity } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: "uniform sampler2D uMap; uniform float uBlur; uniform float uOpacity; varying vec2 vUv; void main(){ vec2 b=vec2(uBlur); vec4 c=texture2D(uMap,vUv)*0.40; c+=texture2D(uMap,vUv+vec2(b.x,0.0))*0.15; c+=texture2D(uMap,vUv-vec2(b.x,0.0))*0.15; c+=texture2D(uMap,vUv+vec2(0.0,b.y))*0.15; c+=texture2D(uMap,vUv-vec2(0.0,b.y))*0.15; gl_FragColor=vec4(c.rgb,c.a*uOpacity); }"
  }), [texture, blur]);
  material.uniforms.uOpacity.value = opacity;
  return <mesh position={position} rotation={rotation}>
    <planeGeometry args={[width, height]} />
    <primitive object={material} attach="material" />
  </mesh>;
};

const SkyDome: React.FC<{ frame: number }> = ({ frame }) => {
  const material = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: [
      "uniform float uTime; varying vec2 vUv;",
      "float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }",
      "float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y); }",
      "void main(){ float g=smoothstep(0.0,1.0,vUv.y); vec3 low=vec3(0.035,0.025,0.095); vec3 mid=vec3(0.12,0.075,0.25); vec3 high=vec3(0.025,0.12,0.17); vec3 col=mix(low,mid,g); col=mix(col,high,smoothstep(0.48,1.0,g)); float n=noise(vUv*vec2(110.0,190.0)+uTime*0.012); float cloud=noise(vUv*vec2(7.0,12.0)+vec2(uTime*0.006,-uTime*0.004)); col+=vec3(0.15,0.10,0.26)*cloud*0.24; col+=(n-0.5)*0.055; float neb=exp(-pow((vUv.x-0.72)*3.2,2.0)-pow((vUv.y-0.54)*4.0,2.0)); col+=vec3(0.13,0.42,0.38)*neb*0.30; gl_FragColor=vec4(col,1.0); }"
    ].join("\n")
  }), []);
  material.uniforms.uTime.value = frame / 30;
  return <mesh><sphereGeometry args={[80, 48, 32]} /><primitive object={material} attach="material" /></mesh>;
};

const WorldParticles: React.FC<{ frame: number }> = ({ frame }) => {
  const geometry = useMemo(() => {
    const values: number[] = [];
    for (let i = 0; i < 260; i++) values.push(Math.sin(i * 12.9898) * 5.2, Math.cos(i * 7.233) * 3.5, 17 - ((i * 37) % 390) / 10);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(values, 3));
    return g;
  }, []);
  return <points rotation={[0, frame * 0.0007, 0]} geometry={geometry}>
    <pointsMaterial color="#C8F7F1" size={0.055} transparent opacity={0.68} sizeAttenuation depthWrite={false} />
  </points>;
};

const Lighting = () => <>
  <ambientLight intensity={0.52} />
  <hemisphereLight args={["#E8E1FF", "#252047", 1.05]} />
  <directionalLight position={[4, 8, 9]} intensity={2.35} color="#F3F1FF" />
  <pointLight position={[-5, 2, 10]} intensity={34} distance={45} color="#927AFF" />
  <pointLight position={[5, -1, -4]} intensity={28} distance={38} color="#76E7D1" />
  <pointLight position={[-2, 5, -13]} intensity={25} distance={34} color="#B5A2FF" />
</>;

const GlowArchitecture: React.FC<{ frame: number }> = ({ frame }) => <>
  <mesh position={[-4.2, 2.1, 10.4]} rotation={[0.4, 0.2, 0.22]}><torusGeometry args={[2.65, 0.055, 16, 100]} /><meshBasicMaterial color="#9B86FF" transparent opacity={0.46} /></mesh>
  <mesh position={[4.3, -1.4, 3.4]} rotation={[0.1, 0.65, -0.28]}><torusGeometry args={[2.2, 0.07, 16, 100]} /><meshBasicMaterial color="#77E9D5" transparent opacity={0.36} /></mesh>
  <mesh position={[-3.7, 1.2, -6.2]} rotation={[0.7, 0.3, 0.6]}><icosahedronGeometry args={[1.8, 1]} /><meshPhysicalMaterial color="#8D7CEB" emissive="#4A3A9D" emissiveIntensity={0.65} roughness={0.24} metalness={0.18} clearcoat={1} /></mesh>
  <mesh position={[3.9, 1.5, -10.2]} rotation={[0.2, frame * 0.001, 0.3]}><torusKnotGeometry args={[1.1, 0.08, 120, 16, 2, 3]} /><meshBasicMaterial color="#A4F4E6" transparent opacity={0.4} /></mesh>
</>;

const GlassTile: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; scale?: number; accent: string; kind: "duo" | "influence" | "who" }> =
({ position, rotation = [0, 0, 0], scale = 1, accent, kind }) => {
  const geometry = useMemo(() => new RoundedBoxGeometry(1.22, 1.22, 0.22, 7, 0.13), []);
  return <group position={position} rotation={rotation} scale={scale}>
    <mesh geometry={geometry} castShadow><meshPhysicalMaterial color="#D8D1FF" metalness={0.12} roughness={0.13} transmission={0.82} thickness={0.8} ior={1.24} clearcoat={1} clearcoatRoughness={0.06} /></mesh>
    <mesh position={[0, 0, 0.16]}>
      {kind === "duo" ? <sphereGeometry args={[0.19, 32, 24]} /> : kind === "influence" ? <torusGeometry args={[0.25, 0.065, 12, 48]} /> : <icosahedronGeometry args={[0.22, 1]} />}
      <meshPhysicalMaterial color={accent} emissive={accent} emissiveIntensity={0.62} roughness={0.18} metalness={0.12} clearcoat={1} />
    </mesh>
    {kind === "duo" && <mesh position={[0.28, -0.2, 0.17]}><sphereGeometry args={[0.11, 24, 20]} /><meshBasicMaterial color="#F8FFFF" /></mesh>}
    {kind === "who" && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-0.31 + (i % 5) * 0.155, -0.24 + Math.floor(i / 5) * 0.22, 0.18]}><sphereGeometry args={[0.035, 12, 10]} /><meshBasicMaterial color="#F7FFFF" /></mesh>)}
  </group>;
};

const Orb: React.FC<{ position: [number, number, number]; scale?: [number, number, number]; opacity?: number; tint?: string }> =
({ position, scale = [1, 1, 1], opacity = 1, tint = "#D9D2FF" }) => <group position={position} scale={scale}>
  <mesh><sphereGeometry args={[0.48, 48, 36]} /><meshPhysicalMaterial color={tint} emissive="#6250C7" emissiveIntensity={0.22} roughness={0.16} metalness={0.1} clearcoat={1} clearcoatRoughness={0.05} transparent opacity={opacity} /></mesh>
  <mesh position={[-0.16, 0.08, 0.405]} scale={0.92}><sphereGeometry args={[0.085, 24, 20]} /><meshBasicMaterial color="#17172C" transparent opacity={opacity} /></mesh>
  <mesh position={[0.16, 0.08, 0.405]} scale={0.92}><sphereGeometry args={[0.085, 24, 20]} /><meshBasicMaterial color="#17172C" transparent opacity={opacity} /></mesh>
  <mesh position={[-0.18, 0.12, 0.47]}><sphereGeometry args={[0.022, 12, 10]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={opacity} /></mesh>
  <mesh position={[0.14, 0.12, 0.47]}><sphereGeometry args={[0.022, 12, 10]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={opacity} /></mesh>
  <mesh scale={1.34}><sphereGeometry args={[0.48, 32, 24]} /><meshBasicMaterial color="#9C8AFF" transparent opacity={0.055 * opacity} /></mesh>
</group>;


const RobotHero: React.FC<{ position: [number, number, number]; frame: number; scale?: number; tint?: string; variant?: number }> = ({
  position, frame, scale = 0.66, tint = "#87949D", variant = 0
}) => {
  const headGeo = useMemo(() => new RoundedBoxGeometry(1.92, 1.48, 0.92, 8, 0.16), []);
  const screenGeo = useMemo(() => new RoundedBoxGeometry(1.40, 0.82, 0.12, 8, 0.12), []);
  const eyeGeo = useMemo(() => new RoundedBoxGeometry(0.24, 0.27, 0.065, 5, 0.07), []);
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(0.68, 0.52, 0.52, 6, 0.13), []);
  const limbGeo = useMemo(() => new THREE.CapsuleGeometry(0.105, 0.31, 5, 10), []);
  const blinkPhase = ((frame + variant * 37) % 143);
  const blink = blinkPhase > 132 ? interpolate(blinkPhase, [132, 135, 142], [1, 0.09, 1], clamp) : 1;
  const idle = Math.sin((frame + variant * 8) / 17);
  const hopPulse = (at: number) => {
    const t = frame - at - variant * 3;
    return t < 0 || t > 38 ? 0 : Math.exp(-t * 0.105) * Math.sin(t * 0.19);
  };
  const hop = hopPulse(84) + hopPulse(226) * 0.68 + hopPulse(458) * 0.9;
  const anticipation = Math.max(
    interpolate(frame, [78, 84, 90], [0, 1, 0], clamp),
    interpolate(frame, [220, 226, 232], [0, 0.72, 0], clamp),
    interpolate(frame, [452, 458, 464], [0, 0.9, 0], clamp)
  );
  const landing = Math.max(
    interpolate(frame, [112, 115, 127], [0, 1, 0], clamp),
    interpolate(frame, [254, 258, 270], [0, 0.72, 0], clamp),
    interpolate(frame, [486, 490, 502], [0, 0.9, 0], clamp)
  );
  const squash = Math.max(anticipation * 0.12, landing * 0.15);
  const sx = 1 + squash * 0.72 - hop * 0.035;
  const sy = 1 - squash + hop * 0.12;
  const headTurn = Math.sin((frame + variant * 9) / 31) * 0.045 + (frame > 330 && frame < 450 ? -0.06 : 0);
  const armWave = frame >= 330 && frame < 450 ? Math.sin((frame - 330) / 7) * 0.42 : frame >= 450 ? Math.sin((frame - 450) / 12) * 0.22 : 0;
  const legStep = Math.sin((frame + variant * 12) / 8) * 0.055;
  const rootY = position[1] + hop * 0.34;
  const headMaterial = <meshPhysicalMaterial color={tint} roughness={0.43} metalness={0.12} clearcoat={0.7} clearcoatRoughness={0.22} />;
  const darkMaterial = <meshPhysicalMaterial color="#17232B" roughness={0.14} metalness={0.28} clearcoat={1} clearcoatRoughness={0.06} />;
  return <group position={[position[0], rootY, position[2]]} scale={scale}>
    <mesh position={[0, -1.02, -0.05]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.82 + Math.abs(hop) * 0.18, 0.34 + Math.abs(hop) * 0.08, 1]}>
      <circleGeometry args={[0.52, 40]} /><meshBasicMaterial color="#070A13" transparent opacity={0.23 - Math.min(0.12, Math.abs(hop) * 0.4)} depthWrite={false} />
    </mesh>
    <group scale={[sx, sy, 1 / Math.sqrt(Math.max(0.5, sx * sy))]}>
      <mesh geometry={bodyGeo} position={[0, -0.57, 0]} castShadow>{headMaterial}</mesh>
      <group position={[0, -0.79, 0]}>
        <group position={[-0.22, -0.31 + legStep, 0]} rotation={[0, 0, -legStep * 1.6]}>
          <mesh geometry={limbGeo} rotation={[0, 0, -0.08]} castShadow><meshPhysicalMaterial color="#4D5B64" roughness={0.48} clearcoat={0.35} /></mesh>
        </group>
        <group position={[0.22, -0.31 - legStep, 0]} rotation={[0, 0, legStep * 1.6]}>
          <mesh geometry={limbGeo} rotation={[0, 0, 0.08]} castShadow><meshPhysicalMaterial color="#4D5B64" roughness={0.48} clearcoat={0.35} /></mesh>
        </group>
      </group>
      <group position={[-0.43, -0.45, 0]} rotation={[0, 0, -0.22 - armWave]}>
        <mesh geometry={limbGeo} rotation={[0, 0, -0.42]} castShadow><meshPhysicalMaterial color="#596770" roughness={0.42} clearcoat={0.5} /></mesh>
      </group>
      <group position={[0.43, -0.45, 0]} rotation={[0, 0, 0.22 + armWave]}>
        <mesh geometry={limbGeo} rotation={[0, 0, 0.42]} castShadow><meshPhysicalMaterial color="#596770" roughness={0.42} clearcoat={0.5} /></mesh>
      </group>
      <group position={[0, 0.24 + idle * 0.018, 0]} rotation={[0, headTurn, Math.sin(frame / 43) * 0.035]}>
        <mesh geometry={headGeo} castShadow receiveShadow>{headMaterial}</mesh>
        <mesh geometry={screenGeo} position={[0, -0.015, 0.475]}>{darkMaterial}</mesh>
        <mesh geometry={eyeGeo} position={[-0.17, -0.11, 0.55]} scale={[1, blink, 1]}>
          <meshBasicMaterial color="#F7FFFF" toneMapped={false} />
        </mesh>
        <mesh geometry={eyeGeo} position={[0.17, -0.11, 0.55]} scale={[1, blink, 1]}>
          <meshBasicMaterial color="#F7FFFF" toneMapped={false} />
        </mesh>
        <group position={[-0.98, 0.05, 0.02]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh><sphereGeometry args={[0.19, 32, 24]} /><meshPhysicalMaterial color="#596870" roughness={0.36} clearcoat={0.65} /></mesh>
          <mesh position={[0, 0, 0.16]}><circleGeometry args={[0.12, 32]} /><meshBasicMaterial color="#77E8D5" toneMapped={false} /></mesh>
          <TextPlane text="M" color="#152B35" fontSize={190} width={0.15} height={0.15} position={[0, 0, 0.165]} />
        </group>
        <mesh position={[0.98, 0.05, 0.02]}><sphereGeometry args={[0.13, 24, 20]} /><meshPhysicalMaterial color="#6557A7" emissive="#A99AFF" emissiveIntensity={0.3} roughness={0.28} /></mesh>
      </group>
    </group>
  </group>;
};

const CameraRig: React.FC<{ path: THREE.CatmullRomCurve3; frame: number; cameraOffset: number }> = ({ path, frame, cameraOffset }) => {
  const { camera } = useThree();
  const t = cameraEase(Math.max(0, Math.min(1, frame / (TOTAL_FRAMES - 1))));
  const p = path.getPointAt(t);
  const push = Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - 24) / 590)));
  const orbit = Math.sin(frame / 76) * 0.22;
  camera.position.set(p.x + cameraOffset + orbit * 0.32, p.y + Math.sin(frame / 115) * 0.12, p.z + push * 0.65);
  camera.lookAt(p.x * 0.18 + cameraOffset * 0.16 - orbit * 0.12, p.y * 0.18, p.z - 5.0);
  camera.rotateZ(Math.sin(frame / 94) * 0.018 + Math.sin(frame / 180) * 0.008);
  camera.fov = 52 - push * 2.4;
  camera.updateProjectionMatrix();
  return null;
};

const HeroGuide: React.FC<{ path: THREE.CatmullRomCurve3; frame: number; split: number; squash: number; stretch: number }> =
({ path, frame, split, squash, stretch }) => {
  const t = cameraEase(Math.max(0, Math.min(1, frame / (TOTAL_FRAMES - 1))));
  const guideT = t < 0.94 ? Math.min(0.995, t + 0.055) : Math.max(0, t - 0.045);
  const p = path.getPointAt(guideT);
  const bob = Math.sin(frame / 12) * 0.035;
  const scale = 0.72 + stretch * 0.04 - squash * 0.035;
  return <>
    <RobotHero position={[p.x - split * 0.72, p.y - 0.58 + bob, p.z - 3.15]} frame={frame} scale={scale} />
    {split > 0.01 && <RobotHero position={[p.x + split * 0.72, p.y - 0.58 - bob * 0.5, p.z - 3.28]} frame={frame - 4} scale={scale * split * 0.9} tint="#A8B8B8" variant={1} />}
    <mesh position={[p.x - 0.38, p.y - 1.28, p.z - 3.55]} scale={[0.62 + stretch * 0.2, 0.08, 0.16]}>
      <sphereGeometry args={[1, 28, 20]} /><meshBasicMaterial color="#9B8AFF" transparent opacity={0.12} depthWrite={false} />
    </mesh>
  </>;
};

const ChallengeOrb: React.FC<{ frame: number }> = ({ frame }) => {
  const x = interpolate(frame, [90, 126, 166, 205], [-0.7, 0.68, -0.55, 0.12], clamp);
  const visible = fade(frame, 92, 210, 16);
  return <group position={[x, -0.55 + Math.sin(frame / 6) * 0.14, 7.65]} scale={visible}>
    <mesh><sphereGeometry args={[0.19, 32, 24]} /><meshPhysicalMaterial color="#B8FFF0" emissive="#66D9C7" emissiveIntensity={1.1} roughness={0.12} clearcoat={1} /></mesh>
    <mesh scale={1.9}><sphereGeometry args={[0.19, 24, 20]} /><meshBasicMaterial color="#7DEDD9" transparent opacity={0.12} /></mesh>
  </group>;
};

const InfluenceWaves: React.FC<{ frame: number }> = ({ frame }) => {
  const active = fade(frame, 210, 330, 10);
  return <group position={[0, -0.48, 1.45]}>
    {[0, 1, 2, 3].map((i) => {
      const phase = ((frame - 218 + i * 12) % 68) / 68;
      const radius = 0.55 + Math.max(0, phase) * 2.5;
      const opacity = active * (1 - Math.max(0, phase)) * 0.52;
      return <mesh key={i} scale={radius} rotation={[0, 0, i * 0.13]}><torusGeometry args={[1, 0.018, 8, 100]} /><meshBasicMaterial color={i % 2 ? "#BDAAFF" : "#7CE8D5"} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>;
    })}
  </group>;
};

const QuestionBubbles: React.FC<{ frame: number }> = ({ frame }) => {
  const active = fade(frame, 330, 450, 12);
  return <group>
    {Array.from({ length: 10 }, (_, i) => {
      const x = (i - 4.5) * 0.34;
      const y = 0.12 + Math.sin(i * 0.72) * 0.22 + Math.sin(frame / 11 + i) * 0.045;
      const scale = active * (0.76 + 0.24 * Math.sin(Math.min(1, Math.max(0, (frame - 330 - i * 2) / 14)) * Math.PI / 2));
      return <group key={i} position={[x, y, -4.55]} scale={scale}>
        <mesh><sphereGeometry args={[0.18 + (i % 3) * 0.018, 32, 24]} /><meshPhysicalMaterial color="#C6FFF1" emissive="#5DCDBA" emissiveIntensity={0.22} roughness={0.13} transmission={0.48} thickness={0.55} clearcoat={1} /></mesh>
        <TextPlane text="?" color="#FFFFFF" fontSize={170} width={0.23} height={0.24} position={[0, 0, 0.17]} />
      </group>;
    })}
  </group>;
};

const AppCluster: React.FC<{ frame: number }> = ({ frame }) => {
  const reveal = interpolate(frame, [450, 472], [0, 1], clamp);
  const converge = interpolate(frame, [452, 590], [1, 0], clamp);
  const xs = [-2.25 * converge - 1.35 * (1 - converge), 0, 2.25 * converge + 1.35 * (1 - converge)];
  return <>
    <group scale={reveal}>
      <GlassTile position={[xs[0], -0.45, -15.45]} rotation={[0.06, -0.18, -0.08]} scale={0.82} accent="#AFA0FF" kind="duo" />
      <GlassTile position={[xs[1], -0.45, -15.25]} rotation={[-0.04, 0.04, 0.02]} scale={0.88} accent="#7CE8D5" kind="influence" />
      <GlassTile position={[xs[2], -0.45, -15.45]} rotation={[0.08, 0.18, 0.08]} scale={0.82} accent="#D9D0FF" kind="who" />
    </group>
    <TextPlane text="NEURO DUO" color="#D9D0FF" fontSize={86} width={1.42} height={0.19} position={[xs[0], -1.28, -15.2]} opacity={reveal} blur={0.0008} />
    <TextPlane text="ВЛИЯНИЕ" color="#A8F5E8" fontSize={86} width={1.22} height={0.19} position={[xs[1], -1.28, -15.0]} opacity={reveal} blur={0.0008} />
    <TextPlane text="WHO KNOWS ME" color="#E6DFFF" fontSize={72} width={1.5} height={0.19} position={[xs[2], -1.28, -15.2]} opacity={reveal} blur={0.0008} />
  </>;
};

const WordDrums: React.FC<{ frame: number }> = ({ frame }) => {
  const op = interpolate(frame, [458, 476], [0, 1], clamp);
  return <group position={[1.65, 0.4, -15.0]} rotation={[0, -0.22, 0]}>
    {["ИГРАЙ", "ПРОВЕРЯЙ", "СОЗДАВАЙ"].map((word, i) => <TextPlane key={word} text={word} color={i === 1 ? "#8FEBDD" : "#D9D2FF"} fontSize={125} width={2.3} height={0.38} position={[0, 1.12 - i * 0.52, 0]} opacity={op} blur={0.0012} />)}
  </group>;
};

const WorldScene: React.FC<{ cameraOffset: number }> = ({ cameraOffset }) => {
  const frame = useCurrentFrame();
  const path = useMemo(makePath, []);
  const backOut = (x: number) => { const c = 1.70158; const y = x - 1; return 1 + (c + 1) * y * y * y + c * y * y; };
  const split = Math.max(
    0,
    interpolate(frame, [92, 106], [0, 1.08], { ...clamp, easing: (x) => backOut(x) }),
    interpolate(frame, [196, 210], [1, 0], clamp)
  );
  const squash = Math.max(interpolate(frame, [205, 210, 216], [0, 1, 0], clamp), interpolate(frame, [448, 453, 460], [0, 0.9, 0], clamp));
  const stretch = Math.max(interpolate(frame, [218, 230, 245], [0, 1, 0], clamp), interpolate(frame, [458, 470, 484], [0, 1, 0], clamp));
  const hook = fade(frame, 0, 90, 12);
  const neuro = fade(frame, 90, 210, 12);
  const influence = fade(frame, 210, 330, 12);
  const who = fade(frame, 330, 450, 12);
  const finale = interpolate(frame, [450, 472], [0, 1], clamp);
  return <>
    <color attach="background" args={["#0A0718"]} />
    <fog attach="fog" args={["#17132D", 16, 42]} />
    <SkyDome frame={frame} />
    <Lighting />
    <GlowArchitecture frame={frame} />
    <WorldParticles frame={frame} />
    <CameraRig path={path} frame={frame} cameraOffset={cameraOffset} />
    <HeroGuide path={path} frame={frame} split={split} squash={squash} stretch={stretch} />
    <ChallengeOrb frame={frame} />
    <InfluenceWaves frame={frame} />
    <QuestionBubbles frame={frame} />
    <GlassTile position={[-2.1, -0.55, 8.05]} rotation={[0.08, -0.22, -0.12]} scale={0.74 * neuro} accent="#AFA0FF" kind="duo" />
    <GlassTile position={[2.0, -0.35, 1.65]} rotation={[-0.12, 0.2, 0.1]} scale={0.7 * influence} accent="#7CE8D5" kind="influence" />
    <GlassTile position={[-2.05, -0.42, -4.35]} rotation={[0.1, -0.2, -0.1]} scale={0.7 * who} accent="#D9D0FF" kind="who" />
    <AppCluster frame={frame} />
    <WordDrums frame={frame} />
    <TextPlane text="ТЕХНОЛОГИИ" color="#C8BFFF" fontSize={270} width={8.2} height={1.0} position={[0, 1.25, 13.15]} opacity={hook} blur={0.0012} />
    <TextPlane text="ХВАТИТ ПРОСТО ЧИТАТЬ" color="#F7F5FF" fontSize={115} width={5.6} height={0.52} position={[0, 0.42, 13.0]} opacity={hook} />
    <TextPlane text="NEURO DUO" color="#E8E1FF" fontSize={205} width={5.3} height={0.8} position={[0, 1.25, 7.85]} opacity={neuro} />
    <TextPlane text="ИСПЫТАНИЯ С ДРУЗЬЯМИ" color="#A9F4E6" fontSize={92} width={5.0} height={0.38} position={[0, -1.35, 7.72]} opacity={neuro} />
    <TextPlane text="ВЛИЯНИЕ" color="#A9F4E6" fontSize={235} width={5.2} height={0.86} position={[0, 1.25, 1.55]} opacity={influence} />
    <TextPlane text="КАК СИЛЬНО ТЫ ВЛИЯЕШЬ?" color="#F4F0FF" fontSize={88} width={5.1} height={0.38} position={[0, -1.45, 1.42]} opacity={influence} />
    <TextPlane text="WHO KNOWS ME" color="#E3D9FF" fontSize={176} width={5.4} height={0.72} position={[0, 1.22, -4.65]} opacity={who} />
    <TextPlane text="10 ВОПРОСОВ. КТО ЗНАЕТ ТЕБЯ?" color="#A9F4E6" fontSize={86} width={5.1} height={0.38} position={[0, -1.45, -4.78]} opacity={who} />
    <TextPlane text="APP M" color="#F8F6FF" fontSize={330} width={5.8} height={1.28} position={[0, 1.45, -15.55]} opacity={finale} />
    <TextPlane text="ИИ • НЕЙРОСЕТИ • ПРИЛОЖЕНИЯ" color="#BEB0FF" fontSize={95} width={5.2} height={0.42} position={[0, 0.42, -15.48]} opacity={finale} />
    <TextPlane text="ЭКСПЕРИМЕНТЫ. МЫ СОЗДАЁМ." color="#A9F4E6" fontSize={94} width={5.2} height={0.42} position={[0, -0.28, -15.46]} opacity={finale} />
    <TextPlane text="ОТКРОЙ БОЛЬШЕ ВОЗМОЖНОСТЕЙ!" color="#F8F6FF" fontSize={100} width={5.2} height={0.42} position={[0, -1.1, -15.4]} opacity={finale} />
    <TextPlane text="ТРИ MINI APPS В TELEGRAM" color="#C8BFFF" fontSize={82} width={4.9} height={0.36} position={[0, -1.65, -15.38]} opacity={finale} />
    <TextPlane text="ПОДПИСЫВАЙСЯ  •  @app_1m" color="#A9F4E6" fontSize={84} width={4.8} height={0.36} position={[0, -2.2, -15.35]} opacity={finale} />
  </>;
};

const PostProcessing: React.FC = () => {
  const { gl, scene, camera, size } = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.68, 0.48, 0.82));
    c.addPass(new OutputPass());
    return c;
  }, [gl, scene, camera]);
  useEffect(() => {
    composer.setSize(size.width, size.height);
    return () => composer.dispose();
  }, [composer, size.width, size.height]);
  useFrame(() => composer.render(), 1);
  return null;
};

const SUBTITLE_LINES = [
  { start: 0, end: 90, text: "Хватит просто читать про технологии." },
  { start: 90, end: 210, text: "NEURO DUO — общение и испытания с друзьями." },
  { start: 210, end: 330, text: "Влияние — проверь, как ты влияешь на других." },
  { start: 330, end: 450, text: "Who Knows Me — десять вопросов о себе." },
  { start: 450, end: 660, text: "APP M — ИИ, нейросети, приложения и эксперименты. Мы не просто рассказываем — мы создаём. Открой больше возможностей!" }
];

const WordCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const line = SUBTITLE_LINES.find((item) => frame >= item.start && frame < item.end) || SUBTITLE_LINES[4];
  const words = line.text.split(" ");
  const local = Math.max(0, frame - line.start);
  const current = Math.min(words.length - 1, Math.floor(local / ((line.end - line.start) / words.length)));
  const visible = words.slice(Math.max(0, current - 2), current + 1);
  const reveal = interpolate(local % Math.max(1, (line.end - line.start) / words.length), [0, 5, 10], [0, 1.04, 1], clamp);
  return <div style={{
    position: "absolute", left: 68, right: 68, top: 1375, minHeight: 104, padding: "18px 22px",
    display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: "8px 14px",
    borderRadius: 26, border: "1px solid rgba(226,220,255,.2)", background: "rgba(12,9,30,.28)",
    backdropFilter: "blur(18px)", boxShadow: "0 14px 44px rgba(4,2,18,.22)",
    fontFamily: "Montserrat, Arial, sans-serif", fontSize: 38, fontWeight: 850, letterSpacing: "-.035em",
    textAlign: "center", color: "#F8F6FF"
  }}>
    {visible.map((word, i) => <span key={current - visible.length + 1 + i} style={{
      display: "inline-block", color: i === visible.length - 1 ? "#A9F4E6" : "#F8F6FF",
      opacity: i === visible.length - 1 ? reveal : 0.64,
      filter: "blur(" + (i === visible.length - 1 ? (1 - reveal) * 8 : 0) + "px)",
      transform: "translateY(" + (i === visible.length - 1 ? (1 - reveal) * 13 - 2 : 0) + "px) scale(" + (i === visible.length - 1 ? 0.94 + reveal * 0.06 : 1) + ")",
      textShadow: i === visible.length - 1 ? "0 0 20px rgba(125,235,215,.42)" : "none"
    }}>{word}</span>)}
  </div>;
};

const AppMAudioCue: React.FC<{ from: number; duration: number; file: string; gain: number }> = ({ from, duration, file, gain }) => (
  <Sequence from={from} durationInFrames={duration}>
    <Audio src={staticFile("assets/appm/" + file)} volume={(f) => interpolate(f, [0, 3, duration - 8, duration], [0, gain, gain, 0], clamp)} />
  </Sequence>
);

export const AppMWorldPromo22: React.FC<{ cameraOffset?: number }> = ({ cameraOffset = 0 }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#0A0718", overflow: "hidden" }}>
    <Audio src={staticFile("assets/appm/appm-music.wav")} volume={(f) => interpolate(f, [0, 45, 620, 660], [0, 0.34, 0.34, 0], clamp)} />
    <AppMAudioCue from={0} duration={34} file="appm-hit.wav" gain={0.34} />
    <AppMAudioCue from={88} duration={36} file="appm-impact.wav" gain={0.28} />
    <AppMAudioCue from={204} duration={40} file="appm-portal.wav" gain={0.3} />
    <AppMAudioCue from={324} duration={28} file="appm-click.wav" gain={0.2} />
    <AppMAudioCue from={448} duration={44} file="appm-rise.wav" gain={0.28} />
    <AppMAudioCue from={588} duration={42} file="appm-hit.wav" gain={0.36} />
    <ThreeCanvas width={1080} height={1920} dpr={1} camera={{ position: [0, 0, 16], fov: 52, near: 0.1, far: 120 }} gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}>
      <WorldScene cameraOffset={cameraOffset} />
      <PostProcessing />
    </ThreeCanvas>
    <WordCaptions />
    <div style={{ position: "absolute", left: 72, top: 220, color: "#D9D2FF", fontFamily: "Montserrat, Arial, sans-serif", fontSize: 24, fontWeight: 800, letterSpacing: 5, opacity: interpolate(frame, [0, 24, 600, 659], [0.4, 0.82, 0.82, 1], clamp) }}>
      APP M  /  TELEGRAM
    </div>
  </AbsoluteFill>;
};
