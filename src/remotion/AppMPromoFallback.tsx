import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import HeroV2 from "../../components/appm/HeroV2";

const ease=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t)};
const copyStyle:React.CSSProperties={position:"absolute",left:42,right:42,top:130,color:"#1b2d40",fontFamily:"Inter,Arial,sans-serif",fontWeight:900,fontSize:48,lineHeight:1.04,textShadow:"0 3px 22px #fff8"};
const tile:React.CSSProperties={position:"absolute",padding:"18px 20px",borderRadius:24,background:"linear-gradient(140deg,#ffffffc9,#e7eef3b8 50%,#d6d9f2b8)",border:"1px solid #fff",boxShadow:"0 20px 60px #31465c36",backdropFilter:"blur(12px)",color:"#26374b",fontFamily:"Inter,Arial,sans-serif"};
/** CSS-3D fallback composition. Every transform is derived from the Remotion frame. */
export const AppMPromoFallback:React.FC=()=>{
 const frame=useCurrentFrame(), t=frame/30;
 const dive=ease((frame-20)/75), orbit=ease((frame-105)/165), fall=ease((frame-300)/170), pull=ease((frame-470)/180);
 const x=-28*Math.sin(dive*Math.PI*.72)+38*Math.sin(orbit*Math.PI)-12*fall+10*pull;
 const y=22*dive-16*Math.sin(orbit*Math.PI)+25*fall-18*pull;
 const z=-70*dive+40*orbit-35*fall+80*pull;
 const rot=-4*dive+8*Math.sin(orbit*Math.PI)-5*fall+2*pull;
 const section=(a:number,b:number)=>ease((frame-a)/(b-a));
 const show=(a:number,b:number)=>Math.min(section(a,a+18),1-section(b-18,b));
 const heroMood=frame<90?"look":frame<210?"hop":frame<330?"happy":frame<450?"surprised":frame<555?"wave":"happy";
 return <AbsoluteFill style={{overflow:"hidden",perspective:1100,background:"radial-gradient(ellipse at 48% 22%,#eff7f8,#cbd9df 40%,#9baeba 100%)"}}>
  <div style={{position:"absolute",inset:"-12%",background:"radial-gradient(ellipse at 18% 23%,#fff9,transparent 28%),radial-gradient(ellipse at 80% 39%,#b9a9f877,transparent 24%),radial-gradient(ellipse at 58% 78%,#88e6d355,transparent 25%)"}}/>
  <div style={{position:"absolute",inset:0,transformStyle:"preserve-3d",transform:`translate3d(${x}px,${y}px,${z}px) rotate(${rot}deg)`}}>
   <div style={{position:"absolute",inset:0,transform:"translateZ(-320px)",filter:"blur(5px)",opacity:.6}}><div style={{position:"absolute",left:-50,top:200,width:260,height:260,borderRadius:"50%",background:"#b9b0f4",filter:"blur(25px)"}}/></div>
   <div style={{position:"absolute",inset:0,transform:"translateZ(-180px)",filter:"blur(2px)",opacity:.8}}><div style={{position:"absolute",left:80,top:420,width:310,height:310,border:"1px solid #fff8",borderRadius:"50%"}}/></div>
   <div style={{position:"absolute",inset:0,transform:"translateZ(90px)",filter:"blur(.5px)"}}><div style={{position:"absolute",right:15,top:360,width:150,height:150,borderRadius:"50%",background:"#b3a4f1",filter:"blur(25px)"}}/></div>
   <div style={{position:"absolute",left:"-35%",top:"72%",width:"170%",height:"60%",transform:"rotateX(68deg)",background:"radial-gradient(ellipse at 50% 0%,#eef5f6,#b6c6ce 32%,#8896a5)"}}/>
   <div style={{position:"absolute",left:"50%",top:500,transform:"translateX(-50%)"}}><HeroV2 frame={frame} mood={heroMood as any} size={280}/></div>
   <div style={{...copyStyle,opacity:show(0,90),transform:`translateY(${(1-show(0,90))*22}px)`}}>Хватит просто<br/>читать про<br/>технологии.</div>
   <div style={{...copyStyle,top:180,opacity:show(90,210)}}>NEURO DUO<br/>Испытания с друзьями.</div>
   <div style={{...copyStyle,top:165,opacity:show(210,330)}}>Влияние<br/>Как сильно ты влияешь на других?</div>
   <div style={{...copyStyle,top:145,opacity:show(330,450)}}>10 вопросов.<br/>Кто знает тебя лучше всех?</div>
   <div style={{...copyStyle,top:150,textAlign:"center",opacity:show(450,660)}}>APP M.<br/>Открой больше возможностей!</div>
   <div style={{...tile,left:35,top:480,opacity:show(100,230),transform:"translateZ(140px)"}}><b>NEURO DUO</b><br/><small>Испытания с друзьями</small></div>
   <div style={{...tile,right:32,top:610,opacity:show(220,350),transform:"translateZ(80px)"}}><b>Влияние</b><br/><small>Проверь своё влияние</small></div>
   <div style={{...tile,left:50,top:730,opacity:show(340,470),transform:"translateZ(120px)"}}><b>Who Knows Me</b><br/><small>10 вопросов о тебе</small></div>
   <div style={{position:"absolute",left:0,right:0,bottom:44,textAlign:"center",fontSize:16,fontWeight:800,letterSpacing:2,color:"#34495f",opacity:section(520,550)}}>ПОДПИСЫВАЙСЯ НА КАНАЛ · @твой_канал</div>
  </div>
 </AbsoluteFill>;
};
