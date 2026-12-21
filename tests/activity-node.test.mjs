// Real node calculations, room race, timer and field handlers. Only input
// positions, transport latency and visual UI are substituted in this harness.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {readFileSync} from 'node:fs';
import {race} from '../hosting/online/activity-race.mjs';
import {racePace,pilot} from '../hosting/online/activity-pace.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
const read=name=>readFileSync(new URL('../src/online/activity-'+name+'.js',import.meta.url),'utf8');
const ui=read('race');
const client=new Script([
 // Timed traces own every pose in this harness. Actual impulses are tested
 // independently in circuits-contact.test.mjs and the live paired race.
 'const RaceContacts={moved(){}},sim=0;',
 'const {min,max,round,floor,ceil,hypot,abs,cos,sin,exp}=Math;',
 'const mix=(x,y,t)=>x+(y-x)*t,ang=(x,y)=>y-x,sfx=()=>{},score=()=>{},viewCamera=()=>{},updateBoard=()=>{};',
 racePace.toString(),read('nodes'),ui.slice(ui.indexOf('function resetCar'),ui.indexOf('function drive(')),
 ui.slice(ui.indexOf('function animate('),ui.indexOf('function updateBoard(')),'globalThis.hub=HeatNodes;'
].join('\n'),{filename:'race-client.js'});
function room({id='kart',slots=[0,59],speeds=[17,14],laps=1,legacy=false}={}){
 const q=tracks[id],users=slots.map((slot,i)=>({id:'driver'+i,name:'seat'+i,slot,meshCity:!legacy||!!i,
   style:id==='kart'||id==='legou'?23:5,ledger:[],reports:[],poses:[],sends:[],frames:[],releases:0,receipts:[]}));
 const heat={id:'71b34b70',track:id,limit:900000,solo:users.length===1,fee:20,
   members:users.map(({id,name,style})=>({id,name,style})),prizes:[500,300,100],laps,
   arrived:p=>p.releases++,finished(){heat.over=true}};
 let stamp=10000,start=stamp+3000,connected=true;
 const wire=[],up=[],down=[];
 const ctx={players:new Map(users.map(p=>[p.id,p])),clock:()=>stamp,save(){},
   teleport:(p,x,y,z,a)=>Object.assign(p,{x,y,z,a}),earn:(p,gain)=>{p.ledger.push(gain);return true},
   receipt:(p,...row)=>p.receipts.push(row),send(p,m){
     if(m.t==='activity.race')p.welcome=m;
     else if(m.t==='activity.field')p.frames.push({at:stamp,m});
     down.push({p,m})
   }};
 const game=race(ctx,heat,()=>{});game.start();
 function startNode(p,m){
   const riders=m.members.map((u,i)=>{
     const [x,y,z,a,s]=u.grid;
     return {bib:i+1,id:u.id,me:p.id===u.id,ai:u.ai,marker:0,s,progress:s,finish:null,gain:0,rank:i+1,
       car:{x,y,z,a,sp:0,pitch:0,roll:0,brake:0,tyrePhase:0,def:{r:.4}}}
   });
   const me=riders.find(x=>x.me);
   const r=p.r={online:true,riders,me,car:me.car,netStart:stamp-m.elapsed,netId:m.room,
     course:q.route?q:null,circuit:q.route?null:q,stations:m.stations,laps,limit:m.limit,
     time:0,net:true,lap:1,lapStart:0,seq:0,revision:0,sendAfter:0,countdown:3};
   const mesh={send(slot,v){
     p.sends.push({at:stamp,v});const peer=users.find(u=>u.slot===slot);
     if(!connected||!peer)return false;
     wire.push({from:p.slot,peer,v});return true
   }};
   const g=p.g={race:r,gate:'',stats:{races:0},performance:{now:()=>stamp},window:{parkOnline:{mesh}},
     Online:{cityLink:p.meshCity,peers:ctx.players,position(force){assert.equal(force,true);
       p.poses.push(stamp);const {x,y,z}=r.car;Object.assign(p,{x,y,z})}},
     GlobalTrack:q,RaceWard:{line:()=>q.line},
     stage(r,u,point){const [x,y,z,a]=point;Object.assign(u.car,{x,y,z,a})},
     send(op,body){const m=structuredClone({t:'activity.'+op,...body});
       p.reports.push({at:stamp,m});up.push({p,m});return true}
   };
   client.runInNewContext(g);g.hub.configure(r,m)
 }
 function flush(){
   while(down.length){
     const {p,m}=down.shift();
     if(m.t==='activity.race')startNode(p,m);
     else if(m.t==='activity.field')p.g.field(p.r,m);
     else if(m.t==='activity.reset')p.g.resetCar(p.r,m)
   }
 }
 flush();
 function drive(p,speed){
   const c=p.r.car,ms=stamp-start;
   if(ms<0||p.r.finished||p.r.node?.ticket)return;
   const s=q.grid[p.r.me.bib-1][4]+ms*speed*.001;
   const n=q.line.length-1,k=(q.route?Math.max(0,s):((s%q.length)+q.length)%q.length)*n/q.length;
   const j=Math.min(Math.floor(k),n-1),a=q.line[j],b=q.line[j+1],f=k-j;
   const [x,y,z,heading]=a.map((v,i)=>v+(b[i]-v)*f);
   Object.assign(c,{x,y,z,a:heading,sp:speed})
 }
 function run(ms,adjust){
   const end=stamp+ms;
   for(;stamp<end;stamp+=10){
     for(const [i,p] of users.entries()){
       drive(p,speeds[i]);p.g.animate(p.r,.01)
     }
     while(wire.length){const {from,peer,v}=wire.shift();peer.g.hub.peer(from,v)}
     while(up.length){const {p,m}=up.shift();adjust?.(p,m);game.handle(p,m)}
     game.tick(stamp);flush()
   }
 }
 return {users,q,heat,game,run,flush,start,link:v=>{connected=v}}
}
test('Two peers publish every 70 ms, checkpoint at 5 s, verify lap and finish immediately and pay once',()=>{
 const t=room({laps:2});const [a,b]=t.users;
 t.run(16000);
 assert.ok(a.sends.length>180);assert.equal(a.reports.length,3);assert.equal(a.poses.length,3);
 for(const [i,row] of a.sends.entries())if(i)assert.equal(row.at-a.sends[i-1].at,70);
 for(const [i,row] of a.reports.entries())if(i)assert.ok(row.at-a.reports[i-1].at>=5000);
 assert.ok(a.reports[1].m.gates.length>=6);assert.ok(b.r.riders[0].netSeq>100);
 assert.ok(a.frames.length<=4);t.run(Math.ceil(t.q.length*2/14*1000));
 for(const [i,p] of t.users.entries()){
   const last=p.reports.at(-1).m,field=p.frames.at(-1).m;
   assert.ok(p.reports.some(f=>f.m.next===t.q.stations.length));assert.equal(last.next,2*t.q.stations.length);
   assert.equal(field.over,true);assert.equal(field.verified[i],true);
   assert.equal(field.splits[i].length,2);assert.equal(field.splits[i][1],field.rows[i][11]);
   assert.equal(p.r.times.length,2);assert.equal(p.r.lap,2);
   assert.equal(Math.round((p.r.times[0]+p.r.times[1])*1000),last.ms);
   assert.deepEqual(last.ticket,[last.ms,i+1,t.heat.prizes[i]]);
   assert.equal(p.r.me.rank,i+1);assert.equal(p.r.me.gain,t.heat.prizes[i]);
   t.game.handle(p,last);t.game.resume(p);assert.equal(p.receipts.length,1);
   assert.equal(p.releases,1);assert.deepEqual(p.ledger,[t.heat.prizes[i]])
 }
});
test('No route requests live room snapshots. After recovery the stream returns to sparse checkpoints',()=>{
 const t=room();const [a,b]=t.users;t.run(5100);t.link(false);t.run(2600);
 assert.ok(a.reports.length>=15);assert.ok(b.frames.at(-1).m.socket);
 t.link(true);t.run(1200);assert.equal(b.frames.at(-1).m.socket,false);
 const n=a.reports.length;t.run(3800);assert.equal(a.reports.length,n);
 t.run(Math.ceil(t.q.length/14*1000));assert.ok(t.heat.over);assert.deepEqual(a.ledger,[500]);assert.deepEqual(b.ledger,[300])
});
test('Anonymous, stale or foreign-room race frames cannot change a car, score or wallet',()=>{
 const t=room();const [a,b]=t.users;t.run(5500);
 const p=b.r.riders[0],original=p.netSeq,frame=a.sends.at(-1).v.slice();
 frame[2]+=11;frame[5]+=1;
 for(const [slot,field,value] of [[9,null,null],[0,1,'wrong'],[0,3,88],[0,2,1],[0,5,NaN],
   [0,7,50001],[0,9,50],[0,13,t.q.stations.length],[0,16,1000000]]){
   const v=frame.slice();if(field!==null)v[field]=value;b.g.hub.peer(slot,v)
 }
 assert.equal(p.netSeq,original);assert.equal(p.finish,null);assert.equal(p.gain,0);
 assert.deepEqual(a.ledger,[]);assert.deepEqual(b.ledger,[])
});
test('Every solo venue uses client AI and gate traces. No unverified grant or duplicate receipt',()=>{
 for(const id of Object.keys(tracks)){
   const speed=id==='kart'||id==='legou'?18:41;
   const t=room({id,slots:[31],speeds:[speed]}),p=t.users[0];
   t.run(8800);const opponent=p.r.riders[1],expected=pilot(t.q,t.heat,1).sample(opponent.target.stamp-p.r.netStart);
   assert.ok(Math.abs(opponent.progress-expected.s)<.01,id);
   t.run(Math.ceil(t.q.length/speed*1000)+4200);
   const last=p.frames.at(-1).m;
   assert.ok(t.heat.over,id+' '+p.r.me.marker+' of '+p.r.stations);
   assert.equal(last.verified[0],true,id);assert.equal(last.rows[0][8],t.q.stations.length,id);
   assert.equal(p.sends.length,0);assert.equal(p.receipts.length,1);
   assert.deepEqual(p.ledger,p.r.me.gain?[p.r.me.gain]:[])
 }
});
test('Invalid gate proof is rejected atomically and a made-up podium is corrected without duplicate money',()=>{
 const t=room();const [a,b]=t.users;let altered=false;
 t.run(10500,(p,m)=>{if(p===a&&m.gates.length&&!altered){altered=true;m.gates[0][3]+=50;m.gates[0][7]+=50}});
 assert.ok(altered);assert.equal(a.frames.at(-1).m.rows[0][8],0);assert.deepEqual(a.ledger,[]);
 const second=room();
 second.run(5000+Math.ceil(second.q.length/14*1000),(p,m)=>{if(m.ticket)m.ticket=[m.ms,1,99999999]});
 assert.ok(second.heat.over);
 for(const [i,p] of second.users.entries()){
   assert.deepEqual(p.ledger,[second.heat.prizes[i]]);
   assert.equal(p.frames.at(-1).m.verified[i],false)
 }
});
for(const id of ['kart','legou'])test(id+' mixed versions keep the original timer and do not emit new peer packets',()=>{
 const t=room({id,legacy:true});t.run(6200);
 for(const p of t.users){assert.equal(p.r.node,null);assert.equal(p.sends.length,0);
   assert.ok(p.frames.length>=50);assert.ok(p.reports.length>=30)}
});
for(const id of ['kart','legou'])test(id+' recovery retires stale revisions, reconnect restores accepted gates and an old participant falls back',()=>{
 const t=room({id});t.run(11300);
 const [a,b]=t.users,prior=a.reports.at(-1).m;
 assert.ok(prior.next>0);
 const oldFrame=a.sends.at(-1).v.slice();oldFrame[2]+=100;
 t.game.handle(a,{t:'activity.recover',room:t.heat.id});t.flush();
 assert.equal(a.r.revision,1);assert.equal(a.r.me.marker,prior.next);
 assert.equal(a.r.node.gates.length,0);
 b.g.hub.peer(a.slot,oldFrame);assert.notEqual(b.r.riders[0].netSeq,oldFrame[2]);
 t.game.handle(a,{...prior,seq:99999});t.game.resume(a);t.flush();
 assert.equal(a.r.revision,1);assert.equal(a.r.seq,prior.seq);assert.equal(a.r.me.marker,prior.next);
 assert.equal(a.r.node.prior.x,t.q.stations[prior.next-1][0]);
 b.meshCity=false;t.game.resume(b);t.flush();
 assert.equal(a.r.node,null);assert.equal(b.r.node,null);assert.deepEqual(a.ledger,[])
});
