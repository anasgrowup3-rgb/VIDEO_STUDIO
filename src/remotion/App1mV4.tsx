import React, {useEffect} from "react";
import {AbsoluteFill, Audio, Sequence, delayRender, continueRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import "@fontsource-variable/manrope";
import {Sparkle,MusicNotes,FilmSlate,AppWindow,Flask,CheckCircle,ArrowUpRight} from "@phosphor-icons/react";

const FONT_FAMILY='"Manrope Variable", Manrope, sans-serif';
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const cuts=[0,72,150,228,306,384,462], ends=[72,150,228,306,384,462,600];
const titles=["ПОТОК НОВЫХ ПРИЛОЖЕНИЙ","ПРОВЕРЯЙ КАЖДОЕ ПРИЛОЖЕНИЕ","ИИ И НЕЙРОСЕТИ","ОБЗОРЫ И ЭКСПЕРИМЕНТЫ","СОБСТВЕННЫЕ ПРОЕКТЫ","ТЕХНОЛОГИИ МЕНЯЮТ ВОЗМОЖНОСТИ","ПОДПИСАТЬСЯ · @app_1m"];
const palettes=[["#EAF9FF","#A7E5FF"],["#F4FAFF","#B6DDF7"],["#EAF6FF","#B9D6FF"],["#F0F8FF","#B8E9E8"],["#F3F7FF","#C8D7FF"],["#EAF8FF","#A8E4EF"],["#071321","#152D48"]];
const Word:React.FC<{text:string;at:number;size?:number;color?:string}> = ({text,at,size=84,color="#102B45"})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:Math.max(0,f-at),fps,config:{damping:14,stiffness:190,mass:.55}});
 const o=interpolate(f,[at-2,at+5],[0,1],clamp),blur=interpolate(f,[at,at+9],[12,0],clamp);
 return <div style={{opacity:o,filter:"blur("+blur+"px)",transform:"translateY("+((1-p)*42)+"px) scale("+(0.94+p*.06)+")",fontFamily:FONT_FAMILY,fontWeight:800,fontSize:size,letterSpacing:"-.055em",lineHeight:1.02,color,textAlign:"center",textShadow:"0 5px 22px #164c7117"}}>{text}</div>;
};
const Backdrop:React.FC<{index:number}> = ({index})=>{
 const f=useCurrentFrame(),p=palettes[index],drift=Math.sin(f/37)*35;
 return <AbsoluteFill style={{overflow:"hidden",background:index===6?"radial-gradient(ellipse at 50% 10%,#254766,#071321 65%)":"linear-gradient(145deg,"+p[0]+","+p[1]+")"}}>
 <div style={{position:"absolute",width:1100,height:1100,left:-430+drift,top:-480,borderRadius:"50%",background:"radial-gradient(circle,#FFFFFFD9,transparent 68%)",filter:"blur(25px)"}}/>
 <div style={{position:"absolute",width:900,height:900,right:-460-drift,bottom:-420,borderRadius:"50%",background:index===6?"radial-gradient(circle,#2A8DAD55,transparent 68%)":"radial-gradient(circle,#FFFFFF99,transparent 68%)",filter:"blur(34px)"}}/>
 <div style={{position:"absolute",inset:0,opacity:index===6?.12:.22,backgroundImage:"radial-gradient(#FFFFFF 1px,transparent 1px)",backgroundSize:"28px 28px"}}/>
 <div style={{position:"absolute",left:-180,right:-180,top:"48%",height:3,opacity:.45,background:"linear-gradient(90deg,transparent,#FFFFFF,transparent)",transform:"rotate(-12deg) translateX("+drift+"px)"}}/>
 </AbsoluteFill>;
};
const GlassCard:React.FC<{children:React.ReactNode;index:number}> = ({children,index})=>{
 const f=useCurrentFrame(),{fps}=useVideoConfig(),p=spring({frame:f,fps,config:{damping:17,stiffness:115,mass:.8}});
 return <div style={{position:"absolute",left:90,top:560,width:900,height:700,boxSizing:"border-box",padding:"48px 54px",borderRadius:58,background:index===6?"linear-gradient(145deg,#FFFFFF18,#FFFFFF08)":"linear-gradient(145deg,#FFFFFFD9,#FFFFFF9C)",border:index===6?"1px solid #BCEBFF66":"2px solid #FFFFFFE8",boxShadow:index===6?"0 42px 110px #0008,inset 0 2px 0 #FFFFFF55":"0 36px 100px #357CA333,inset 0 2px 0 #FFFFFF",backdropFilter:"blur(26px)",transform:"perspective(1400px) translateY("+(1-p)*90+"px) rotateX("+(1-p)*8+"deg) scale("+(0.94+p*.06)+")"}}>
 {children}
 </div>;
};
const Helper:React.FC<{f:number;show:boolean;corner?:"left"|"right"}> = ({f,show,corner="right"})=>{
 const bob=Math.sin(f/8)*9,blink=f%101>96,hit=f%72<5;
 if(!show)return null;
 return <div style={{position:"absolute",zIndex:20,left:corner==="left"?52:"auto",right:corner==="right"?46:"auto",top:1170+bob,width:245,height:245,transform:"scale("+(hit ? 0.88 : 1+Math.sin(f/24)*.025)+")",filter:"drop-shadow(0 24px 28px #147c9b44)"}}>
 <svg viewBox="0 0 260 260" width="100%" height="100%" style={{overflow:"visible"}}>
 <defs><radialGradient id="helperOrb" cx="32%" cy="22%"><stop stopColor="#FFFFFF"/><stop offset=".2" stopColor="#CFFFFB"/><stop offset=".56" stopColor="#4CE4D6"/><stop offset="1" stopColor="#087F9B"/></radialGradient></defs>
 <ellipse cx="130" cy="136" rx="111" ry="108" fill="url(#helperOrb)" stroke="#E8FFFC" strokeWidth="5"/>
 <ellipse cx="86" cy="69" rx="42" ry="18" fill="#FFFFFF" opacity=".42" transform="rotate(-25 86 69)"/>
 <ellipse cx="96" cy="127" rx="10" ry={blink?2:16} fill="#073D54"/><ellipse cx="164" cy="127" rx="10" ry={blink?2:16} fill="#073D54"/>
 <circle cx="92" cy="121" r="4" fill="white"/><circle cx="160" cy="121" r="4" fill="white"/>
 <path d="M108 168Q130 184 152 168" fill="none" stroke="#07536A" strokeWidth="7" strokeLinecap="round"/>
 </svg></div>;
};
const Toggle:React.FC<{on:boolean;delay:number;label:string}> = ({on,delay,label})=>{
 const f=useCurrentFrame(),p=spring({frame:Math.max(0,f-delay),fps:30,config:{damping:13,stiffness:190}});
 return <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",height:112,padding:"0 26px",marginBottom:18,borderRadius:28,background:"#FFFFFFB8",boxShadow:"0 12px 26px #2e78a01c",border:"1px solid #FFFFFF"}}>
 <span style={{fontFamily:FONT_FAMILY,fontSize:44,fontWeight:700,color:"#17344C"}}>{label}</span>
 <div style={{width:132,height:68,borderRadius:50,background:on?"#28C8B9":"#C5D4DF",padding:7,boxSizing:"border-box",boxShadow:"inset 0 3px 8px #1234"}}>
 <div style={{width:54,height:54,borderRadius:"50%",background:"#FFFFFF",boxShadow:"0 4px 12px #0C456044",transform:"translateX("+(p*(on?64:0))+"px)"}}/>
 </div></div>;
};
const MiniApp:React.FC<{Icon:React.ComponentType<{size?:number;weight?:"duotone";color?:string}>;color:string;angle:number}> = ({Icon,color,angle})=><div style={{width:154,height:154,borderRadius:42,display:"grid",placeItems:"center",background:"linear-gradient(145deg,#FFFFFF88,"+color+")",border:"2px solid #FFFFFF",boxShadow:"0 24px 40px #21678a44,inset 0 3px 4px #FFFFFF99",transform:"perspective(600px) rotateY("+angle+"deg) rotateX(8deg)"}}><Icon size={96} weight="duotone" color="#FFFFFF"/></div>;
const Scene:React.FC<{index:number;start:number}> = ({index,start})=>{
 const f=useCurrentFrame(),local=f, dark=index===6, helper=[0,1,3,5].includes(index);
 const headerColor=dark?"#F6FBFF":"#14334C";
 return <AbsoluteFill><Backdrop index={index}/>
 <div style={{position:"absolute",top:220,left:60,right:60,display:"flex",justifyContent:"center"}}><Word text={titles[index]} at={0} size={index===6?76:82} color={headerColor}/></div>
 <GlassCard index={index}>
 {index===0&&<><div style={{fontFamily:FONT_FAMILY,fontSize:44,fontWeight:700,color:"#183C57",marginBottom:34}}>Найди полезное</div><div style={{display:"flex",justifyContent:"space-around",alignItems:"center",marginTop:52}}><MiniApp Icon={Sparkle} color="#4CBDEB" angle={-12}/><MiniApp Icon={MusicNotes} color="#5CCFC0" angle={8}/><MiniApp Icon={FilmSlate} color="#8C9DF2" angle={-5}/><MiniApp Icon={AppWindow} color="#F0B96B" angle={11}/></div><div style={{fontFamily:FONT_FAMILY,fontSize:42,fontWeight:700,color:"#31546B",textAlign:"center",marginTop:56}}>Приложения для твоих задач</div></>}
 {index===1&&<><div style={{fontFamily:FONT_FAMILY,fontSize:48,fontWeight:800,color:"#163A54",marginBottom:24}}>Управляй подписками</div><Toggle on delay={5} label="Музыка"/><Toggle on delay={16} label="Кино и сериалы"/><Toggle on={false} delay={27} label="Лишние сервисы"/></>}
 {index===2&&<><div style={{fontFamily:FONT_FAMILY,fontSize:46,fontWeight:800,color:"#163A54",marginBottom:28}}>Спроси нейросеть</div><div style={{height:150,padding:28,boxSizing:"border-box",borderRadius:32,background:"#E9F5FF",fontFamily:FONT_FAMILY,fontSize:40,fontWeight:600,color:"#284E68",boxShadow:"inset 0 2px 8px #5B9BC522"}}>Как упростить мою работу?</div><div style={{marginTop:28,marginLeft:80,padding:28,borderRadius:"32px 32px 10px 32px",background:"linear-gradient(135deg,#B9F4EA,#D5F8F1)",fontFamily:FONT_FAMILY,fontSize:40,fontWeight:700,color:"#155A59",boxShadow:"0 18px 34px #249c8a22"}}>Вот 3 идеи. Начнём?</div></>}
 {index===3&&<><div style={{fontFamily:FONT_FAMILY,fontSize:48,fontWeight:800,color:"#163A54",marginBottom:30}}>Проверка результата</div><div style={{display:"flex",alignItems:"center",gap:40}}><div style={{width:300,height:300,borderRadius:"50%",background:"conic-gradient(#23C8B7 0 76%,#D9E8EF 76% 100%)",display:"grid",placeItems:"center",boxShadow:"0 24px 45px #368c9c33",transform:"perspective(700px) rotateX(13deg)"}}><div style={{width:220,height:220,borderRadius:"50%",background:"linear-gradient(145deg,#FFFFFF,#EAF7FC)",display:"grid",placeItems:"center",fontFamily:FONT_FAMILY,fontSize:76,fontWeight:800,color:"#168F89",boxShadow:"inset 0 5px 20px #448c9b22"}}>76%</div></div><div style={{fontFamily:FONT_FAMILY,fontSize:44,fontWeight:800,color:"#21465E",lineHeight:1.2}}>ВЕРДИКТ<br/><span style={{color:"#1AAE9D"}}>ПОДХОДИТ</span></div></div><div style={{fontFamily:FONT_FAMILY,fontSize:40,fontWeight:600,color:"#42647A",marginTop:32}}>Проверяй до установки</div></>}
 {index===4&&<><div style={{fontFamily:FONT_FAMILY,fontSize:48,fontWeight:800,color:"#163A54",marginBottom:30}}>Экспериментируй</div><div style={{display:"flex",alignItems:"center",gap:24}}><div style={{width:230,height:240,borderRadius:36,background:"linear-gradient(145deg,#E7F7FF,#A6D7F0)",display:"grid",placeItems:"center",boxShadow:"0 24px 38px #2677a333",transform:"perspective(600px) rotateY(-12deg)"}}><Flask size={140} weight="duotone" color="#FFFFFF"/></div><div style={{flex:1,fontFamily:FONT_FAMILY,fontSize:42,fontWeight:700,color:"#294B64"}}>Тестируй. Сравнивай. Делай выводы.</div></div></>}
 {index===5&&<><div style={{fontFamily:FONT_FAMILY,fontSize:48,fontWeight:800,color:"#163A54",marginBottom:28}}>Собираем свой проект</div><div style={{height:44,borderRadius:30,background:"#D6E8EF",overflow:"hidden",boxShadow:"inset 0 3px 7px #1a597022"}}><div style={{height:"100%",width:Math.min(100,Math.max(0,(f/90)*100))+"%",borderRadius:30,background:"linear-gradient(90deg,#1CBFAF,#7DE8D5)",boxShadow:"0 0 24px #31D6C5"}}/></div><div style={{fontFamily:FONT_FAMILY,fontSize:54,fontWeight:800,color:"#188F86",textAlign:"center",marginTop:44}}>{Math.min(100,Math.round(f/90*100))}% ГОТОВО</div><div style={{display:"flex",justifyContent:"center",gap:28,marginTop:30}}><MiniApp Icon={CheckCircle} color="#2FC9B8" angle={-8}/><MiniApp Icon={ArrowUpRight} color="#5EA9E8" angle={8}/></div></>}
 {index===6&&<><div style={{fontFamily:FONT_FAMILY,fontSize:56,fontWeight:800,color:"#FFFFFF",textAlign:"center",marginTop:30}}>Открой больше возможностей</div><div style={{margin:"70px auto 0",width:730,height:150,borderRadius:42,display:"grid",placeItems:"center",fontFamily:FONT_FAMILY,fontSize:48,fontWeight:800,color:"#073044",background:"linear-gradient(100deg,#A9FFF2,#D6F7FF,#B8DFFF)",border:"2px solid #FFFFFF",boxShadow:"0 24px 65px #0008,inset 0 3px 0 #FFFFFF",opacity:interpolate(f,[74,78],[0,1],clamp),transform:"perspective(900px) rotateX(8deg) scale("+spring({frame:Math.max(0,f-78),fps:30,config:{damping:12,stiffness:190}})+")"}}>ПОДПИСАТЬСЯ НА @app_1m</div></>}
 </GlassCard>
 <Helper f={f} show={helper} corner={index%2?"left":"right"}/>
 <div style={{position:"absolute",bottom:115,left:70,right:70,textAlign:"center",fontFamily:FONT_FAMILY,fontSize:32,fontWeight:700,letterSpacing:2,color:dark?"#B5D7E8":"#2A617B"}}>{index===6?"@app_1m  ·  APP M":"APP M  ·  ОТКРОЙ БОЛЬШЕ ВОЗМОЖНОСТЕЙ"}</div>
 </AbsoluteFill>;
};
const Transition:React.FC<{kind:number;at:number}> = ({kind,at})=>{
 const f=useCurrentFrame(),p=interpolate(f,[at-9,at,at+9],[0,1,0],clamp),q=interpolate(f,[at-9,at+9],[.4,1.8],clamp);
 const common:React.CSSProperties={position:"absolute",inset:0,pointerEvents:"none",opacity:p};
 if(kind===0)return <div style={{...common,background:"linear-gradient(90deg,transparent,#FFFFFFCC,transparent)",transform:"perspective(900px) rotateY(18deg) scaleX("+q+")",filter:"blur(10px)"}}/>;
 if(kind===1)return <div style={{...common,background:"radial-gradient(circle at 50% 50%,#FFFFFF,#7DDCFB88 20%,transparent 65%)",transform:"scale("+q+")",filter:"blur(12px)"}}/>;
 if(kind===2)return <div style={{...common,background:"linear-gradient(105deg,transparent 30%,#FFFFFF 47%,#8CEBFF 50%,#FFFFFF 53%,transparent 70%)",transform:"translateX("+(f-at)*95+"px) skewX(-18deg)",filter:"blur(5px)"}}/>;
 if(kind===3)return <div style={{...common,background:"radial-gradient(circle,#FFFFFF 0 12%,#A5E9FF66 13% 28%,transparent 60%)",transform:"scale("+q+")",filter:"blur(8px)"}}/>;
 if(kind===4)return <div style={{...common,background:"linear-gradient(120deg,#FFFFFFEE,#7ED8FF99,#FFFFFFEE)",transform:"scale("+q+") rotate(8deg)",filter:"blur(18px)"}}/>;
 return <div style={{...common,background:"radial-gradient(circle at 50% 50%,#B9FFF5 0 18%,#66D7E8 19% 24%,transparent 25%)",transform:"scale("+q+")",filter:"blur(8px)"}}/>;
};
const Sound:React.FC<{at:number;file:string;volume:number}> = ({at,file,volume})=><Sequence from={at} durationInFrames={Math.max(1,file==="appm-click.wav"?10:24)}><Audio src={staticFile("assets/appm/"+file)} volume={volume}/></Sequence>;
export const App1mV4:React.FC=()=>{
 const [handle]=React.useState(()=>delayRender("Loading Manrope Cyrillic font"));
 useEffect(()=>{Promise.all([document.fonts.load('800 82px "Manrope Variable"'),document.fonts.ready]).then(()=>continueRender(handle)).catch(()=>continueRender(handle));},[handle]);
 const f=useCurrentFrame();
 const sfx:{at:number;file:string;v:number}[]=[];
 // Word ticks, UI clicks, object pops, and six unique transition swishes/impacts.
 [10,20,31,45,58,82,94,106,119,132,160,172,184,197,210,238,251,264,277,290,318,331,344,357,370,396,410,424,438,452,475,490,505,520].forEach((at,i)=>sfx.push({at,file:i%3===0?"appm-click.wav":"appm-hit.wav",v:.22}));
 [74,152,230,308,386,464].forEach((at,i)=>{sfx.push({at,file:"appm-portal.wav",v:.32});sfx.push({at:at+9,file:"appm-impact.wav",v:.42});});
 [82,90,98,106,114,122,130,138].forEach(at=>sfx.push({at,file:"appm-click.wav",v:.28}));
 const silenceStart=532;
 return <AbsoluteFill style={{background:"#EAF8FF",fontFamily:FONT_FAMILY}}>
 <Audio src={staticFile("assets/appm/appm-music.wav")} volume={fr=>fr>=silenceStart&&fr<540?0:fr>=540?.5:.42}/>
 {cuts.map((at,i)=><Sequence key={i} from={at} durationInFrames={ends[i]-at}><Scene index={i} start={at}/></Sequence>)}
 {[72,150,228,306,384,462].map((at,i)=><Sequence key={"tr"+i} from={at-9} durationInFrames={18}><Transition kind={i} at={9}/></Sequence>)}
 {sfx.map((s,i)=><Sound key={i} at={s.at} file={s.file} volume={s.v}/>)}
 </AbsoluteFill>;
};
