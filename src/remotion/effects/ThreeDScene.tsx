import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const rotation = frame * 0.018;
  const scale = interpolate(entrance, [0, 1], [0.35, 1]);
  return <>
    <ambientLight intensity={0.65} />
    <directionalLight position={[4, 5, 6]} intensity={2.1} />
    <pointLight position={[-4, -2, 3]} intensity={1.2} color="#6aa8ff" />
    <group scale={scale} rotation={[rotation * 0.35, rotation, rotation * 0.18]}>
      <mesh>
        <icosahedronGeometry args={[1.35, 2]} />
        <meshStandardMaterial color="#8bb8ff" metalness={0.72} roughness={0.22} />
      </mesh>
      <mesh position={[2.05, 0.15, 0.15]} rotation={[rotation * 1.4, rotation * 0.8, 0]}>
        <torusKnotGeometry args={[0.62, 0.17, 128, 18]} />
        <meshStandardMaterial color="#ffb86b" metalness={0.58} roughness={0.25} />
      </mesh>
      <mesh position={[-2.05, -0.1, 0]}>
        <sphereGeometry args={[0.52, 48, 48]} />
        <meshStandardMaterial color="#7de2c5" metalness={0.4} roughness={0.32} wireframe />
      </mesh>
    </group>
  </>;
};

export const ThreeDScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #263d61, #080c14 72%)" }}>
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 7.5], fov: 42 }}>
      <Scene />
    </ThreeCanvas>
  </AbsoluteFill>;
};
