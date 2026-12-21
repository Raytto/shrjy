// Optional targeted branch of tests/rubble-online.mjs. The sandbox room
// keeps its existing sockets, ammo, repair timer and packet handlers.
import assert from 'node:assert/strict';
export const stages=['d4','glazing','side','volume','retail','ward','workshop'];
export function legacyRounds({users,states,server,field,trace,tell,send,each,advance,stop}){
 let i=0;
 const next=()=>each('legacyFrame',{kind:stages[i]});
 const fix=()=>{advance();each('legacyRepair')};
 function handle(p,m){
   const kind=stages[i],row=states[kind]??={};
   function record(){
     assert.equal(m.kind,kind);assert.equal(m.gl,0);
     const pair=row[m.op]??={};
     assert(!pair[p.id]);pair[p.id]=m;
     return pair.a&&pair.b
   }
   if(m.op==='legacyFrame'){
     Object.assign(p,{x:m.x,y:m.y,z:m.z,started:true});
     if(!i){
       field.join(p);p.data.field.ammo.pulse=220;
       send(p,{t:'field.ammo',k:'pulse',left:220,ack:0})
     }
     assert(m.intact&&m.cast&&m.address>=0,kind+' no target '+JSON.stringify(m));
     if(record()){
       const {a,b}=row.legacyFrame;
       assert.equal(a.key,b.key);assert.equal(a.address,b.address);
       tell(users.get('a'),'legacyFire')
     }
   }else if(m.op==='legacyFire'){
     assert.equal(m.shots,1,kind+' fire');
     assert.equal(p.data.field.ammo.pulse,219-i,kind+' consumption');
     assert.equal(server.stats().pieces,1,kind+' rejected hit '+JSON.stringify(trace.slice(-2)).slice(0,230));
     assert(!trace.some(t=>t.t==='rubble.undo'),kind+' rollback');
     each('legacyCheck')
   }else if(m.op==='legacyCheck'||m.op==='legacyLate'){
     assert(!m.intact&&!m.cast&&m.cut!==null&&m.cells>0,kind+' no local hole '+JSON.stringify(m));
     assert.equal(m.key,row.legacyFrame.a.key);
     if(m.op==='legacyLate'){
       assert.equal(m.cut,row.legacyCheck.a.cut);
       assert.equal(m.cells,row.legacyCheck.a.cells);
       record();fix()
     }else if(record()){
       const {a,b}=row.legacyCheck;
       assert.equal(a.cut,b.cut);assert.equal(a.cells,b.cells);
       if(kind==='volume'||kind==='workshop')tell(users.get('b'),'legacyReturn',{kind});
       else fix()
     }
   }else if(m.op==='legacyReturn'){
     server.join(p);tell(p,'legacyLate')
   }else if(m.op==='legacyRepair'){
     assert(m.intact&&m.cast&&m.cells===0&&m.cut===null,kind+' not repaired '+JSON.stringify(m));
     assert.equal(m.address,row.legacyFrame.a.address);
     if(record()){
       assert.deepEqual(server.stats(),{sites:0,pieces:0});
       console.log('Restored',kind,m.key,row.legacyCheck.a.cut);
       if(++i===stages.length)stop();else next()
     }
   }
 }
 return {handle,next}
}

// Injected directly into the shipped client closure, never into live rooms.
export function legacyClient(id,setView){
 let aim,scene;
 function frame(kind,reset=false){
   if(!aim||reset){
     equip('pulse');FieldNet.join();
     HospitalNet.set(AvenueServices.doors);
     const menu=soloMotorMenu();
     WorkshopFront.configure(menu.stops.map(([kind,name,x,z,a,ref,bay],id)=>{
       const s={kind,name,x,z,a,ref,bay,id};
       if(kind==='shop'||kind==='wash')s.front=menu.front(s);
       return s
     }));
     if(id==='b')adjustBudget(1,'legacy-low',true)
   }
   const b=kind==='d4'?houses[2]:kind==='glazing'?houses[0]:kind==='side'?houses[1794]:
     kind==='volume'?houses.find(b=>b.kind==='clinic'):kind==='retail'?houses[562]:
     kind==='ward'?houses.find(b=>b.ward===1):houses.find(b=>b.shopBay===0);
   scene=kind;aim=null;CDRoads.update(b.x,b.z,5);
   const all=b.all.filter(o=>!o.interior&&!o.openingParent);
   for(const [i,o] of all.entries()){
     if(o.dead||!o.solid||o.fixture||!o.draw.length||o.footRails)continue;
     const row=o.draw[0],e=row.m.elements,w=hypot(e[0],e[2]),d=hypot(e[8],e[10]);
     if(kind==='glazing'){
       if(!row.film||o.draw.length<=1||o.draw.length>64||o.type!=='wall')continue
     }else if(kind==='retail'||kind==='ward'){
       if(o.type!=='floor'||kind==='retail'&&(!o.landmark||max(w,d)<3.22)||kind==='ward'&&o.l!==2)continue
     }else if(o.type!=='wall'||row.B!==stat||o.h<2)continue;
     if(kind==='d4'&&(o.draw.length!==1||w<3||d>.75))continue;
     if(kind==='side'&&(w>.8||d<4))continue;
     if(kind==='volume'&&(o.l!==1||w<10||d<10))continue;
     if(kind==='workshop'&&o.draw.length!==1)continue;
     const normal=kind==='side'?V(e[0],0,e[2]).normalize():o.type==='floor'?V(.035,1,.012).normalize():V(e[8],0,e[10]).normalize();
     const depth=(kind==='side'?w:o.type==='floor'?o.h:d)*.5;
     for(const side of [1,-1])for(const offset of [.19,-.18,.28,0]){
       const local=V(kind==='side'?0:offset,.11,kind==='side'||o.type==='floor'?offset:0);
       const center=local.applyMatrix4(row.m);
       const start=center.clone().addScaledVector(normal,(depth+2.22)*side);
       if(start.y<1.5)continue;
       const dir=normal.clone().multiplyScalar(-side);
       const q=scanRay(start,dir,2.53,true);
       if(q.o!==o||q.d<1.44)continue;
       const point={x:start.x,y:start.y-1.5,z:start.z};
       Object.assign(player,point);
       aim={o,b,start,dir,point,depth:q.d,key:'b'+houses.indexOf(b),code:65*i,n:b.all.length};
       setView(start,dir);return
     }
   }
   throw Error('legacy line of sight unavailable '+kind)
 }
 function read(){
   const {o,b,start,dir,point,depth,key,code,n}=aim,reg=RubbleNet;
   let cut=null;
   for(let i=0;i<=64;i++)if(reg.propBroken(key,code+i))cut=code+i;
   const cast=scanRay(start,dir,depth+.08,false).o===o;
   const address=65*b.all.filter(q=>!q.interior&&!q.openingParent).indexOf(o);
   return {kind:scene,key,address,cast,intact:!o.dead,cut,cells:b.all.slice(n).filter(q=>q.partial&&!q.dead).length,
      ...point,gl:renderer.getContext().getError()}
 }
 return {frame,read}
}
