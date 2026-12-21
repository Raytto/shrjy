import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import create from '../hosting/online/motor.mjs';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';

// Use the actual game-node hull test, including the local rendered body.
// No renderer or login is needed to exercise the gameplay wire format.
const clientSource=readFileSync(new URL('../src/motorNet.js',import.meta.url),'utf8');
const mount=Function('fleet','Online','rideInfo',clientSource.slice(
 clientSource.indexOf(' function impacts('),clientSource.lastIndexOf('\n return {'))+'\nreturn impacts');
const place=(x=4,style=0,a=0)=>({x,y:0,z:0,a,style,hp:100,color:911});
const aim=(x=4,radius=0,z=0,y=1)=>({x,y,z,radius,power:100});
function node(cars,shot,own=null){
 const fleet=new Map(cars.map(d=>[d.id,{data:d,c:d.render||{...d}}]));
 const impacts=mount(fleet,{me:{ride:own}},own);
 return JSON.parse(JSON.stringify(impacts(shot,shot.radius)))
}
function lot(){
 let t=100000;
 const players=new Map(),saved=new Map(),messages=[];
 const ctx={players,modules:{},clock:()=>t,send:(p,m)=>messages.push([p.id,structuredClone(m)]),
   save:p=>saved.set(p.id,structuredClone(p.data)),notice(){},
   pay(p,n){if(p.cash<n)return false;p.cash-=n;return true},
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a,shift:p.shift+1})}};
 const svc=create(ctx);
 function user(id,x=0,hits=true){
   const p={id,x,y:0,z:0,a:0,slot:players.size,data:{},hp:80,started:true,stamp:t,
     nodeHits:hits,meshCity:true,shift:0,cash:6000000,ride:null,seq:0};
   players.set(id,p);svc.join(p);return p
 }
 const last=(p,k)=>messages.findLast(([who,m])=>who===p.id&&m.t==='motor.'+k)?.[1];
 const car=(p,id)=>messages.findLast(([who,m])=>who===p.id&&m.t==='motor.car'&&m.car.id===id)?.[1].car;
 function cmd(p,k,data){
   svc.handle(p,{t:'motor.'+k,...data,seq:++p.seq})
 }
 function park(x,style=0,rot=0){
   const driver=user('driver'+players.size,x);
   cmd(driver,'claim',place(x,style,rot));assert(driver.ride,last(driver,'error')?.text);
   const id=driver.ride.id;
   cmd(driver,'exit',{id});assert.equal(driver.ride,null);return id
 }
 return {ctx,svc,saved,user,cmd,last,car,park,elapse:n=>t+=n}
}

test('node reports match legacy rotated hulls on two-wheel, passenger and heavy street vehicles',()=>{
 for(const style of [0,8,13,15,16,21])for(const angle of [0,Math.PI/2,1.13]){
   const scenario=hits=>{
     const w=lot(),shooter=w.user('shooter',0,hits),id=w.park(4,style,angle);
     const samples=[];
     for(const shot of [aim(4),aim(6),aim(5.4,0,1.2),aim(8,5),aim(5,0,0,6),aim(4,4,1.8,3.5)]){
       const cars=hits?node([w.car(shooter,id)],shot):undefined;
       w.svc.impact(shooter,{...shot,cars});samples.push(w.car(shooter,id).hp)
     }
     return samples
   };
   const modern=scenario(true),legacy=scenario(false);
   assert(modern[0]<100);assert.equal(modern[4],modern[3]);
   assert(legacy.every((hp,i)=>Math.abs(hp-modern[i])<.011),JSON.stringify({style,angle,modern,legacy}))
 }
});

test('node list handles splash only once per subscribed id and cannot claim unlisted or impossible cars',()=>{
 const w=lot(),s=w.user('shot'),a=w.park(4),b=w.park(7),other=w.park(45),far=w.park(520);
 const hp=id=>w.car(s,id).hp;
 const shoot=(cars,shot=aim(4,4))=>w.svc.impact(s,{...shot,cars});
 const samples=node([w.car(s,a),w.car(s,b),w.car(s,other)],aim(4,4));
 assert.deepEqual(samples,[[a,0],[b,1.9]]);
 assert.equal(w.car(s,far),undefined);
 for(const invalid of [undefined,null,{},[],[{}],[[a]],[['bad-id',0]],[[a,'0']],[[a,-1]],[[a,NaN]],[[a,Infinity]],
   [[a,6]],[[a,0,400]],[[far,0],[other,0]],Array(73).fill([a,0])])shoot(invalid);
 shoot([[a,0]],aim(4,0,0,15));
 assert.deepEqual([hp(a),hp(b),hp(other)],[100,100,100]);
 w.ctx.ward={inside:()=>true};shoot(samples);assert.equal(hp(a),100);
 w.ctx.ward={inside:()=>false,hit:()=>true};shoot(samples);assert.equal(hp(a),100);
 delete w.ctx.ward;
 shoot([...samples,...samples,[other,0]]);
 assert.equal(hp(a),88.1);assert(hp(b)>hp(a)&&hp(b)<100);assert.equal(hp(other),100);
 const before=hp(b);
 shoot([[a,0],[b,0]],aim(4));assert.equal(hp(b),before);
 for(let n=0;n<8;n++)shoot([[a,0]],aim(4));
 assert.equal(w.last(s,'remove').id,a);assert.equal(w.last(s,'remove').destroyed,true)
});

test('private garage floor, protected delivery, both seats and paid cabs apply even if the peer submits their ids',()=>{
 const w=lot(),d=w.user('owner',1),s=w.user('peer',1),third=w.user('other');
 w.cmd(d,'buy',place(4,28));const id=w.last(d,'ok').id;
 const shoot=p=>w.svc.impact(p,{...aim(),cars:[[id,0]]});
 shoot(s);assert.equal(d.data.motor.garage[28].hp,100);w.elapse(90010);
 w.cmd(d,'board',{id});w.cmd(s,'board',{id});assert.equal(s.ride.seat,1);
 assert.deepEqual(node([w.car(s,id)],aim(),s.ride),[]);
 shoot(s);shoot(d);assert.equal(d.data.motor.garage[28].hp,100);
 shoot(third);assert.equal(d.data.motor.garage[28].hp,94.65);
 for(let i=0;i<32;i++)shoot(third);
 assert.equal(w.saved.get(d.id).motor.garage[28].hp,15);
 assert.equal(d.ride.id,id);assert.equal(s.ride.id,id);
 const fare=w.user('rider',24);
 w.cmd(fare,'plan',{route:[[24,0,0],[24,0,-240]],name:'锦江'});
 w.cmd(fare,'book',{token:w.last(fare,'fares').token,tier:0});
 const cab=w.last(fare,'ok').id;w.cmd(fare,'board',{id:cab});
 assert(w.car(third,cab).cab.paid);assert.deepEqual(node([w.car(third,cab)],aim(24)),[]);
 w.svc.impact(third,{...aim(24),cars:[[cab,0]]});assert.equal(w.car(third,cab).hp,100)
});

test('a direct moving body can lead its room checkpoint; a claimed shared bike keeps the real street id',()=>{
 const w=lot(),s=w.user('viewer'),d=w.user('driver',4);
 w.cmd(d,'claim',place());const id=d.ride.id;
 // A fresh, stationary driver has no movement credit yet.
 w.svc.impact(s,{...aim(20),cars:[[id,0]]});assert.equal(w.car(s,id).hp,100);
 w.elapse(700);
 const old=w.car(s,id);assert.equal(old.x,4);
 const lead={...old,render:{...old,x:23}},shots=node([lead],aim(23));
 assert.deepEqual(shots,[[id,0]]);assert.deepEqual(node([lead],aim(4)),[]);
 w.svc.impact(s,{...aim(23),cars:shots});assert.equal(w.car(s,id).hp,88.1);
 const bike=w.user('bike',31),street='cb.12.4';
 w.ctx.modules.zone={get:key=>key===street?[key,31,0,0,0,15,300,100,100]:null,take(){}};
 bike.zones=true;
 w.cmd(bike,'claim',{...place(31,15),street});assert.equal(bike.ride.id,street);
 const rack=node([w.car(s,street)],aim(31));assert.deepEqual(rack,[[street,0]]);
 w.svc.impact(s,{...aim(31),cars:rack});assert.equal(w.car(s,street).hp,77)
});

test('an actual node cast reaches the paid room shot exactly once, authorised power only, no implicit scan on a miss',t=>{
 let now=1800000000000;
 const storage={enter:id=>({id,name:id,avatar:0,data:{},cash:250,pos:{x:4,y:0,z:id==='shooter'?4:0,a:0}}),
   close(){},clean(){},history:()=>[],flush(){}};
 const r=room(storage,{field,motor:create},{clock:()=>now});t.after(()=>r.close());
 function join(id){
   const events=[],tab=new EventEmitter();
   Object.assign(tab,{readyState:1,bufferedAmount:0,send:s=>events.push(JSON.parse(s)),ping:()=>tab.emit('pong'),
    close(){this.readyState=3;this.emit('close')},terminate(){this.close()}});
   r.socket(tab);
   tab.write=m=>tab.emit('message',Buffer.from(JSON.stringify(m)),false);
   tab.last=t=>events.findLast(m=>m.t===t);
   tab.write({t:'join',ticket:id,ver:1,zones:1,city:1,hits:1});tab.write({t:'presence',playing:true});
   assert.equal(tab.last('welcome').hits,1);return tab
 }
 const a=join('shooter'),d=join('driver');
 d.write({t:'motor.claim',seq:1,...place()});
 const car=a.last('motor.car').car;
 const fleet=new Map([[car.id,{data:car,c:{...car}}]]);
 const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
 const cast=Function('MotorNet',`
  const vehicle=null,player={x:4,y:0,z:4,a:0},peers=new Map(),FieldNet={units:[]};
  ${read('raceward')}
  ${read('online/contacts')}
  return streetContacts().cast
 `)({impacts:mount(fleet,{me:a.player},null)});
 const shot=seq=>({t:'field.shot',x:4,y:1,z:0,gun:'pulse',seq,power:200,hp:0});
 const first=shot(1);cast(first);assert.deepEqual(first.cars,[[car.id,0]]);
 a.write(first);assert.equal(a.last('field.ammo').left,19);
 assert.equal(a.last('motor.car').car.hp,97.62);
 now+=400;r.tick();a.write(first);
 assert.equal(a.last('field.ammo').left,19);assert.equal(a.last('motor.car').car.hp,97.62);
 fleet.clear();const missing=shot(2);cast(missing);assert.equal(missing.cars,undefined);
 a.write(missing);assert.equal(a.last('field.ammo').left,18);assert.equal(a.last('motor.car').car.hp,97.62);
 const busy=shot(3);busy.cars=[[car.id,0]];a.write(busy);
 assert.equal(a.last('field.ammo').refused,1);assert.equal(a.last('motor.car').car.hp,97.62)
});
