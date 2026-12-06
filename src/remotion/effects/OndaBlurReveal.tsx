/** Adapted from Onda BlurReveal under MIT. Upstream commit 3c814051269597b31fee1603bef7ccfb93d091b6. */
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
export const OndaBlurReveal:React.FC<{text:string;color?:string;fontFamily?:string;fontSize?:number;delay?:number;duration?:number}> = ({text,color="#fff",fontFamily="Inter",fontSize=88,delay=0,duration=18}) => {
 const frame=useCurrentFrame(); const {fps}=useVideoConfig();
 const p=spring({frame:Math.max(0,frame-delay),fps,config:{damping:200,stiffness:100,mass:1},durationInFrames:duration});
 const opacity=interpolate(p,[0,1],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const blur=interpolate(p,[0,1],[10,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 const y=interpolate(p,[0,1],[16,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
 return <AbsoluteFill style={{justifyContent:"center",alignItems:"center",padding:100,pointerEvents:"none"}}><div style={{opacity,filter:`blur(${blur}px)`,transform:`translateY(${y}px)`,color,fontFamily,fontSize,fontWeight:600,lineHeight:1.1,textAlign:"center",maxWidth:"90%"}}>{text}</div></AbsoluteFill>;
};
