/** Adapted from Onda CameraShake under MIT. Upstream commit 3c814051269597b31fee1603bef7ccfb93d091b6. */
import React from "react";
import { random, useCurrentFrame } from "remotion";
export const OndaCameraShake:React.FC<React.PropsWithChildren<{active:boolean;duration?:number;intensity?:number;seed?:number}>> = ({active,children,duration=24,intensity=4,seed=0}) => {
 const frame=useCurrentFrame(); const progress=active&&frame>=0&&frame<=duration?frame/Math.max(1,duration):1;
 const amount=active&&frame>=0&&frame<=duration?intensity*(1-progress):0;
 const x=(random(seed+frame*2)-0.5)*2*amount; const y=(random(seed+frame*2+1)-0.5)*2*amount;
 return <div style={{position:"absolute",inset:0,width:"100%",height:"100%",transform:`translate(${x}px,${y}px)`}}>{children}</div>;
};
