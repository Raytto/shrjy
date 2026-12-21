// Offline, CPU-only road measurements. The decoder, tile index, geometry
// and contact code come from the game. No renderer, lots or legacy park:
// those are covered separately by the full game tests in chengdu-drive.mjs.
import {sourceReader} from '../tools/sources.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

export function report(name,result){
 const dir=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'roads');
 mkdirSync(dir,{recursive:true});
 const file=join(mkdtempSync(join(dir,name+'-')),'report.json');
 writeFileSync(file,JSON.stringify(result));
 console.log(file);
 return file
}
export async function onlineRoads(instrument=x=>x){
 const {read}=sourceReader(new URL('../src/',import.meta.url));
 const map=Function(read('cddata.js')+'\nreturn CDData')();
 await map.load();
 const constants=read('metric.js').split('\n').filter(s=>/^const (west|shoreShift)=/.test(s)).join('\n');
 if(!constants)throw Error('Missing city coordinate frame');
 const code=instrument(read('cdroads.js')
  .replace('return {init,nearLots,segments,surveyed,','return {qa:{fine,cell,strip,road,Batch,plates,edgeSpans,merge,height,nearCurve,across,along,dist,widthAt,signals,signalStreet,signalSpeed,facePoint,clearSign,connectAt,driverRoad,bearing,axialStops,bar,overpass,underpass},init,nearLots,segments,surveyed,'));
 const init=Function('CDData',String.raw`
 const {min,max,abs,round,floor,ceil,atan2,sqrt,sin,cos,hypot,pow,PI,exp,acos,asin,tan}=Math;
 const HPI=PI*.5,TAU=2*PI,clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,f)=>a+(b-a)*f;
 const noOp=()=>{},blank=class{},canvas=new Proxy({},{get:(t,k)=>t[k]??noOp});
 const T={CanvasTexture:blank,Vector3:blank,ShaderMaterial:blank},document={createElement:()=>({getContext:()=>canvas})};
 const uniforms={},sampleShadow='',glnoise='',cdRiverTint='',windowClock='',RoadReal={bridges:[]};
 const CDPlaces={reserve:()=>true,marks:[]},RubbleNet={stream:noOp,unstream:noOp};
 ${constants}
 ${read('cdterrain.js')}
 ${code}
 CDRoads.init();
 return CDRoads;
 `);
 return init(map)
}
