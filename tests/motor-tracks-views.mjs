// Solo. Use the shipped delivery, input events, physics, ground, animation
// and rendering paths on a temporary WebView2 build. No production hooks.
import {build,unpack,pack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'motor-tracks-'));
const file=join(dir,'game.html'),steps=join(dir,'commands.txt');
function study(){
 capturing=true;soundOn=false;
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const dt=1/60;
 let c,home;
 const frame=()=>{sim+=dt;now+=dt;stepRoadCar(c,dt,true,0);Object.assign(player,{x:c.x,y:c.y,z:c.z})};
 const read=(tag,prev=c.a)=>{
   syncUI();display(dt);display(dt);
   return {tag,style:c.style,id:c.ticket,boarded:vehicle===c,x:c.x,y:c.y,z:c.z,a:c.a,angle:(c.a-prev)*180/PI,
    dist:hypot(c.x-home.x,c.z-home.z),speed:c.sp,tracks:c.trackTravel,material:c.wheels?.map(w=>w.material),
    spin:c.dynamics?.yaw,phase:c.wheels?.map(w=>w.phase),rpm:c.dynamics?.rpm,weather:rainPower(),hp:c.hull,maxHp:c.hullMax,
    gl:renderer.getContext().getError(),faults:window.faults}
 };
 window.testCarrier={
   start(){
     beginGame(false,0,true);closeSheet(false);leaveLook(false);
     if(!guard.rushMode)toggleRampage(true);
     mutedUI=false;setHour(14,true);BasinRain.choose(1);
     c=deliveries.find(o=>o.v.ticket===11)?.v;if(!c)throw Error('carrier missing');
     home={x:c.x,z:c.z};
     return {...read('apron'),p:[player.x,player.z],stock:guard.stock[11],jet:guard.stock[17],drops:deliveries.map(b=>[b.v.ticket,b.v.x,b.v.z])}
   },
   seat(){
     Object.assign(player,{x:c.x,y:c.y,z:c.z+3.1,a:HPI,p:-.14,ground:true,fly:false});
     followBack=true;board(c);if(c!==vehicle)throw Error('not aboard');
     window.treadLens=c;
     for(let i=0;i<12;i++)frame();
     return read('seat')
   },
   drive(tag,button,n,wet=0){
     BasinRain.choose(wet?2:1);BasinRain.update();
     if(abs(rainPower()-wet)>.01)throw Error('rain did not settle');
     const prev=c.a;
     for(const k of button){key(k,true);if(!pressed.has(k))throw Error('ignored '+k)}
     for(let i=0;i<n;i++)frame();
     for(const k of button)key(k,false);
     return read(tag,prev)
   },
   finish(){
     board();toggleRampage(false);
     return {tag:'done',left:[...cars,...parkedRigs].filter(v=>v.invOrigin==='cheat').length,
       restored:hypot(player.x+165.18,player.z-191.83),gl:renderer.getContext().getError()}
   }
 }
}
const html=unpack(build()).replaceAll('\r','').replace('viewCamera(t);if(Online.arena)',()=>`viewCamera(t);if(window.treadLens){
 const c=window.treadLens;
 camera.position.set(c.x-4.2*cos(c.a)+6*sin(c.a),c.y+2.27,c.z-4.2*sin(c.a)-6*cos(c.a));
 camera.lookAt(c.x,c.y+1,c.z);camera.fov=48;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}if(Online.arena)`).replace('\n})();</script>',()=> '\n('+study+')();\n})();</script>');
assert(html.includes('camera.position.set(c.x-4.2'));
assert(html.includes('window.testCarrier='));
writeFileSync(file,pack(html));
const lines=[],snap=id=>lines.push(':wait 143',':grab '+join(dir,id+'.png'));
for(const [id,k,n,wet] of [['apron'],['seat'],['pivot',['KeyD'],240],['hold',[],90],['reverse-pivot',['KeyA'],240,1],['stop',[],90],['forward',['KeyW'],120],['done']]){
  lines.push('testCarrier.'+(!k?({apron:'start',seat:'seat',done:'finish'})[id]+'()':'drive('+JSON.stringify(id)+','+JSON.stringify(k)+','+n+','+(wet||0)+')'));
  if(!['stop','done'].includes(id))snap(id)
}
writeFileSync(steps,lines.join('\n'));
console.log(dir);
const p=spawnSync(process.argv[2],[file,steps,'1460','830',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:85000});
writeFileSync(join(dir,'raw.log'),p.stdout+'\n'+p.stderr);
if(p.error)throw p.error;
const linesOut=p.stdout.trim().split(/\r?\n/);
const rows=linesOut.filter(s=>s.startsWith('{')).map(JSON.parse),at=tag=>rows.find(r=>r.tag===tag);
console.log(rows.map(o=>[o.tag,o.angle,o.dist,o.speed,o.tracks].flat().map(n=>typeof n==='number'?Math.round(n*1000)/1000:n).join(' ')).join('\n'));
assert.equal(p.status,0,p.stderr.slice(-420));
assert.equal(linesOut.at(-1),'Check [[],0]');
assert.equal(rows.length,8);
for(const r of rows)assert(!r.gl&&!r.faults?.length);
const initial=at('apron'),home=at('seat');
assert.deepEqual(initial.drops.map(x=>x[0]),[16,11]);assert(initial.stock&&initial.jet&&home.boarded);
assert(initial.drops.filter(([,x,z])=>Math.hypot(x-initial.p[0],z-initial.p[1])<70).length===1);
for(const [x,z] of [[-165,191],[-61,-73],[-74,99],[-410,-172],[-249.6,271.24]])
 assert(Math.hypot(x-home.x,z-home.z)>70);
for(const [name,prev,sign] of [['pivot','seat',1],['reverse-pivot','hold',-1]]){
 const r=at(name);
 const reference=sign>0?177.05:134.27;
 assert.equal(r.weather,Number(sign<0));
 assert(Math.abs(sign*r.angle-reference)<2&&r.dist<.08&&r.hp===r.maxHp);
 assert(sign*(r.tracks[0]-at(prev).tracks[0])>2&&sign*(r.tracks[1]-at(prev).tracks[1])< -2);
 assert.equal(r.phase[0],r.phase[2]);assert.equal(r.phase[1],r.phase[3])
}
assert(Math.abs(at('hold').spin)<.04&&Math.abs(at('stop').spin)<.04);
assert(at('forward').dist>2&&at('forward').speed>1);
assert(at('done').left===0&&at('done').restored<.5);
console.log('PASS solo apron, controls, belts, clearance, cleanup');
