import {test} from 'node:test';
import assert from 'node:assert/strict';
import make from '../hosting/online/transit.mjs';
import {metro,fixed,bays} from '../hosting/online/transit-map.mjs';

function world(){
 let now=157000;
 const p={id:'a',hp:100,started:now,ride:null,transit:null,shift:0};
 const levels=new Map(),events=[];
 const ctx={clock:()=>now,modules:{rubble:{levels:i=>levels.get(i),down:i=>levels.get(i)===0}},
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a,shift:p.shift+1});return true},
   send(p,m){events.push(m)}
 };
 const transit=make(ctx);
 const act=(name,args={})=>transit.handle(p,{t:'transit.'+name,id:p.transit?.id,...args});
 const place=(i,j=0)=>{const [,x,z]=metro[i][j];Object.assign(p,{x,y:.06,z})};
 const enter=(i,j=0)=>{place(i,j);act('enter',{i,j});assert(p.transit)};
 return {p,act,enter,place,transit,levels,events,wait:t=>{now+=t}}
}
test('entry is tied to an active, on-foot user near a live Line 1 portal',()=>{
 const {p,act,levels,place,events}=world();
 place(2);
 for(const [field,value] of Object.entries({started:0,disconnected:true,hidden:1,ride:{seat:1},activity:'queue',hp:0,y:15,x:3000})){
   const old=p[field];p[field]=value;act('enter',{i:2,j:0});assert.equal(p.transit,null);p[field]=old
 }
 for(const [i,j] of [[3,0],[2,'0'],[2,1.5],[2,8],[null,0],[9,1]]){
   act('enter',{i,j});assert.equal(p.transit,null)
 }
 levels.set(metro[2][0][0],0);
 act('enter',{i:2,j:0});assert.equal(p.transit,null);assert.equal(p.shift,0);
 assert(events.every(e=>e.t==='transit.denied'))
});
test('all entrances, same-stop returns and every north/south journey use canonical doors',()=>{
 let n=0;
 for(const [i,station] of metro.entries())for(const [j,door] of station.entries())for(const k of metro.keys()){
   const {p,act,enter,wait,events}=world();
   enter(i,j);const token=p.transit.id;
   if(i!==k){
     act('board',{i,dir:Math.sign(k-i)});
     wait(Math.abs(k-i)*20000);
     act('alight',{i:k})
   }
   act('exit',{i:k,j:999,x:980,y:812,z:0});
   assert.deepEqual([p.x,p.y,p.z,p.a],(i===k?door:metro[k][0]).slice(3));
   assert.equal(p.transit,null);assert.equal(events.at(-1).t,'transit.surface');
   act('exit',{i:k,id:token});assert.equal(p.shift,1);n++
 }
 assert.equal(n,metro.flat().length*metro.length)
});
test('the platform can change the exit without changing its confirmed street station',()=>{
 const {p,act,enter,levels,events}=world();
 for(const [i,doors] of metro.entries()){
   enter(i);
   const end=doors.length-1;
   act('exit',{i,j:end,x:1234,z:0});
   assert.equal(events.at(-1).j,end);
   assert.deepEqual([p.x,p.y,p.z,p.a],doors[end].slice(3));
   enter(i);levels.set(doors[end][0],0);
   act('exit',{i,j:end});assert.equal(events.at(-1).j,0);levels.clear();
   enter(i);act('exit',{i,j:String(end)});assert.equal(events.at(-1).j,0)
 }
});
test('no shortcut by stale ticket, jumping stops, dispatching impossible direction or rushing through trains',()=>{
 const {p,act,enter,events,wait}=world();
 enter(3);const id=p.transit.id;
 act('board',{i:3,dir:1,id:'wrong'});assert.equal(p.transit.dir,0);
 act('exit',{i:2});assert.equal(p.shift,0);
 for(const dir of [0,2,'1',null]){act('board',{i:3,dir});assert.equal(p.transit.dir,0)}
 act('alight',{i:4});assert.equal(p.transit.i,3);
 act('board',{i:3,dir:1});wait(5000);act('alight',{i:4});assert.equal(p.transit.i,3);
 act('board',{i:3,dir:1});wait(18000);act('alight',{i:5});assert.equal(p.transit.i,3);
 act('board',{i:3,dir:1});wait(45000);act('alight',{i:2});assert.equal(p.transit.i,3);
 act('board',{i:3,dir:-1});wait(21000);act('alight',{i:2});assert.equal(p.transit.i,2);
 act('board',{i:2,dir:1});wait(21000);act('alight',{i:3});assert.equal(p.transit.i,3);
 act('exit',{i:3});assert.equal(p.shift,1);
 enter(3);act('exit',{i:3,id});assert(p.transit);
 assert(events.some(e=>e.why))
});
test('closed doors choose another exit at the same station; stranded riders always have a way out',()=>{
 for(const all of [false,true]){
   const {p,act,enter,levels,events,wait}=world();
   enter(4);act('board',{i:4,dir:-1});wait(15500);act('alight',{i:3});
   for(const [b] of metro[3].slice(0,all?undefined:1))levels.set(b,0);
   act('exit',{i:3});const event=events.at(-1);
   assert.equal(event.i,3);assert.equal(event.emergency,all);assert.equal(event.j,all?0:1);
   assert.equal(p.transit,null);assert.equal(p.shift,1)
 }
});
test('reconnect preserves train direction and station, permanent departure removes the trip',()=>{
 const {p,act,enter,transit,events,wait}=world();
 enter(3);act('board',{i:3,dir:-1});const token=p.transit.id;
 p.disconnected=true;act('exit',{i:3});assert.equal(p.transit.dir,-1);
 wait(16000);p.disconnected=false;transit.resume(p);
 assert.equal(events.at(-1).id,token);assert.equal(events.at(-1).dir,-1);
 act('alight',{i:2});act('exit',{i:2});assert.equal(p.shift,1);
 transit.resume(p);assert.equal(events.at(-1).t,'transit.surface');
 enter(2);transit.leave(p);assert.equal(p.transit,null)
});
test('fixed and generated lifts allow only a valid same-shaft, intact destination',()=>{
 const {p,act,wait,levels,enter}=world();
 const up={b:0,shaft:0,from:1,to:5,generated:false};
 Object.assign(p,{x:-102,y:.05,z:-52.38});
 for(const patch of [{to:0},{to:1},{to:2.5},{to:6},{b:1},{generated:true},{shaft:2},{b:'0'},{from:5,to:1}]){
   act('lift',{...up,...patch});assert.equal(p.shift,0)
 }
 levels.set(0,2);act('lift',up);assert.equal(p.shift,0);
 levels.set(0,5);p.ride={seat:1};act('lift',up);assert.equal(p.shift,0);p.ride=null;
 act('lift',{...up,x:0,y:500,z:0});assert.equal(p.shift,1);assert.equal(p.y,16.508);
 act('lift',{...up,from:5,to:1});assert.equal(p.shift,1);
 wait(600);act('lift',{...up,from:5,to:1});assert.equal(p.shift,2);
 enter(2);wait(1200);act('lift',up);assert.equal(p.shift,2)
});
test('every stop round-trips through the same server-side geometry catalog',()=>{
 const {p,act,wait}=world();let n=0;
 function travel(b,shaft,generated,rows){
   if(rows.length<2)return;
   for(let i=0;i<rows.length;i++){
     const [from,x,y,z]=rows[i],[to,tx,ty,tz]=rows[(i+1)%rows.length];
     Object.assign(p,{x,y,z});wait(600);
     act('lift',{b,shaft,from,to,generated});
     assert.equal(p.shift,++n);
     assert.deepEqual([p.x,p.y,p.z],[tx,ty+.008,tz])
   }
 }
 const ids=new Set(fixed.map(r=>r[0]+'/'+r[1]));
 for(const id of ids){
   const [b,shaft]=id.split('/').map(Number);
   travel(b,shaft,false,fixed.filter(q=>q[0]===b&&q[1]===shaft).map(q=>[q[2],q[6],q[7],q[8]]))
 }
 for(const [b,shaft,first,,,x,z,,ys] of bays)travel(b,shaft,true,ys.map((y,i)=>[first+i,x,y,z]));
 assert(n>=23000)
});
