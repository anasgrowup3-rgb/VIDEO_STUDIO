import React from "react";
export type HeroV2Mood = "idle" | "look" | "hop" | "happy" | "surprised" | "wave";
export type HeroV2Props = { frame: number; mood?: HeroV2Mood; size?: number | string };
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)};
/** APP M robot: inline SVG geometry, no bitmap textures or sprites. Deterministic at 30fps. */
export const HeroV2:React.FC<HeroV2Props>=({frame,mood="idle",size=320})=>{
 const t=frame/30, hop=mood==="hop"?Math.sin(Math.PI*ease((frame%29)/29)):0;
 const look=mood==="look"?ease((frame%18)/18):0, happy=mood==="happy"?ease((frame%24)/24):0;
 const surprise=mood==="surprised"?ease((frame%12)/12):0, wave=mood==="wave"?Math.sin((frame%40)/40*Math.PI*6):0;
 const blink=[100,245,360].some(n=>frame>=n&&frame<n+8)?0.12:1;
 const headRotate=Math.sin(2*Math.PI*frame/150)*3+look*4-surprise*5+wave*5;
 const eyeY=mood==="happy"?1-.88*happy:mood==="surprised"?1+.25*surprise:blink;
 return <div style={{width:size,height:size,position:"relative",transformStyle:"preserve-3d"}}>
  <svg viewBox="0 0 260 330" width="100%" height="100%" style={{overflow:"visible"}}>
   <defs>
    <linearGradient id="v2-shell" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#89959b"/><stop offset=".38" stopColor="#56636b"/><stop offset=".72" stopColor="#3e4a52"/><stop offset="1" stopColor="#78868b"/></linearGradient>
    <linearGradient id="v2-screen" x1="0" y1="0" x2=".3" y2="1"><stop stopColor="#303a40"/><stop offset="1" stopColor="#111a20"/></linearGradient>
    <linearGradient id="v2-mint"><stop stopColor="#d9fff4"/><stop offset=".5" stopColor="#9be8d5"/><stop offset="1" stopColor="#54b9a7"/></linearGradient>
    <filter id="v2-blur"><feGaussianBlur stdDeviation="4"/></filter>
   </defs>
   <ellipse cx="130" cy="318" rx={60-hop*18} ry="9" fill="#1d2d3b" opacity=".24" filter="url(#v2-blur)"/>
   <g transform={`translate(0 ${-hop*54+Math.sin(2*Math.PI*frame/90)*2}) scale(1 ${1+.01*Math.sin(2*Math.PI*frame/90)-.12*hop})`}>
    <g transform={`translate(130 126) scale(1.25 1.08) rotate(${headRotate}) translate(-130 -126)`}>
     <rect x="26" y="24" width="208" height="192" rx="58" fill="url(#v2-shell)" stroke="#aebabb" strokeWidth="3"/>
     <path d="M54 49q42-28 113-14" fill="none" stroke="#e4edeb" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round"/>
     <rect x="42" y="40" width="178" height="160" rx="48" fill="#a9b5b4" opacity=".28"/>
     <rect x="52" y="62" width="164" height="122" rx="35" fill="#131d22" opacity=".6"/>
     <rect x="57" y="59" width="156" height="119" rx="33" fill="url(#v2-screen)" stroke="#a8b5b4" strokeOpacity=".38" strokeWidth="2"/>
     <g transform={`translate(${look*8} 0) scale(1 ${eyeY})`}><rect x="91" y="117" width="31" height="35" rx="8" fill="#f4fffc"/><rect x="137" y="117" width="31" height="35" rx="8" fill="#f4fffc"/></g>
     <g><rect x="7" y="100" width="39" height="54" rx="16" fill="#344249" stroke="#9aa8a7" strokeWidth="2"/><rect x="13" y="106" width="27" height="42" rx="11" fill="url(#v2-mint)"/><text x="26.5" y="134" textAnchor="middle" fontSize="18" fontWeight="900" fill="#3c5060">M</text></g>
     <circle cx="222" cy="122" r="9" fill="#8f7df1" stroke="#d6d1ff" strokeWidth="2"/><circle cx="222" cy="122" r="3" fill="#fff"/>
    </g>
    <rect x="91" y="225" width="78" height="76" rx="27" fill="url(#v2-shell)"/>
    <g transform={`rotate(${-10-hop*25} 67 199)`}><rect x="55" y="190" width="24" height="68" rx="12" fill="#56636a"/></g>
    <g transform={`rotate(${10+hop*25-wave*70} 193 199)`}><rect x="181" y="190" width="24" height="68" rx="12" fill="#56636a"/></g>
    <rect x="101" y="286" width="28" height="35" rx="13" fill="#46545b"/><rect x="132" y="286" width="28" height="35" rx="13" fill="#46545b"/>
   </g>
  </svg>
 </div>;
};
export default HeroV2;
