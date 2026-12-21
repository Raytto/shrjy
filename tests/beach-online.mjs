// WebView2 + real loopback room, unmodified client. Both humans join
// through the normal E key. One runs from the published target, one waits.
import {beachRules} from '../hosting/online/beach-rules.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
function observe(runner){
 if(location.hostname!=='127.0.0.1')throw Error('QA only');
 const q=window.sandTest={i:-1,real:0,bot:0,pts:[],contacts:0,rings:0,volley:0,move:0,max:0,done:false};
 const keys=new Set(),push=(k,d)=>{
   if(keys.has(k)===d)return;
   if(d)keys.add(k);else keys.delete(k);
   window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:'Key'+k,key:k.toLowerCase(),cancelable:true,bubbles:true}))
 };
 function steer(x=0,y=0){
   push('D',x>.39);push('A',x<-.39);push('W',y>.39);push('S',y<-.39)
 }
 let last=-1;
 window.WebSocket=class extends window.WebSocket{
   constructor(...args){
     super(...args);
     this.addEventListener('message',ev=>{
       if(typeof ev.data!=='string'||!ev.data.startsWith('{"t":"beach.'))return;
       const {t,s,i,why}=JSON.parse(ev.data);
       if(t==='beach.exit'){steer();q.done=true;q.why=why;return}
       if(t==='beach.joined')q.i=i;
       if(q.i<0)return;
       const a=s.team[q.i],b=s.ball,sign=q.i<2?1:-1;
       q.real=s.team.filter(p=>p.id!=null).length;q.bot=4-q.real;
       q.max=Math.max(q.max,s.rally);
       if(s.seq!==last){
         if(s.phase==='rally'){
           q.contacts++;
           if(s.last===q.i&&s.rally>1)q.volley++
         }
         if(s.phase==='point'||s.phase==='finish')q.pts.push(s.pts);
         last=s.seq
       }
       q.point=s.pts[0]+s.pts[1];
       q.show=!!(b&&b.to===(q.i>>1)&&b.t>=b.apex&&b.t<b.contact);
       if(q.show)q.rings++;
       if(runner)steer(sign*((q.show?b.u:-1.8)-a.u),sign*(a.v-(q.show?b.v:sign*4.19)));
       if(s.win>=0){q.winner=s.win;steer()}
     })
   }
   send(d){
     if(typeof d==='string'&&d.startsWith('{"t":"beach.move"'))q.move++;
     return super.send(d)
   }
 };
 return true
}
export default async function run({srv,work,launch,auth,wait,key,snap,until,exit}){
 const {ctx}=srv.r,r=beachRules(),motor=ctx.modules.motor,old=motor.join;
 motor.join=p=>{
    old(p);p.nextSpawn=ctx.clock()+210000;
    const w=r.world(0,p.name==='街坊1'?-.62:.62,7.64);
    assert.ok(ctx.teleport(p,w.x,0,w.z,.29887))
 };
 const bot=i=>launch('bv-'+i,[
   '('+observe.toString().replace(/\r?\n/g,' ')+')('+(i===1)+')',
   ...auth(i),wait(i===1?260:620),key('E'),wait(600),'window.sandTest',
   until('sandTest.real===2'),snap('doubles-'+i),wait(7600),'window.sandTest',
   snap('rally-'+i),...Array.from({length:10},(_,n)=>until('sandTest.done||sandTest.point>='+Math.min(n+1,7)+'||sandTest.contacts>='+(n+1)*5)),
   ...Array.from({length:12},(_,n)=>until('sandTest.done||sandTest.point>='+(8+n)+'||sandTest.contacts>='+(n+11)*5)),
   until('sandTest.done'),wait(360),'window.sandTest',...exit
 ],i===1?1200:844,i===1?670:390);
 const logs=await Promise.all([bot(1),bot(2)]);
 const states=logs.map(log=>log.split(/\r?\n/).filter(l=>l.startsWith('{')&&l.includes('"volley":')).map(JSON.parse).at(-1));
 writeFileSync(join(work,'beach.json'),JSON.stringify(states,null,2));
 const [a,b]=states;
 for(const row of states){
    assert.ok(row.done&&row.why==='end'&&row.move>10&&row.max>=2&&row.rings>2);
    assert.ok(row.pts.length>=7&&row.pts.length<=21)
 }
 assert.ok(a.i!==b.i&&a.volley>=1);assert.deepEqual(a.pts,b.pts);
 assert.equal(a.winner,b.winner);
 assert.equal(srv.r.players.size,0);
 console.log('BEACH ROOM PASS',a.pts.at(-1),a.max,a.volley,b.volley)
}
