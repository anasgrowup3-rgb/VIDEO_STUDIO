import React from "react";
import {Audio,Sequence,staticFile,useCurrentFrame} from "remotion";
import {volumeEnvelope} from "./cinematic-motion";
export type AudioCue={frame:number;file:string;gain:number;duration:number;kind:"impact"|"whoosh"|"ui"|"hero"|"riser"};
export const APPM_AUDIO_CUES:AudioCue[]=[
 {frame:0,file:"appm-hit.wav",gain:.38,duration:18,kind:"impact"},
 {frame:72,file:"appm-portal.wav",gain:.25,duration:26,kind:"whoosh"},
 {frame:92,file:"appm-impact.wav",gain:.38,duration:16,kind:"impact"},
 {frame:180,file:"appm-portal.wav",gain:.27,duration:26,kind:"whoosh"},
 {frame:190,file:"appm-click.wav",gain:.18,duration:8,kind:"ui"},
 {frame:270,file:"appm-impact.wav",gain:.32,duration:16,kind:"hero"},
 {frame:330,file:"appm-portal.wav",gain:.25,duration:26,kind:"whoosh"},
 {frame:390,file:"appm-click.wav",gain:.18,duration:8,kind:"ui"},
 {frame:480,file:"appm-rise.wav",gain:.2,duration:33,kind:"riser"},
 {frame:525,file:"appm-hit.wav",gain:.42,duration:18,kind:"impact"},
 {frame:630,file:"appm-click.wav",gain:.2,duration:8,kind:"ui"}
];
const Cue:React.FC<{cue:AudioCue}> = ({cue})=>{const f=useCurrentFrame();const local=f-cue.frame;const gain=volumeEnvelope(local,0,cue.duration,2,Math.min(12,cue.duration*.55))*cue.gain;return <Audio src={staticFile("assets/appm/"+cue.file)} volume={gain}/>;};
export const AudioCueTrack:React.FC=()=> <>{APPM_AUDIO_CUES.map((cue,i)=><Sequence key={i} from={cue.frame} durationInFrames={cue.duration}><Cue cue={cue}/></Sequence>)}</>;
