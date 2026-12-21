import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME,'parkboats-'));
const file=join(dir,'game.html'),steps=join(dir,'commands.txt');
function study(){
 capturing=true;soundOn=false;
 const key=(down,letter)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'Key'+letter,key:letter.toLowerCase(),bubbles:true}));
 function run(frames){
   for(let k=0;k<frames;k++){
     sim+=1/60;fleetTick(1/60);
     const c=vehicle;
     if(!c||!JinjiangBoats.clear(c.x,c.z,c.a,c))throw Error('Hull outside water '+k)
   }
 }
 let fleet;
 window.pier=function(){
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   Object.assign(player,{x:-1660,y:.17,z:-12765,a:HPI,ground:true,fly:false});
   for(let k=0;k<77;k++)CDRoads.update(-1628,-12738,3);
   for(let k=0;k<3;k++)JinjiangBoats.tick(.047);
   fleet=parkedRigs.filter(c=>c.parkId);
   setHour(14,true);BasinRain.choose(1);
   modeCam=0;window.shot=[-1647.15,6.44,-12763,-1659.9,-.21,-12770];
   if(W<910){touchPinned=touchUI=true;mouseMode=false;syncUI();budget.tier=1}
   closestActors();display(.016);display(.016);
   return fleet.map(c=>{
     const {x,z}=c.shore,y=RigRide.surfaceAt(x,z,.62);
     return [c.parkId,c.x,c.z,c.y,JinjiangBoats.clear(c.x,c.z,c.a,c),x,y,z,overWater(x,z),!!obAt(x,y+.028,z,.46,1.78)]
   })
 };
 window.tapBoat=function(){
   const el=document.querySelector('#shoreBoat'),box=el?.getBoundingClientRect();
   if(!box)return ['missing',nearCar?.parkId,nearestStop()?.kind,document.querySelector('#shoreChoices')?.innerText];
   const target=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
   target.click();
   const c=vehicle;
   if(!c)return ['blocked',target.id];
   window.shot=[c.x+3.39,2.32,c.z+4.56,c.x,-.31,c.z];
   modeCam=0;display(.016);
   return ['touch',c.parkId,el.textContent,box.left,box.right,innerWidth,box.height]
 };
 // Render-only full occupancy fixture. Real seat ownership is covered by
 // the four-account room test and the two-client WebView2 crossing.
 window.fullBoat=function(){
   const c=vehicle;c.crew=[0,1,2,3];c.motorPeople=[null,player,player,player];
   c.arms=c.crew.map(i=>({phase:1.353+i*.082,power:1}));
   display(.016);return [c.crew.length]
 };
 window.enter=function(i){
   const c=fleet[i-1];Object.assign(player,{x:c.shore.x,y:c.shore.y+.04,z:c.shore.z,a:c.a});
   const b=JinjiangBoats.board(c);modeCam=0;
   window.shot=[c.x+2.9,1.98,c.z+4.24,c.x,-.36,c.z];
   if(b){key(true,'W');run(23)}
   display(.016);return [i,b,c.x,c.z,c.sp,c.stroke,c.arms.length]
 };
 window.out=function(){
   const c=vehicle;key(false,'W');returnRig();return [c.parkId,player.x,player.y,player.z,player.swim]
 };
 window.row=function(){
   const c=vehicle,start=c.x;run(340);const x=c.x,sp=c.sp;
   key(true,'D');run(81);key(false,'D');run(700);
   key(false,'W');key(true,'S');run(136);key(false,'S');
   return [c.parkId,start,x,sp,c.x,c.z,c.a,c.sp,c.hull]
 }
}
const body=unpack(build()).replaceAll('\r','').replace('viewCamera(t);if(Online.arena)',()=>`viewCamera(t);if(window.shot){
 const [x,y,z,p,q,r]=window.shot;camera.position.set(x,y,z);camera.lookAt(p,q,r);camera.fov=57;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}if(Online.arena)`).replace('\n})();</script>',()=> '\n('+study+')();\n})();</script>');
writeFileSync(file,pack(body));
const touch=process.argv.includes('--touch');
const cmds=touch?['pier()',':wait 61',':grab '+join(dir,'pier.png'),'tapBoat()','fullBoat()',':grab '+join(dir,'full.png'),'out()']:
 ['pier()',':wait 61',':grab '+join(dir,'all.png'),'enter(1)',':grab '+join(dir,'boat.png'),'out()',
 'enter(3)',':grab '+join(dir,'raft.png'),'out()',
 ...[4,5,6,7,8,9].flatMap(i=>['enter('+i+')','out()']),'enter(2)','row()','out()'];
writeFileSync(steps,cmds.join('\n'));console.log(dir);
const p=spawnSync(process.argv[2],[file,steps,touch?'852':'1280',touch?'393':'732',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:90000});
writeFileSync(join(dir,'raw.log'),p.stdout+'\n'+p.stderr);console.log(p.status,p.stdout.slice(0,1250),p.stdout.slice(-160),p.stderr.slice(-220));
assert.equal(p.status,0);
const data=p.stdout.split(/\r?\n/).filter(line=>line.startsWith('[')).map(JSON.parse);
assert.equal(data[1].length,9);assert(data[1].every(row=>row[4]&&row[6]>=0&&!row[9]));
if(touch){
 const v=data[2];assert.deepEqual(v.slice(0,3),['touch',1,'上船']);
 assert(v[3]>0&&v[4]<=v[5]&&v[6]>=34);assert.equal(data[3][0],4);
 assert.equal(data[4][4],false);assert(p.stdout.includes('Check [[],0]'));
 console.log('PASS 852x393 touch layout hit test and full-crew visual fixture')
}else{
for(let i=2;i<=18;i+=2){
 const b=data[i];assert.equal(b[1],true);assert.ok(b[4]>.5&&b[5]>1&&b[6]===1);
 if(i!==18)assert.equal(data[i+1][4],false,'bank '+b[0])
}
const trip=data[19];assert(trip[2]-trip[1]>14&&trip[3]>3.4&&trip[6]>2.5&&trip[7]<0&&trip[8]===127);
assert(data[20][4]);assert(p.stdout.includes('Check [[],0]'));
console.log('PASS nine berths, dock exits, sustained pull, steering and swimming');
}
