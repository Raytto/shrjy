import test from 'node:test';
import assert from 'node:assert/strict';
import activity from '../hosting/online/activity.mjs';
import field from '../hosting/online/field.mjs';
import rubble from '../hosting/online/rubble.mjs';
import motor from '../hosting/online/motor.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
import exits from '../hosting/online/track-exits.mjs';
import RaceWard from '../hosting/online/race-ward.mjs';

const road={x:8123,y:.294,z:-11667};
const pit={x:8134,y:.33,z:-11667};
const at=(p,o)=>Object.assign(p,o);
function lobby(){
 let t=100000;
 const players=new Map(),modules={},log=[];
 const ctx={players,modules,clock:()=>t,save(){},loadWorld(){},saveWorld(){},
   send(p,m){log.push([p.id,structuredClone(m)])},
   broadcast(m,skip){for(const p of players.values())if(p!==skip)this.send(p,m)},
   notice(p,text){ctx.send(p,{t:'notice',text})},
   teleport(p,x,y,z,a,clear){Object.assign(p,{x,y,z,a,shift:p.shift+1});
     ctx.send(p,{t:'warp',x,y,z,a,shift:p.shift,clear});return true},
   pay(p,n){if(n>p.cash)return false;p.cash-=n;return true},
   earn(p,n){p.cash+=n;return true}
 };
 ctx.broadcast=ctx.broadcast.bind(ctx);
 const app=modules.activity=activity(ctx),guns=modules.field=field(ctx),city=modules.rubble=rubble(ctx),
   cars=modules.motor=motor(ctx);
 const last=(p,name)=>log.findLast(([id,m])=>p.id===id&&m.t===name)?.[1];
 function join(o={}){
   const slot=players.size,id='person'+slot;
   const p={id,name:'选手'+slot,slot,x:110+slot*5,y:0,z:90,a:Math.PI,shift:0,
     started:true,ride:null,activity:null,data:{},avatar:1,cash:16000,seq:0,...o};
   players.set(id,p);guns.prepare(p);guns.join(p);guns.start(p);p.invuln=0;
   cars.join(p);app.join(p);return p
 }
 function heat(p,other=null,id='kart'){
   const style=id==='kart'?23:2;
   app.handle(p,{t:'activity.create',kind:'race',track:id,style,laps:1,rental:100});
   const room=last(p,'activity.rooms').rooms.find(r=>r.track===id&&!r.playing).id;
   if(other)app.handle(other,{t:'activity.join',room,rental:100,style});
   for(const a of [p,other].filter(Boolean))app.handle(a,{t:'activity.ready',ready:true,room,rental:100});
   app.handle(p,{t:'activity.start',room,rental:100,solo:!other});
   assert.equal(p.activity,'race',last(p,'notice')?.text);
   return room
 }
 const tick=(dt=450)=>{t+=dt;app.tick(dt/1000,t);city.tick(dt/1000,t)};
 const fire=(p,to=road,gun='pulse',rival)=>guns.handle(p,{t:'field.shot',seq:++p.seq,gun,rival,
   x:to.x,y:to.y+1.12,z:to.z});
 const damage=(p,o=road,kind='e',col)=>{
   const i=Math.floor(o.x/12),j=Math.floor(o.z/12),k=kind+i+'.'+j;
   const d=col??Math.floor((o.x-i*12)/2)+6*Math.floor((o.z-j*12)/2);
   city.handle(p,{t:'rubble.break',k,x:o.x,z:o.z,d:[d]});return k
 };
 return {ctx,last,join,heat,fire,tick,damage,city,cars,guns,app,log,ward:ctx.ward,
   leave:(p,room)=>app.handle(p,{t:'activity.leave',room})}
}

test('grid sweep is a single dry warp, synced to late and resumed clients, and the final quit releases it',()=>{
 const {ward,app,last,join,heat,leave,tick}=lobby();
 const a=join(road),b=join(pit),c=join(road),d=join({...road,y:-8}),u=join(road);
 const room=heat(a,b);
 assert(ward.active&&ward.inside(a)&&ward.inside(b));
 assert.equal(c.shift,1);assert.equal(d.shift,0);assert.equal(c.y,.33);
 assert(c.x>8130&&c.x<8140&&!ward.inside(c));
 assert(last(c,'warp').clear);assert(!ward.inside(u)&&u.shift===1);
 assert(Math.hypot(u.x-c.x,u.z-c.z)>1);
 at(c,road);tick();assert(ward.inside(c));assert.equal(c.shift,1);
 const late=join(pit);assert.deepEqual(last(late,'activity.wards').tracks,['kart']);
 app.disconnect(a);app.resume(a);
 assert(ward.active);assert.deepEqual(last(a,'activity.wards').tracks,['kart']);
 leave(a,room);assert.equal(a.activity,null);assert(!ward.inside(a));assert(a.x>8130||a.x<8114);
 assert(ward.active);leave(b,room);assert(!ward.active);
 assert.deepEqual(last(c,'activity.wards').tracks,[])
});
test('a spectator may carry, cannot fire or punch inside, no ammo or hit. Outside fire ends at the shield',()=>{
 const {ward,guns,last,join,heat,fire,tick,leave}=lobby();
 const a=join(),b=join(),c=join(),d=join();
 const room=heat(a,b);
 at(c,road);at(d,{...road,x:road.x-.4});
 guns.stance(c,1);assert.equal(c.stance,1);
 fire(c,d,'pulse',d.id);assert.equal(last(c,'notice').text,'这里不能使用武器');
 assert.equal(c.data.field.ammo.pulse,20);assert.equal(last(c,'field.ammo').refused,1);
 guns.handle(c,{t:'field.punch',x:d.x,y:1.4,z:d.z,rival:d.id});assert.equal(d.hp,80);
 at(a,{...pit,z:pit.z-40});fire(a,d);assert.equal(a.data.field.ammo.pulse,20);
 assert.equal(last(a,'notice').text,'这里不能使用武器');
 at(c,pit);
 for(const k of ['pulse','rapid','bolt','fan','storm','rail','arc','glaze','rift','shell','orbit']){
   tick(4000);c.data.field.ammo[k]=5;fire(c,d,k,d.id);
   assert.equal(c.data.field.ammo[k],4,k);assert.equal(d.hp,80);
   const h=last(c,'activity.impact');assert(h&&h.p.x>=8130&&h.p.x<8131&&h.n.x>.8,k);
   assert.equal(last(b,'field.trace').x,h.p.x);assert.equal(last(b,'field.trace').k,k);
   assert.equal(c.absorbed,true)
 }
 leave(a,room);leave(b,room);tick(5000);
 assert(!ward.active);
 at(d,{...pit,z:pit.z+1.1});fire(c,d,'pulse',d.id);
 assert.equal(c.absorbed,false);assert.equal(d.hp,64);
 assert.equal(last(c,'field.hit').hpLoss,16)
});
test('blocked bullets grant no destruction. The actual grade, bridge and street addresses survive forged impacts until settlement',()=>{
 const {ctx,ward,join,heat,fire,tick,damage,city,last}=lobby();
 const a=join(),c=join(pit),room=heat(a);
 assert(ward.active);fire(c);
 assert(c.absorbed);
 const clear={...pit,x:8149};
 damage(c,clear);assert.equal(city.stats().sites,0);
 tick();fire(c,clear);assert(!c.absorbed);
 // Claim the far corner of the same address to try to move a grade cut.
 const k=damage(c,road),i=Math.floor(road.x/12),j=Math.floor(road.z/12);
 const col=Math.floor((road.x-i*12)/2)+6*Math.floor((road.z-j*12)/2);
 for(const tag of ['e','p','s','v']){
   const claimed={x:i*12+.01,z:j*12+.01};
   damage(c,claimed,tag,col);
   if(tag==='e')damage(c,claimed,tag,432+col)
 }
 assert.equal(city.stats().sites,0);assert(last(c,'rubble.undo'));
 damage(c,clear);assert.equal(city.stats().sites,1);
 tick(1200000);
 assert(last(a,'activity.field').over);assert.equal(a.activity,'race');
 assert(!ward.active);assert.deepEqual(last(c,'activity.wards').tracks,[]);
 fire(c);assert(!c.absorbed);assert.equal(damage(c,road),k);
 assert.equal(city.stats().sites,1);assert.equal(city.stats().pieces,1)
});
test('shared geometry is retained by the remaining heat, with separate protection above and below ramps',()=>{
 const {ward,join,last}=lobby(),c=join();
 const up={id:1,track:'up'},down={id:2,track:'down'},gp={id:3,track:'gp'},next={id:4,track:'gp'};
 ward.open(up);ward.open(down);ward.open(gp);ward.open(next);
 const [x,y,z]=tracks.gp.line[0];assert(ward.inside({x,y,z}));assert(!ward.inside({x,y:0,z}));
 assert(!ward.hit({x:x-3,y:1,z},{x:x+3,y:1,z}));
 assert(ward.hit({x,y:y+20,z},{x,y,z}).n.y>.99);
 ward.close(up);ward.close(gp);ward.close(up);
 assert.deepEqual(last(c,'activity.wards').tracks,['down','gp']);
 assert(ward.inside({x,y,z}));
 ward.close(down);ward.close(next);assert(!ward.active)
});
test('every live route has reachable dry exits for a car and for a pedestrian over the entire course',()=>{
 const {ward}=lobby();
 for(const track in tracks){
   const r={id:1,track};ward.open(r);
   const q=RaceWard.from(tracks[track]);
   for(const b of q.boxes)for(const car of [false,true]){
     const v=ward.relocate(b,car?4.5:2.6);
     assert(!ward.inside(v,car?2.9:.5));
     assert(exits[track].some(([x,y,z,c])=>x===v.x&&y===v.y&&z===v.z&&(!car||c)));
     assert(Math.hypot(v.x-b.x,v.z-b.z)<(car?410:105),track+' recovery too far')
   }
   ward.close(r)
 }
});

test('occupied street car clears the starting grid with all seats, driver and key unchanged',()=>{
 const {join,heat,cars,ward,last,leave}=lobby();
 const a=join(),c=join(road),d=join(road);
 cars.handle(c,{t:'motor.claim',seq:1,style:0,...road,a:Math.PI,color:16840,hp:100});
 assert(c.ride,last(c,'notice')?.text);
 cars.handle(d,{t:'motor.board',seq:1,id:c.ride.id});
 assert(d.ride,last(d,'notice')?.text);
 const id=c.ride.id,seat=d.ride.seat;
 assert(seat>0);
 const room=heat(a);
 for(const u of [c,d]){
   assert.equal(u.ride.id,id);
   assert(!ward.inside(u,2.95));
   assert(last(u,'warp').clear);
   assert.equal(u.shift,1)
 }
 assert.equal(c.ride.seat,0);assert.equal(d.ride.seat,seat);
 assert.deepEqual([d.x,d.y,d.z],[c.x,c.y,c.z]);
 leave(a,room);
 assert(!ward.active);assert.equal(c.ride.id,id);assert.equal(d.ride.id,id)
});

test('a blast clips the rail even when the trajectory stops short, distant fire stays unaffected',()=>{
 const {join,heat,fire,ward,tick,leave,last}=lobby();
 const a=join(),c=join({...pit,x:8150}),room=heat(a);
 c.data.field.ammo.shell=4;
 const blast={...pit,x:8133.45};
 assert(!ward.hit(c,blast,.375));
 fire(c,blast,'shell');assert(c.absorbed);
 const h=last(c,'activity.impact');
 assert(h.p.x>=8130&&h.p.x<8131&&h.n.x>.99);
 tick(4000);fire(c,{...blast,x:8137},'shell');assert(!c.absorbed);
 tick(4000);fire(c,blast);assert(!c.absorbed);
 leave(a,room);tick(4000);fire(c,blast,'shell');assert(!c.absorbed)
});
