/** Deterministic frame-space motion primitives shared by premium ad compositions. */
export const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export const smoothstep=(a:number,b:number,v:number)=>{const t=clamp01((v-a)/(b-a));return t*t*(3-2*t);};
export const smootherstep=(a:number,b:number,v:number)=>{const t=clamp01((v-a)/(b-a));return t*t*t*(t*(t*6-15)+10);};
export const easeOutCubic=(t:number)=>1-Math.pow(1-clamp01(t),3);
export const easeInOutCubic=(t:number)=>{const x=clamp01(t);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;};
export const easeOutBack=(t:number,overshoot=1.12)=>{const x=clamp01(t)-1,c1=overshoot,c3=c1+1;return 1+c3*x*x*x+c1*x*x;};
/** Closed-form underdamped oscillator. No accumulated state, so any frame is reproducible. */
export const dampedSpring=(t:number,frequency=7.5,damping=.62)=>{const x=Math.max(0,t),wd=frequency*Math.sqrt(Math.max(.0001,1-damping*damping));return 1-Math.exp(-damping*frequency*x)*(Math.cos(wd*x)+(damping*frequency/wd)*Math.sin(wd*x));};
/** Cubic Hermite interpolation for camera rails with smooth velocity at every key. */
export type MotionKey={frame:number;value:number;inTangent?:number;outTangent?:number};
export const hermite=(keys:MotionKey[],frame:number)=>{if(!keys.length)return 0;if(frame<=keys[0].frame)return keys[0].value;if(frame>=keys[keys.length-1].frame)return keys[keys.length-1].value;let i=0;while(i<keys.length-1&&frame>keys[i+1].frame)i++;const a=keys[i],b=keys[i+1],dt=b.frame-a.frame,t=(frame-a.frame)/dt,t2=t*t,t3=t2*t,m0=(a.outTangent??0)*dt,m1=(b.inTangent??0)*dt;return(2*t3-3*t2+1)*a.value+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b.value+(t3-t2)*m1;};
/** Stable pseudo-random value for a particle index; independent of frame/render order. */
export const seeded=(seed:number)=>{let x=seed|0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);x^=x>>>15;return(x>>>0)/4294967296;};
export const springEnvelope=(frame:number,start:number,duration:number,frequency=7.5,damping=.62)=>dampedSpring((frame-start)/Math.max(1,duration),frequency,damping);
export const cameraRail=(frame:number)=>({
 x:hermite([{frame:0,value:0,outTangent:-.002},{frame:90,value:-.2,inTangent:0,outTangent:0},{frame:210,value:.18,inTangent:0,outTangent:0},{frame:360,value:-.16,inTangent:0,outTangent:0},{frame:510,value:.13,inTangent:0,outTangent:0},{frame:660,value:0,inTangent:0}],frame),
 y:hermite([{frame:0,value:.04,outTangent:-.001},{frame:90,value:-.1,inTangent:0,outTangent:0},{frame:210,value:.07,inTangent:0,outTangent:0},{frame:360,value:-.09,inTangent:0,outTangent:0},{frame:510,value:.06,inTangent:0,outTangent:0},{frame:660,value:0,inTangent:0}],frame),
 zoom:hermite([{frame:0,value:1.02,outTangent:.002},{frame:90,value:1.2,inTangent:0,outTangent:0},{frame:210,value:.88,inTangent:0,outTangent:0},{frame:360,value:1.18,inTangent:0,outTangent:0},{frame:510,value:.9,inTangent:0,outTangent:0},{frame:660,value:1.04,inTangent:0}],frame),
 rotate:hermite([{frame:0,value:0,outTangent:-.025},{frame:90,value:-3,inTangent:0,outTangent:0},{frame:210,value:2.4,inTangent:0,outTangent:0},{frame:360,value:-2.2,inTangent:0,outTangent:0},{frame:510,value:1.8,inTangent:0,outTangent:0},{frame:660,value:0,inTangent:0}],frame)
});
export const volumeEnvelope=(frame:number,start:number,end:number,fadeIn=5,fadeOut=12)=>Math.min(clamp01((frame-start)/Math.max(1,fadeIn)),clamp01((end-frame)/Math.max(1,fadeOut)));
