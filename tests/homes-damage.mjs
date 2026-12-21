// Reproduce the user's first-person gun at Junping St, then exercise
// all hit paths against a streamed real estate parcel in the live scene.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function inspect(){
 const R=CDRoads,rn=RubbleNet,x=-1624.18,z=-12680.72;
 const key=b=>b?.key??(b?'l'+floor(b.x/32)+'.'+floor(b.z/32):null);
 let aim,b,first;
 function setup(){
   capturing=true;soundOn=false;
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);setHour(21.83,true);
   Object.assign(guard,{touring:true,learn:false,nextIn:null,safe:0,crit:0,rushMode:true,power:2,orbMode:false});
   Object.assign(player,{x,z,y:0,vx:0,vy:0,vz:0,fly:false,ground:true});
   mouseMode=false;modeCam=0;touchUI=false;mutedUI=false;aiming=false;aimBlend=0;
   paused=false;director=null;gate='';
   for(let j=0;j<32;j++)R.update(x,z,0);
   guard.unlocked.pulse=arsenal.pulse.hi;equip('pulse');syncUI();
   return view(129.5,.064)
 }
 function view(angle,p){
   player.a=angle*PI/180;player.p=p;
   viewCamera(.104);display(.017);display(.017);
   return {tag:'view',angle,p,ray:ray(),pos:camera.position.toArray(),path:guard.path}
 }
 function shot(){
   return gameCast(camera.position,camera.getWorldDirection(V()),220,2.55,0,true,false,false).wall
 }
 function ray(){
   const hit=shot(),o=hit.o,h=o?.parcel;
   return [o?.type,!!o?.landmark,key(h),round(hit.d*100)/100,round(hit.p.y*100)/100,!!o?.cityProp]
 }
 function locate(target='l-50.-396.44'){
   const spans=[];
   for(let i=96;i<=164;i+=.25){
     player.a=i*PI/180;player.p=.076;kick=0;
     viewCamera(.104);camera.updateMatrixWorld();
     const s=ray(),k=s[2]||s[0]||'sky';
     if(spans.at(-1)?.k===k)spans.at(-1).hi=i;
     else spans.push({k,lo:i,hi:i})
   }
   aim=spans.filter(q=>target===q.k).sort((a,b)=>b.hi-b.lo-(a.hi-a.lo))[0];
   if(!aim)throw Error('no open sightline '+target+' '+JSON.stringify(spans));
   view((aim.lo+aim.hi)/2,.076);
   b=shot().o?.parcel;
   first=key(b);
   if(first!==target)throw Error('target changed '+target+' '+JSON.stringify(ray()));
   return {tag:'locate',aim,first,center:[b.x,b.z],height:b.h,ray:ray(),angle:player.a*180/PI}
 }
 function store(){
   // The real open shop at l-50.-400.1a:2:1, 4.6 m outside the door.
   player.x=-1574.1770337-.48083933*4.6;player.z=-12781.9243282+.87680872*4.6;
   kick=0;aim={lo:28.74,hi:28.74,p:0};
   for(let i=0;i<8;i++)R.update(player.x,player.z,0);
   view(aim.lo,0);
   const h=shot();b=h.o?.parcel;first=key(b);
   if(first!=='l-50.-400.1a'||h.d<6)throw Error('door should lead to the shop '+JSON.stringify(ray()));
   return {tag:'shop',first,ray:ray()}
 }
 function cast(gun,n){
   if(!b)throw Error('find the parcel first');
   const g=guard;
   g.unlocked[gun]=arsenal[gun].hi;equip(gun);syncUI();
   const start=g.shots,hits=[],angle=(aim.hi+aim.lo)*PI/360,p=aim.p??.076,paths=[];
   // A trajectory through a real hole can leave the building altogether.
   // Reacquire an intact area from the same fixed camera for every shot.
   function acquire(){
     const width=(aim.hi-aim.lo)*PI/360;
     const yaw=width?[0,-.56,.56,-.84,.84,-.28,.28,-.7,.7]:[0,-.13,.13,-.27,.27,-.39,.39];
     for(const pitch of [p,p+.087,p+.15,p-.055,p+.212,p+.39,.72])for(const off of yaw){
       player.a=angle+off*(width||1);player.p=pitch;kick=0;
       viewCamera(.084);camera.updateMatrixWorld();
       const h=shot();
       if(h?.o?.parcel!==b)continue;
       if(b.ruptures?.some(c=>max(abs(c.x-h.p.x),abs(c.y-h.p.y),abs(c.z-h.p.z))<c.r+.083))continue;
       return h
     }
     throw Error('no intact line of sight '+first+' at '+rn.qa(first))
   }
   for(let j=0;j<n&&!b.down;j++){
     cool=0;g.reload=g.finish=0;g.clip=g.gear.mag||30;
     const before=acquire(),r=ray();
     fireGuard(W/2,H/2);
     const dt=1/40;
     for(let k=0;k<(gun==='shell'?48:10);k++){
       sim+=dt;now+=dt;flyEffects(dt);battleEffects(dt);updateVortex(dt);rn.tick(dt)
     }
     hits.push([r[0],r[2],rn.qa(first)]);
     const c=b.ruptures?.at(-1),path={before:before.d,cuts:b.ruptures?.length??0};
     if(c){
       const a=camera.position,v=V(c.x-a.x,c.y-a.y,c.z-a.z),dist=v.length();
       const q=R.ray(a,v.normalize(),220);
       path.after=q?.d??null;path.target=dist;
       path.cleared=!q||q.o?.parcel!==b||abs(dist-q.d)>c.r-.01
     }
     paths.push(path)
   }
   display(.017);
   return {tag:gun,first,shots:g.shots-start,hits,paths,down:!!b.down,gl:renderer.getContext().getError()}
 }
 function settle(){
   for(let i=0;i<130;i++){
     sim+=.04;now+=.04;battleEffects(.04);rn.tick(.04)
   }
   R.update(player.x,player.z,0);display(.017);
   return {tag:'settled',first,down:!!b.down,ray:ray(),score:rn.qa(first),
     oldRoof:R.lotFloor(b.x,b.h,b.z,.31),stats:rn.stats().lots,gl:renderer.getContext().getError()}
 }
 function reset(){
   rn.reset();display(.017);return {tag:'reset',ray:ray(),down:!!b.down,cuts:b.ruptures?.length??0,layers:rn.stats().lots.openSurfaces}
 }
 window.homesDamage={setup,view,locate,cast,settle,reset,store}
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'homes-damage-'));
const host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]).replace(/qaHost\.exe$/i,'previewHost.exe');
const body=unpack(build()).replace('return {init,join,tick,draw,receive,reset,stats,destroy,','return {qa:k=>jobs.get(k)?.lot?.score||0,init,join,tick,draw,receive,reset,stats,destroy,');
assert(body.includes('qa:k=>jobs.get(k)?.lot?.score'));
const i=body.lastIndexOf('})();</script>');assert(i>0);
writeFileSync(join(dir,'test.html'),pack(body.slice(0,i)+'('+inspect+')();\n'+body.slice(i)));
const calls=[],step=(s,name)=>{calls.push('homesDamage.'+s);if(name)calls.push(':grab '+name+'.png')};
step('setup()','source');step('locate()','target');step('cast("pulse",1)','pulse');step('cast("pulse",17)','impact');step('settle()','down');
step('reset()');step('cast("shell",3)','blast');step('settle()','blast-down');
step('reset()');step('locate("l-50.-395.02")','nearby');step('cast("shell",3)','nearby-blast');step('settle()','nearby-down');
step('reset()');step('store()','shop');step('cast("pulse",1)','shop-direct');step('cast("shell",3)','shop-blast');step('settle()','shop-down');
writeFileSync(join(dir,'steps.txt'),calls.join('\n'));
console.log(dir);
const r=spawnSync(host,['test.html','steps.txt','1581','1001','profile'],{windowsHide:true,cwd:dir,encoding:'utf8',timeout:104000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
const lines=r.stdout.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'result.json'),JSON.stringify(rows));
for(const a of lines.filter(s=>/ERROR/.test(s)))console.log(a.slice(0,220));
for(const a of rows)console.log(JSON.stringify(a).slice(0,191));
assert.equal(r.status,0);assert.equal(lines.at(-1),'Check [[],0]');assert.equal(rows.length,17);
assert(rows.every(v=>!v.gl));
assert.equal(rows[2].hits[0][2],1);
for(const v of rows.filter(q=>q.paths)){
 assert.equal(v.shots,v.hits.length);
 assert(v.hits.every(h=>h[1]===v.first));
 for(const h of v.paths.slice(0,v.down?-1:undefined))assert(h.cuts&&h.cleared,JSON.stringify(h))
}
for(const v of rows.filter(q=>q.tag==='reset'))assert(!v.down&&v.cuts===0&&v.layers===0);
for(const v of rows.filter(q=>q.tag==='settled'))assert(v.down&&v.ray[2]!==v.first&&v.score===18);
for(const v of rows.filter(q=>q.tag==='shell'))assert.deepEqual(v.hits.map(h=>h[2]),v.first==='l-50.-400.1a'?[9,17,18]:[8,16,18]);
assert.equal(rows[14].hits[0][2],1);
assert(!rows[5].down);
