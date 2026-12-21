import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {vitals} from '../hosting/online/vitals.mjs';

test('authoritative street damage marks only its two participants, even if a vest takes the hit',()=>{
 let now=14000;
 const events=[];
 const life=vitals({clock:()=>now,save(){},send(p,m){events.push([p.id,m])}},
   {field:p=>p.bag,free:p=>!p.hidden});
 const [a,b,c]=['a','b','c'].map((id,slot)=>({id,slot,hp:80,x:0,z:0,bag:{armor:50}}));
 const strike=(from,to)=>life.resolve(from,[{other:to,n:10}],now);
 b.invuln=now+1;strike(a,b);
 assert.deepEqual(events,[]);
 now++;strike(a,b);
 assert.equal(b.hp,80);assert.equal(b.bag.armor,40);
 const end=now+30000;
 assert.deepEqual(events.map(([id,m])=>[id,m.t,m.rivalUntil]),[['b','field.hurt',end],['a','field.hit',end]]);
 assert.equal(events[0][1].by,0);assert.equal(events[1][1].id,'b');
 assert.deepEqual(life.opponents(c),[]);
 assert.deepEqual(life.opponents(a),[['b',end]]);
 assert.deepEqual(life.opponents({...b,slot:7}),[['a',end]]);
 life.hurt(c,4,{id:'monster',x:0,z:0},now);
 assert.equal(events.at(-1)[1].rivalUntil,undefined);assert.deepEqual(life.opponents(c),[]);
 assert.ok(!Object.hasOwn(b.bag,'opponents'));
 now=end-1;strike(b,a);
 now=end;assert.deepEqual(life.opponents(b),[['a',end+29999]]);
 c.hidden=true;strike(a,c);assert.deepEqual(life.opponents(c),[]);
 now=end+29999;assert.deepEqual(life.opponents(a),[]);assert.deepEqual(life.opponents(b),[])
});

const code=['street-chat','nametags'].map(file=>readFileSync(new URL('../src/online/'+file+'.js',import.meta.url),'utf8')).join('\n');
function rig(){
 const make=()=>({hidden:true,dataset:{},offsetWidth:108,offsetHeight:28,setAttribute(){},
   style:{setProperty(k,v){this[k]=v}},remove(){this.removed=true}});
 const group={append(b){if(b.className==='chatBalloon')this.speech=b;else this.self=b},hidden:false};
 let clock=100,wall=false,casts=0;
 function V(x,y,z){
   return {x,y,z,sub(a){return V(x-a.x,y-a.y,z-a.z)},length(){return Math.hypot(x,y,z)},
     normalize(){return this},distanceTo(p){return this.sub(p).length()},
     distanceToSquared(p){return this.distanceTo(p)**2},project(){return {x:x/18,y:.3+y/40,z:z>0?.6:2}}}
 }
 const ctx={peers:new Map(),tracking:'',window:{parkLanguage:{en:false}},hypot:Math.hypot,ceil:Math.ceil,round:Math.round,min:Math.min,max:Math.max,abs:Math.abs,
   clamp:(v,l,h)=>Math.max(l,Math.min(h,v)),document:{hidden:false,createElement:make},$:id=>id==='onNames'?group:{hidden:true},netNow:()=>clock,
   camera:{position:V(0,1.5,0)},player:{x:0,y:0,z:4},me:{name:'自己',id:'self',hp:80},
   modeCam:1,vehicle:null,bySlot:new Map(),innerWidth:1440,innerHeight:810,V,
   scanRay(a,r,l,actors){assert.equal(actors,false);casts++;return {d:wall?.02:l}}};
 const {tags,chat}=runInNewContext(code+';({tags:streetNames,chat:streetChat})',ctx);
 function player(id,slot,x,z=10){
   const p={id,name:id,x,y:0,z,label:make(),hp:80};ctx.bySlot.set(slot,p);ctx.peers.set(id,p);
   tags.prepare(p.label,id);return p
 }
 function draw(t){
   clock=t;tags.begin(t);
   for(const p of ctx.bySlot.values())tags.add(p,p.label);
   tags.paint()
 }
 return {tags,chat,ctx,player,draw,group,get casts(){return casts},cover:b=>wall=b}
}
test('speech shares the visible name anchor, moves with its player and clears the previous line',()=>{
 const {chat,player,draw,group}=rig();
 const p=player('街坊',0,-4,9);
 draw(100);assert.equal(group.speech,undefined);
 chat.receive({id:p.id,until:10100,text:'等我一哈！'});
 draw(120);
 const first=group.speech,before=first.style.transform;
 assert.equal(first.hidden,false);assert.match(before,/translate\(/);
 assert.equal(first.style.transform.split(',')[0],p.label.style.transform.split(',')[0]);
 p.x=4;draw(470);assert.notEqual(first.style.transform,before);
 chat.receive({id:p.id,until:11020,text:'来了！'});draw(1020);
 assert.equal(first.removed,true);assert.equal(group.speech.textContent,'来了！');
 p.z=60;draw(1100);assert.equal(group.speech.hidden,true);
 p.z=15;draw(3250);assert.equal(group.speech.hidden,false);
 draw(11020);assert.equal(group.speech.removed,true)
});
test('red name lasts until the last server-confirmed contact + 30s, including slot zero and reconnect',()=>{
 const {tags,ctx,player,draw,group}=rig();
 const a=player('甲',0,-6),b=player('乙',1,6);
 draw(100);assert.equal(group.self.dataset.side,'self');assert.equal(a.label.dataset.side,'peer');
 tags.contact({t:'field.hurt',by:0,amount:16,rivalUntil:30100});
 draw(110);assert.equal(a.label.dataset.side,'hostile');assert.equal(b.label.dataset.side,'peer');
 tags.contact({t:'field.hit',id:'甲',amount:9,rivalUntil:44100});
 tags.contact({t:'field.hurt',by:0,amount:2,rivalUntil:31300});
 tags.contact({t:'field.hurt',by:1,amount:0,rivalUntil:49000});
 tags.contact({t:'field.hit',unit:1,amount:6});
 draw(30101);assert.equal(a.label.dataset.side,'hostile');assert.equal(b.label.dataset.side,'peer');
 const c=player('丙',0,-6);
 draw(30102);assert.equal(c.label.dataset.side,'peer');
 tags.reset();assert.ok(group.self.removed);ctx.me.name='新账号';
 ctx.bySlot.set(3,a);c.x=-9;draw(30103);
 assert.equal(group.self.textContent,'新账号');assert.equal(a.label.dataset.side,'peer');
 tags.contact({t:'field.init',opponents:[['甲',44100]]});
 draw(44099);assert.equal(a.label.dataset.side,'hostile');
 draw(44100);assert.equal(a.label.dataset.side,'peer')
});
test('street players remain visible through walls and beyond model streaming range',()=>{
 const r=rig(),{ctx,player,draw,group}=r;
 const near=player('可见',0,5),far=player('太远',1,-12,1205),seat=player('座位',2,11,918),dead=player('倒下',3,10),rear=player('后面',4,-9,-7);
 seat.ride={seat:1};dead.hp=0;
 draw(100);assert.equal(r.casts,1);
 assert.ok(!group.self.hidden&&!near.label.hidden);
 assert.ok(!seat.label.hidden);
 for(const p of [far,dead,rear])assert.ok(p.label.hidden);
 draw(150);assert.equal(r.casts,1);
 ctx.modeCam=0;r.cover(true);draw(201);
 assert.ok(group.self.hidden&&!near.label.hidden&&!seat.label.hidden);
 r.cover(false);ctx.modeCam=1;ctx.player.z=1;near.x=6;draw(202);
 assert.ok(group.self.hidden&&!near.label.hidden);
 ctx.player.z=4;ctx.vehicle={};draw(420);assert.ok(group.self.hidden);
 ctx.vehicle=null;ctx.me.ride={seat:0};draw(600);assert.ok(group.self.hidden);
 ctx.me.ride=null;draw(900);assert.ok(!group.self.hidden)
});
test('thirty occupants get bounded ray checks and prioritise opponents over overlapping bystanders',()=>{
 const r=rig(),{tags,ctx,player,draw}=r;
 const others=Array.from({length:29},(_,i)=>player('街坊'+i,i,-5,6+i));
 tags.contact({t:'field.hit',amount:10,id:others[20].id,rivalUntil:30100});
 for(let i=0;i<60;i++)draw(100+i*1000/60);
 const visible=others.filter(p=>!p.label.hidden);
 assert.ok(visible.length<=5&&visible.includes(others[20]));
 assert.ok(r.casts<=304);
 ctx.innerWidth=393;ctx.innerHeight=852;draw(1200);
 assert.equal(others[20].label.dataset.side,'hostile');assert.equal(others[20].label.translate,false)
});

test('delivery marker holds its bearing at every heading, zoom and map edge',()=>{
 const hud=runInNewContext(readFileSync(new URL('../src/ui/hud/street.js',import.meta.url),'utf8')+';StreetHud',{...Object.fromEntries(['atan2','cos','sin','hypot'].map(k=>[k,Math[k]])),$:()=>({})});
 for(const a of [0,-1.4,.84,Math.PI/2,Math.PI])for(const scale of [.64,.82,1.09,1.32,2.07]){
   for(const d of [0,24,530,2900])for(const b of [0,1,2,3,4,5]){
     const q=hud.marker({x:4+d*Math.cos(b),z:7+d*Math.sin(b)},4,7,a,scale);
     const r=Math.min(140,d*scale);
     assert.ok(Math.abs(q.u-r*Math.cos(b-a))<1e-8);
     assert.ok(Math.abs(q.v-r*Math.sin(b-a))<1e-8);
     if(r<140)assert.equal(q.angle,null);
     else assert.ok(Math.cos(q.angle-b+a)>.999999)
   }
 }
});

test('a marked friend owns one label and clears the returning desk prompt',()=>{
 const {ctx,player,draw,group}=rig();
 const a=player('同伴',0,0,22),b=player('路人',1,0,22);
 ctx.tracking=a.id;draw(10);
 assert.match(a.label.textContent,/本人 · 同伴 18 m/);
 assert.ok(!a.label.hidden&&a.label.style.transform!==b.label.style.transform);
 const prompt={hidden:false,textContent:'开工',getBoundingClientRect:()=>({left:590,width:260,top:230,bottom:285,height:55})};
 ctx.$=id=>id==='onNames'?group:prompt;draw(11);
 assert.equal(group.self.hidden,true);
 assert.ok(a.label.hidden||parseInt(a.label.style.transform.split(',')[1])<230);
 ctx.tracking='';draw(20);assert.equal(a.label.textContent,'同伴')
});
