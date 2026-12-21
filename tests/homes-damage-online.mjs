// Gun and delayed shell at a warehouse wall 26 m away, whose registered
// centre is over 309 m away. No synthetic rubble command or damage credit.
import {inspectedRoom} from './homes-hosted.mjs';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function inspect(){
 const k='l-42.-549.4y',R=CDRoads,rn=RubbleNet;
 let aim,animated=false;
 function block(){
   const a=R.footprintCenter(k);
   const t=a&&R.tiles.get(R.id(floor(a[0]/448),floor(a[1]/448)));
   return t?.lots?.find(q=>q.key===k)
 }
 function look(a,p){
   kick=0;modeCam=0;player.a=a;player.p=p;viewCamera(.067);camera.updateMatrixWorld();
   const q=gameCast(camera.position,camera.getWorldDirection(V()),220,2.55,.374,true,false,true);
   return !q.rival&&!q.hits.length&&q.wall?.o?.parcel?.key===k&&q.wall
 }
 function check(tag){
   const b=block(),g=guard;
   if(b?.collapse?.phase>0&&b.collapse.phase<1)animated=true;
   const gap=b?.ruptures?.[0];
   let sight;
   if(gap&&tag!=='probe'){
     const a=camera.position,v=V(gap.x-a.x,gap.y-a.y,gap.z-a.z),d=v.length();
     const wall=R.ray(a,v.normalize(),220);
     sight={d,next:wall?.d??null,open:!wall||wall.d>d+gap.r-.01}
   }
   return {tag,k,ready:!!(b&&Online.connected),score:rn.qa(k),down:!!b?.down,animated,
     cuts:b?.ruptures?.length??0,gap,sight,layers:tag==='probe'?undefined:rn.stats().lots.openSurfaces,
     dist:b?hypot(b.x-player.x,b.z-player.z):0,ammo:[FieldNet.ammo('pulse'),FieldNet.ammo('shell')],
     gun:g?.path,clip:g?.clip,shots:g?.shots,phase:b?.collapse?.phase??-1,
     gl:renderer.getContext().getError()}
 }
 function find(){
   if(!block())return false;
   const far=player.x> -1200;
   for(const pitch of far?[.023,.035,.014,.043,.005]:[.072,.128,.037,.18])for(let i=0;i<64;i++){
     const a=((far?-73.624066:105.58676)+(i%2?1:-1)*ceil(i/2)*(far?.25:1))*PI/180;
     const w=look(a,pitch);
     if(w&&(far||w.d<60)&&!w.o.parcel.ruptures?.some(c=>
       max(abs(c.x-w.p.x),abs(c.y-w.p.y),abs(c.z-w.p.z))<c.r+.09)){
       aim={a,p:pitch,d:w.d};return true
     }
   }
   return false
 }
 function equipGun(gun){
   FieldNet.select(gun);
   return check('equip-'+gun)
 }
 function shoot(){
   if(!aim||!look(aim.a,aim.p))throw Error('No line of sight');
   const count=guard.shots;
   fireGuard(W/2,H/2);
   if(guard.shots!==count+1)throw Error('did not fire '+JSON.stringify(check('failed')));
   return {...check('shot'),aim}
 }
 function settled(){
   const q=check('probe');
   return q.down&&q.score===18&&q.phase===1
 }
 window.cityShots={find,check,equipGun,shoot,settled}
}
await inspectedRoom(import.meta.url,inspect,s=>s.replace('return {init,join,tick,draw,receive,reset,stats,destroy,','return {qa:k=>jobs.get(k)?.lot?.score||0,init,join,tick,draw,receive,reset,stats,destroy,'));
export default async function({srv,work,auth,launch,wait,snap,until,click,at,streetPhone,exit}){
 const unleased=process.env.SHRJY_REMOTE_WALL==='1';
 const ctx=srv.r.ctx,{motor,field,rubble}=ctx.modules;
 const joinMotor=motor.join,joinField=field.join,handle=field.handle,handleLots=rubble.handle;
 const shots=[],lots=[];
 motor.join=p=>{
   joinMotor(p);p.nextSpawn=ctx.clock()+135000;
   const behind=p.slot%2?5:0;
   if(unleased)assert(ctx.teleport(p,-1015.36,0,-17240.337,-1.285));
   else assert(ctx.teleport(p,-1500.606-behind,0,-17795.549,1.8428))
 };
 field.join=p=>{
   p.data.field??={ammo:{pulse:20,shell:8},kills:0,parcels:0,home:null,claimed:0,job:null};
   p.data.field.ammo.shell??=8;
   joinField(p)
 };
 field.handle=(p,m)=>{
   const n=p.data.field?.ammo?.[m.gun],out=handle(p,m);
   if(m.t==='field.shot'&&n===p.data.field.ammo[m.gun]+1)shots.push({gun:m.gun,x:m.x,y:m.y,z:m.z,range:Math.hypot(p.x-m.x,p.z-m.z),absorbed:p.absorbed});
   return out
 };
 rubble.handle=(p,m)=>{
   if(m.t==='rubble.lot')lots.push({k:m.k,hit:m.hit,range:Math.hypot(p.x-m.x,p.z-m.z),zone:m.e,
     owner:!!ctx.modules.zone.authority(m.x,m.z)?.owner});
   return handleLots(p,m)
 };
 const Q='cityShots.',state=t=>Q+'check("'+t+'")',line=until(Q+'find()');
 const fire=(gun,score)=>[Q+'equipGun("'+gun+'")',wait(1340),line,Q+'shoot()',until(state('probe')+'.score==='+score),state('hit'+score)];
 const rejoin=[...exit,wait(280),click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone()];
 const run=(id,shoot)=>launch('warehouse'+id,[...auth(id),until(state('probe')+'.ready'),state('before'),line,
   snap('warehouse'+id+'-up'),
   ...(shoot?[wait(2300),...fire('pulse',1),snap('warehouse1-hole'),wait(unleased?230:4750),
     ...fire('shell',9),...fire('shell',17),...fire('pulse',18)]:
     [until(state('probe')+'.cuts>0'),state('observed'),snap('warehouse2-hole'),...rejoin,
       until(state('probe')+'.cuts>0'),state('reloaded'),snap('warehouse2-reloaded')]),
   until(Q+'settled()'),state('down'),snap('warehouse'+id+'-down'),
   ...(shoot&&!unleased?[]:[...rejoin,until(Q+'settled()'),state('returned')]),
   ...exit],shoot?916:808,shoot?514:380);
 const logs=await Promise.all(unleased?[run(1,true)]:[run(1,true),run(2,false)]);
 const rows=logs.flatMap(log=>log.trim().split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse).filter(v=>v.tag));
 const down=rows.filter(r=>r.tag==='down'||r.tag==='returned');
 const result={shots,lots,stats:rubble.stats(),rows};
 writeFileSync(join(work,'warehouse.json'),JSON.stringify(result));
 assert.equal(down.length,unleased?2:3);
 assert(down.every(q=>q.ready&&q.down&&q.score===18&&q.gl===0&&q.phase===1));
 assert(down.every(q=>q.cuts===0&&!q.layers));
 assert(down.filter(q=>q.tag==='down').every(q=>q.animated));
 const partial=rows.filter(q=>['hit1','hit9','hit17'].includes(q.tag));
 assert.deepEqual(partial.map(q=>q.cuts),[1,2,3]);
 assert(partial.every(q=>q.sight.open&&q.layers>0));
 if(!unleased){
   for(const tag of ['observed','reloaded']){
     const other=rows.find(q=>q.tag===tag);
     assert(other.sight.open&&other.layers>0&&other.gl===0&&other.ready);
     assert.deepEqual(other.gap,partial[0].gap)
   }
 }
 const c=partial[0].gap;
 assert(Math.hypot(c.x-shots[0].x,c.y-shots[0].y,c.z-shots[0].z)<.025,'server point precision');
 assert.deepEqual(shots.map(s=>s.gun),['pulse','shell','shell','pulse']);
 assert(shots.every(q=>(unleased?q.range>100&&q.range<220:q.range<60)&&!q.absorbed));
 assert.equal(lots.length,4);
 assert(lots.every(q=>q.k==='l-42.-549.4y'&&q.range>283&&q.owner===!unleased));
 console.log('PASS warehouse edge, shared holes, animation, return',unleased?'no centre owner':'dual',shots.map(q=>q.range),lots.map(q=>q.range))
}
