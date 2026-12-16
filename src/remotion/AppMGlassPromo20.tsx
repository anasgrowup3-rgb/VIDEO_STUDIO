import React,{Suspense,useMemo} from "react";
import {useLoader} from "@react-three/fiber";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {Box3,Vector3} from "three";
import {ThreeCanvas} from "@remotion/three";
import {AbsoluteFill,interpolate,spring,staticFile,useCurrentFrame} from "remotion";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

const SCENES=[
  {start:0,end:60,bg:"#07131b",accent:"#78e6ce",title:"Каждый день выходят сотни приложений.",key:"приложений",kind:"apps"},
  {start:60,end:120,bg:"#11101d",accent:"#ff86bd",title:"Какие из них реально нужны?",key:"нужны",kind:"search"},
  {start:120,end:210,bg:"#17130e",accent:"#ffd078",title:"Я тестирую их за тебя.",key:"тестирую",kind:"toggle"},
  {start:210,end:300,bg:"#071b1c",accent:"#72e5d7",title:"ИИ. Нейросети. Новые инструменты.",key:"Нейросети",kind:"chat"},
  {start:300,end:390,bg:"#151020",accent:"#c8a8ff",title:"Обзоры и эксперименты.",key:"эксперименты",kind:"gauge"},
  {start:390,end:480,bg:"#0d1915",accent:"#b9ed80",title:"И собственные проекты.",key:"проекты",kind:"progress"},
  {start:480,end:600,bg:"#081522",accent:"#83d5ff",title:"Подписывайся.",key:"Подписывайся",kind:"cta"}
] as const;
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};

const MODEL_IDS:Record<string,string>={
  apps:"classic_laptop",
  search:"Camera_01",
  toggle:"vintage_video_camera",
  chat:"television_02",
  gauge:"vintage_spacecraft_instrument",
  progress:"portable_cassette_player",
  cta:"classic_laptop"
};

const PolyHavenHero:React.FC<{kind:string;frame:number}>=({kind,frame})=>{
  const id=MODEL_IDS[kind]||"Classic_Laptop";
  const gltf=useLoader(GLTFLoader,staticFile(`assets/models/polyhaven/${id}/scene.gltf`));
  const prepared=useMemo(()=>{
    const object=gltf.scene.clone(true);
    const bounds=new Box3().setFromObject(object);
    const size=bounds.getSize(new Vector3());
    const center=bounds.getCenter(new Vector3());
    const scale=2.75/Math.max(size.x,size.y,size.z,0.001);
    object.traverse((node:any)=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
    return {object,scale,position:[-center.x*scale,-center.y*scale,-center.z*scale] as [number,number,number]};
  },[gltf]);
  const turn=Math.sin(frame/38)*.13;
  const float=Math.sin(frame/19)*.055;
  return <group position={[0,-.48+float,0]} rotation={[.08,turn,0]} scale={prepared.scale}>
    <primitive object={prepared.object} position={prepared.position}/>
  </group>;
};

const Material:React.FC<{color:string;metalness?:number;roughness?:number}>=({color,metalness=.28,roughness=.24})=>
  <meshPhysicalMaterial color={color} metalness={metalness} roughness={roughness} clearcoat={.85} clearcoatRoughness={.18}/>;

const Hero:React.FC<{kind:string;accent:string;frame:number;duration:number}>=({kind,accent,frame,duration})=>{
  const modelId=MODEL_IDS[kind];
  if(modelId) return <>
    <ambientLight intensity={.7}/>
    <directionalLight position={[4,6,7]} intensity={2.2}/>
    <pointLight position={[-4,1,4]} intensity={1.6} color="#b9dfff"/>
    <pointLight position={[3,4,-3]} intensity={2.3} color={accent}/>
    <group dispose={null} position={[0,0,0]} rotation={[0,interpolate(frame,[0,duration],[ -.22,.22],clamp),0]} scale={spring({frame:Math.max(0,frame-3),fps:30,config:{damping:16,stiffness:95}})}>
      <Suspense fallback={null}><PolyHavenHero kind={kind} frame={frame}/></Suspense>
    </group>
  </>;

  const rounded=useMemo(()=>new RoundedBoxGeometry(1,1,.24,5,.12),[]);
  const enter=spring({frame:Math.max(0,frame-3),fps:30,config:{damping:16,stiffness:95}});
  const drift=interpolate(frame,[0,duration],[ -.24,.24],clamp);
  const travel=interpolate(frame,[0,12,duration-12,duration],[-.62,0,0,.62],clamp);
  const pop=(at:number)=>spring({frame:Math.max(0,frame-at),fps:30,config:{damping:13,stiffness:150}});
  return <>
    <ambientLight intensity={.72}/>
    <directionalLight position={[4,6,7]} intensity={2.1}/>
    <pointLight position={[-4,1,4]} intensity={1.8} color="#b9dfff"/>
    <pointLight position={[3,4,-3]} intensity={2.4} color={accent}/>
    <group dispose={null} position={[travel,-1.12,0]} rotation={[.08,drift,0]} scale={.78*enter}>
      {kind==="apps"&&[-2,-1,0,1,2].map((n)=><group key={n} position={[n*.78,Math.abs(n)*-.1,Math.abs(n)*-.18]} rotation={[.08,n*.12,(n-2)*-.07]} scale={.62+(.12*(2-Math.abs(n)))}><mesh geometry={rounded} castShadow><Material color={n%2?"#c9e4f4":"#e1fff5"}/></mesh>{n===0&&<mesh position={[0,0,.18]}><sphereGeometry args={[.22,24,24]}/><meshPhysicalMaterial color={accent} emissive={accent} emissiveIntensity={.22}/></mesh>}
      {n===1&&<mesh position={[0,0,.18]}><torusGeometry args={[.19,.055,12,32]}/><meshPhysicalMaterial color={accent} clearcoat={.9}/></mesh>}
      {n===2&&<mesh position={[0,0,.18]}><cylinderGeometry args={[.16,.16,.24,24]}/><meshPhysicalMaterial color={accent} clearcoat={.9}/></mesh>}
      {n===3&&<mesh position={[0,0,.18]}><coneGeometry args={[.2,.34,5]}/><meshPhysicalMaterial color={accent} clearcoat={.9}/></mesh>}
      {n===4&&<mesh position={[0,0,.18]} rotation={[0,0,-.55]}><boxGeometry args={[.14,.4,.12]}/><meshPhysicalMaterial color={accent} emissive={accent} emissiveIntensity={.25}/></mesh>}</group>)}
      {kind==="search"&&<group rotation={[.12,0,-.22]}><mesh rotation={[0,0,0]}><torusGeometry args={[1.05,.15,24,80]}/><Material color={accent}/></mesh><mesh position={[.82,-.82,0]} rotation={[0,0,-.65]}><cylinderGeometry args={[.12,.16,.95,32]}/><Material color="#e9f5ff"/></mesh><mesh position={[0,0,-.08]}><circleGeometry args={[.82,64]}/><meshPhysicalMaterial color="#d8f8ff" transparent opacity={.12} roughness={.08} metalness={.2}/></mesh></group>}
      {kind==="toggle"&&<group><mesh geometry={rounded} scale={[2.6,.94,.62]} castShadow><Material color={accent}/></mesh><mesh position={[interpolate(frame,[0,duration*.58],[ -.7,.7],clamp),0,.48]} scale={.43}><sphereGeometry args={[1,48,48]}/><Material color="#ffffff" metalness={.12} roughness={.16}/></mesh><mesh position={[0,0,.36]} scale={[2.4,.05,.04]}><boxGeometry args={[1,1,1]}/><meshBasicMaterial color="#ffffff" transparent opacity={.3}/></mesh></group>}
      {kind==="chat"&&<group><group position={[-.7,.25,0]} rotation={[0,0,-.12]} scale={pop(4)}><mesh geometry={rounded} scale={[1.45,.9,.42]} castShadow><Material color="#c8fff3"/></mesh><mesh position={[-.42,-.5,.12]} rotation={[0,0,-.55]}><coneGeometry args={[.2,.42,3]}/><meshStandardMaterial color="#c8fff3"/></mesh><mesh position={[-.2,.08,.25]}><sphereGeometry args={[.07,20,20]}/><meshBasicMaterial color={accent}/></mesh><mesh position={[0,.08,.25]}><sphereGeometry args={[.07,20,20]}/><meshBasicMaterial color={accent}/></mesh><mesh position={[.2,.08,.25]}><sphereGeometry args={[.07,20,20]}/><meshBasicMaterial color={accent}/></mesh></group><group position={[.75,-.35,-.2]} rotation={[0,0,.12]} scale={pop(16)}><mesh geometry={rounded} scale={[1.4,.82,.4]} castShadow><Material color="#d8e8ff"/></mesh><mesh position={[.4,-.46,.1]} rotation={[0,0,.55]}><coneGeometry args={[.18,.38,3]}/><meshStandardMaterial color="#d8e8ff"/></mesh></group></group>}
      {kind==="gauge"&&<group rotation={[0,0,0]}><mesh><torusGeometry args={[1.12,.13,24,96]}/><Material color={accent}/></mesh><mesh rotation={[0,0,-.7]} position={[0,0,.12]}><boxGeometry args={[.1,1.05,.12]}/><Material color="#f4eaff"/></mesh><mesh position={[0,0,.2]}><sphereGeometry args={[.2,32,32]}/><Material color="#ffffff"/></mesh></group>}
      {kind==="progress"&&<group><mesh geometry={rounded} scale={[3.1,.55,.48]} castShadow><Material color="#d9f3ce"/></mesh><mesh position={[-1.42,0,.29]} scale={[interpolate(frame,[0,duration*.72],[.02,2.82],clamp),.2,.12]}><boxGeometry args={[1,1,1]}/><meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={.5}/></mesh><group position={[1.8,.06,.35]} scale={pop(duration*.65)}><mesh rotation={[0,0,-.7]} position={[-.12,-.02,0]}><boxGeometry args={[.15,.52,.16]}/><Material color="#ffffff"/></mesh><mesh rotation={[0,0,.65]} position={[.15,.12,0]}><boxGeometry args={[.15,.82,.16]}/><Material color="#ffffff"/></mesh></group></group>}
      {kind==="cta"&&<group><mesh><cylinderGeometry args={[1.12,1.12,.32,80]}/><Material color={accent} metalness={.38}/></mesh><mesh position={[0,0,.2]}><cylinderGeometry args={[.94,.94,.08,80]}/><meshStandardMaterial color="#f5fdff" metalness={.12} roughness={.25}/></mesh>{[0,1].map(i=><mesh key={i} rotation={[Math.PI/2,0,0]} scale={1+i*.22+Math.sin(frame/9-i)*.025}><torusGeometry args={[1.35,.025,10,80]}/><meshBasicMaterial color={accent} transparent opacity={.48-i*.14}/></mesh>)}</group>}
    </group>
  </>;
};

const Title:React.FC<{scene:typeof SCENES[number];frame:number;index:number;opacity:number}>=({scene,frame,index,opacity})=>{
  const words=scene.title.split(" ");
  const size=index===3?76:index===0?82:88;
  const duration=scene.end-scene.start;
  const slideY=frame<0?interpolate(frame,[-6,0],[150,0],clamp):frame>duration-6?interpolate(frame,[duration-6,duration],[0,-150],clamp):0;
  return <div style={{position:"absolute",left:82,right:82,top:index===5?340:330,minHeight:300,display:"flex",alignContent:"center",alignItems:"center",justifyContent:"center",flexWrap:"wrap",columnGap:18,rowGap:4,textAlign:"center",fontFamily:"Montserrat Variable,Montserrat,sans-serif",fontSize:size,fontWeight:900,lineHeight:1.04,letterSpacing:"-.045em",color:"#f8fbff",textShadow:"0 5px 28px #000b",opacity,transform:"translateY("+slideY+"px)"}}>
    {words.map((word,i)=>{const v=spring({frame:Math.max(0,frame-i*3),fps:30,config:{damping:18,stiffness:125}});const key=word.replace(/[.,?!]/g,"").toLowerCase()===scene.key.toLowerCase();return <span key={i} style={{display:"inline-block",color:key?scene.accent:"#f8fbff",opacity:interpolate(v,[0,1],[.12,1]),filter:"blur("+interpolate(v,[0,1],[14,0])+"px)",transform:"translate3d("+interpolate(v,[0,1],[i%2===0?-34:34,Math.sin((frame+i*5)/28)*5])+"px,"+interpolate(v,[0,1],[24,0])+"px,0)"}}>{word}</span>})}
  </div>;
};

const SceneCaption:React.FC<{scene:typeof SCENES[number];frame:number;index:number;opacity:number}>=({scene,frame,index,opacity})=>
  <Title scene={scene} frame={frame} index={index} opacity={opacity}/>;

export const AppMGlassPromo20:React.FC=()=>{
  const frame=useCurrentFrame();
  const index=Math.max(0,SCENES.findIndex(s=>frame>=s.start&&frame<s.end));
  const scene=SCENES[index]||SCENES[6];
  const local=frame-scene.start;
  const duration=scene.end-scene.start;
  const beat=interpolate(local,[0,duration],[0,1],clamp);
  const glow=interpolate(Math.sin(frame/72),[-1,1],[.2,.48]);
  const transitionOpacity=(s:typeof SCENES[number])=>interpolate(frame,[s.start-6,s.start+6,s.end-6,s.end+6],[0,1,1,0],clamp);
  const visible=SCENES.map((s,i)=>({s,i,opacity:transitionOpacity(s)})).filter(x=>x.opacity>.001);
  const particles=Array.from({length:34},(_,i)=>({x:(i*73+13)%100,y:(i*47+19)%100,size:i%5===0?4:2,delay:i%9}));
  return <AbsoluteFill style={{overflow:"hidden",background:"#071018",fontFamily:"Montserrat Variable,Montserrat,sans-serif"}}>
    <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 70%, "+scene.accent+"35 0%, transparent 48%), radial-gradient(ellipse at 16% 28%, #314d67 0%, transparent 42%), radial-gradient(ellipse at 88% 18%, #263447 0%, transparent 38%), linear-gradient(145deg,#050b13 0%,#111a27 48%,#050b13 100%)"}}/>
    <div style={{position:"absolute",inset:-160,opacity:.2,transform:"translate3d("+Math.sin(frame/90)*36+"px,"+Math.cos(frame/110)*24+"px,0) rotate(-18deg)",background:"repeating-linear-gradient(112deg,transparent 0 140px,#b7d9f018 142px,transparent 145px)"}}/>
    <div style={{position:"absolute",left:"50%",top:"55%",width:1040,height:1040,marginLeft:-520,marginTop:-520,borderRadius:"50%",border:"1px solid "+scene.accent+"30",boxShadow:"0 0 120px "+scene.accent+"12",transform:"rotate("+frame*.08+"deg) scale("+(1+glow*.05)+")"}}/>
    {particles.map((p,i)=><i key={i} style={{position:"absolute",left:p.x+"%",top:p.y+"%",width:p.size,height:p.size,borderRadius:"50%",background:"#dcecff",opacity:.12+Math.abs(Math.sin((frame+p.delay*11)/38))*.22,transform:"translateY("+Math.sin((frame+p.delay*17)/36)*22+"px)"}}/>)}
    <div style={{position:"absolute",inset:0,pointerEvents:"none",opacity:.98}}>
      <ThreeCanvas width={1080} height={1920} camera={{position:[0,0,9],fov:36}}>
        <Hero kind={scene.kind} accent={scene.accent} frame={local} duration={duration}/>
      </ThreeCanvas>
    </div>
    {visible.map(({s,i,opacity})=><SceneCaption key={i} scene={s} frame={frame-s.start} index={i} opacity={opacity}/>)}
    {scene.kind==="cta"&&<div style={{position:"absolute",left:80,right:80,top:980,height:160,display:"grid",placeItems:"center",opacity:interpolate(local,[8,22],[0,1],clamp),transform:"translateY("+interpolate(local,[8,22],[30,0],clamp)+"px)"}}>
      <div style={{padding:"34px 48px",borderRadius:32,border:"1px solid #e8f8ffbb",background:"linear-gradient(145deg,#eafaff,#8bcbe8 58%,#4d91b9)",color:"#071725",fontSize:48,fontWeight:950,letterSpacing:"-.025em",boxShadow:"0 18px 70px #4aa7d866,inset 0 2px 4px #fff"}}>Подписаться на @app_1m</div>
    </div>}
    <div style={{position:"absolute",left:92,right:92,top:1510,display:"flex",alignItems:"center",gap:16,opacity:.88}}>
      <div style={{width:52,height:52,borderRadius:17,background:"linear-gradient(145deg,"+scene.accent+",#ffffff88)",boxShadow:"0 8px 24px "+scene.accent+"55"}}/>
      <span style={{fontSize:34,fontWeight:850,color:"#f4f8ff",letterSpacing:"-.02em"}}>@app_1m</span>
      <span style={{position:"absolute",right:0,top:52,fontSize:14,fontWeight:600,letterSpacing:".08em",color:"#d8e6f3aa"}}>3D ASSETS · POLY HAVEN</span>
      <div style={{marginLeft:"auto",width:160,height:4,borderRadius:8,background:"#ffffff30",overflow:"hidden"}}><div style={{height:"100%",width:frame/599*100+"%",background:scene.accent}}/></div>
    </div>
  </AbsoluteFill>;
};

/** Four deterministic camera angles per hero. The subject stays inside a conservative frame-safe volume. */
export const AppMHeroTurntable:React.FC=()=>{
  const frame=useCurrentFrame();
  const index=Math.min(6,Math.floor(frame/4));
  const scene=SCENES[index];
  const angle=(frame%4)*Math.PI/180*20;
  return <AbsoluteFill style={{background:"radial-gradient(ellipse at 50% 52%,"+scene.accent+"32,#08111b 70%)"}}>
    <ThreeCanvas width={1080} height={1920} camera={{position:[Math.sin(angle)*9,0,Math.cos(angle)*9],fov:36}}>
      <Hero kind={scene.kind} accent={scene.accent} frame={20} duration={60}/>
    </ThreeCanvas>
  </AbsoluteFill>;
};
