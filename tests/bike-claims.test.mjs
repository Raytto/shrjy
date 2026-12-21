import test from 'node:test';
import assert from 'node:assert/strict';
import create from '../hosting/online/motor.mjs';

test('distinct adjacent rack bikes can be ridden concurrently, but stale/duplicate claims cannot',()=>{
 const players=new Map(),rows=new Map();
 let now=100000;
 const zone={get:id=>rows.get(id),take:id=>rows.delete(id),park:r=>rows.set(r[0],r)};
 const ctx={players,clock:()=>now,modules:{zone},notice(){},save(){},send(){},broadcast(){},pay(){throw Error('a shared bicycle should be free')},
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a})}};
 const motor=create(ctx);
 function rider(id){
   const p={id,cash:50,zones:1,started:true,x:0,y:0,z:0,a:0,hp:100,ride:null,data:{},seq:0};
   players.set(id,p);motor.join(p);return p
 }
 const [a,b,c,d,e]=Array.from('abcde',rider);
 function slot(id,x){
   const color=id==='cb.p0.1'?0x198eee:0xffbc13;
   rows.set(id,[id,x,0,0,0,15,color,100,100,0,0,0,0,0,0,0,0,0,0]);
   return {x,y:0,z:0,a:0,style:15,hp:100,street:id}
 }
 const first=slot('cb.p0.1',0),next=slot('cb.p0.2',.978),overlap=slot('cb.p0.3',.21),other=slot('cs.17',1.92);
 function act(p,t,obj={}){motor.handle(p,{t:'motor.'+t,seq:++p.seq,...obj})}
 act(a,'claim',first);assert.equal(a.ride?.id,first.street);assert.equal(rows.has(first.street),false);
 act(b,'claim',first);assert.equal(b.ride,null);
 act(c,'claim',overlap);assert.equal(c.ride,null);
 act(d,'claim',other);assert.equal(d.ride,null);
 act(e,'claim',next);assert.equal(e.ride?.id,next.street);assert.equal(rows.has(next.street),false);
 act(a,'exit',{id:first.street});act(e,'exit',{id:next.street});
 for(let i=0;i<10;i++){now+=100;motor.tick(.1,now)}
 assert.equal(rows.get(first.street)?.[6],0x198eee);
 assert.equal(rows.get(next.street)?.[6],0xffbc13);
 assert.equal(rows.size,4);
 for(const p of players.values()){assert.equal(p.ride,null);assert.equal(p.cash,50)}
});
