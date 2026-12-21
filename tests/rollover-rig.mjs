// Isolated level, high grip test pad. Use the game fleet, key paths,
// powertrain, wheel solver, sound mix and simulated pad without a renderer.
import {readFileSync} from 'node:fs';
export const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
export function rig({read=source,treads=false}={}){
 const kit=read('roadkit');
 const boot=[
   'const {abs,sin,cos,exp,sqrt,hypot,min,max,round,ceil,floor,atan2,PI}=Math;',
   'const west=-100,east=100,modeCam=0,stats={meters:0,maxSpeed:0,drift:0},player={};',
   'const Controller={drive:{x:0,y:0}},touchUI=false;',
   'let padActive=false,vehicle,dirt=false,wetness=0,rush=0,sim=0;',
   'let padSurface="asphalt";const rainPower=()=>wetness,Kerbs={wheel:(c,x,z,y)=>y},RoadReal={clearLane:()=>true},ranStep=()=>0,CDRoads={onRoad:x=>x>=west&&!dirt,wheelSurface:x=>x<west||dirt?null:padSurface,inTube:()=>false};',
   'const Peak={roadAt:()=>padSurface==="snowRoad"};',
   'const Circuits={surface:()=>["track","gravel","kerb"].includes(padSurface)?padSurface:null};',
   'const carWater=()=>false,rnd=()=>1,roadSmoke=()=>{},sfx=()=>{},award=()=>{},roadTreads=[];',
   treads?kit.slice(kit.indexOf('const treadColors'),kit.indexOf('function drawTreads')):'const tyreTrack=()=>{};',
   'const contactY=x=>x<west?80:0,bridgeTop=()=>0,overWater=()=>false;',
   source('core').split(/\r?\n/).find(x=>x.startsWith('const clamp=')),
   source('motion').split('let jumps=')[0],
   source('garage').split(' const P=-1,')[0]+'return {spec}})()',
   source('cycleworks').split('const CycleWorks=')[0],
   source('motorbikes').split(' function park()')[0]+'return {register}})()',
   kit.split('const roadTreads')[0],
   read('vehicles/dynamics'),source('drivefx'),
   'return {roadTreads,car(id,speed=0,wet=0,pro=0,grass=false){padSurface=typeof grass==="string"?grass:grass?"grass":"asphalt";dirt=padSurface==="grass";roadTreads.length=0;pressed.clear();wetness=wet;sim=0;padActive=false;while(Tyres.mode!==pro)Tyres.cycle();',
   'const c=vehicle={style:id,def:drivingProfiles[id],sp:speed/3.6,slip:0,grounded:true,x:0,y:0,z:0,roadAngle:0,a:0,brakePitch:0,steer:0,hull:100,hullMax:100,brake:0};Tyres.reset(c);return c},',
   'pressed,pad,profile:drivingProfiles,Tyres,stats,park:Tyres.park,bodyY:Tyres.bodyY,reset:Tyres.reset,mount:Tyres.mount,trip:Tyres.trip,drive(c,dt=1/60){drivePhysics(c,dt,0);sim+=dt;return hypot(c.sp,c.slip)},',
   'audio(c){return DriveTone.characterize(c,sim,false,wetness)},padMode(on,throttle,brake,x=0){padActive=on;Object.assign(Controller.drive,{throttle,brake,y:throttle-brake,x})}}'
 ].join('\n');
 return Function(boot)()
}
