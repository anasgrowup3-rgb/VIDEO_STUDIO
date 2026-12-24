import {describe,expect,it} from "vitest";
import {cameraRail,dampedSpring,easeInOutCubic,easeOutBack,easeOutCubic,hermite,seeded,smootherstep,smoothstep,volumeEnvelope} from "../src/remotion/production/cinematic-motion";
describe("cinematic motion primitives",()=>{
 it("keeps easing endpoints stable",()=>{expect(easeOutCubic(0)).toBe(0);expect(easeOutCubic(1)).toBe(1);expect(easeInOutCubic(0)).toBe(0);expect(easeInOutCubic(1)).toBe(1);expect(smoothstep(0,1,0)).toBe(0);expect(smoothstep(0,1,1)).toBe(1);expect(smootherstep(0,1,.5)).toBeCloseTo(.5);});
 it("produces deterministic seeded values",()=>{expect(seeded(42)).toBe(seeded(42));expect(seeded(42)).not.toBe(seeded(43));});
 it("has bounded spring response and overshoot easing",()=>{expect(dampedSpring(0)).toBe(0);expect(dampedSpring(3)).toBeGreaterThan(.98);expect(easeOutBack(.8)).toBeGreaterThan(1);});
 it("interpolates Hermite endpoints and finite camera rail",()=>{const k=[{frame:0,value:0,outTangent:1},{frame:30,value:1,inTangent:0}];expect(hermite(k,0)).toBe(0);expect(hermite(k,30)).toBe(1);for(let f=0;f<=660;f++){const c=cameraRail(f);expect(Object.values(c).every(Number.isFinite)).toBe(true);}});
 it("fades audio cues at edges",()=>{expect(volumeEnvelope(0,0,20)).toBe(0);expect(volumeEnvelope(10,0,20)).toBe(1);expect(volumeEnvelope(20,0,20)).toBe(0);});
});
