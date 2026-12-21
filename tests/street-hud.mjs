import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
// Browser-only observations. The isolated room places real clients on the
// road in the report and behind a group of buildings, without altering HUD.
export default async function({srv,work,auth,launch,snap,at,click,key,sheet,until,wait,exit}){
 const {players,ctx}=srv.r,events=[],seen=new Map();
 let a,b,shown=false,started=0,maxY=0,hopper=false;
 const x=1322.13,z=-2338.19;
 function identify(){
   const group=[...players.values()];
   a=group.find(p=>p.name==='街坊1');b=group.find(p=>p.name==='街坊2');
   return a?.started&&b?.started
 }
 const watch=setInterval(()=>{
   if(!started&&identify()){
     started=Date.now();a.nextSpawn=b.nextSpawn=Infinity;
     ctx.teleport(a,x,.08,z+10,1.44);ctx.teleport(b,x+657,.08,z+76,0)
   }
   if(!started)return;
   if(hopper)maxY=Math.max(maxY,a.y);
   ctx.modules.zone.nearbyCars(x,z,180,row=>{
     const [id,u,,v]=row;
     if(Math.hypot(u-x,v-z)>180)return;
     let q=seen.get(id);
     if(!q){q=[u,v,0];seen.set(id,q)}
     q[2]=Math.max(q[2],Math.hypot(q[0]-u,q[1]-v))
   })
 },80);
 srv.http.prependListener('request',req=>{
   if(!started||!req.url.startsWith('/?hud-'))return;
   switch(req.url){
     case '/?hud-near':ctx.teleport(b,x+22,.1,z+8,0);hopper=true;break;
     case '/?hud-job':hopper=false;ctx.teleport(a,-165.18,.08,191.83,1.57);ctx.teleport(b,-139,.08,215,0);break;
     case '/?hud-done':ctx.notice(b,'演练完成');shown=true;break
   }
   events.push([req.url,Date.now()-started])
 });
 const escape=key('P').replace('KeyP','Escape'),space=key('P').replace('KeyP','Space');
 const op=n=>'void fetch("/?hud-'+n+'")';
 const peer=at('#onNames span[data-side=peer]:not([hidden])');
 const vis=s=>at(s)+'&&!'+at(s)+'.hidden';
 const verify=s=>'(()=>{const n='+at(s)+',r=n.getBoundingClientRect();return !!n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))?"tap allowed":"blocked HUD"})()';
 const view='(()=>{const n='+peer+';return [n.textContent,getComputedStyle(n).fontSize]})()';
 const draw='(()=>{const P=CanvasRenderingContext2D.prototype,f=P.fillText;window.hudLabels=[];P.fillText=function(...a){if(this.canvas.id==="atlasCanvas"&&/街坊2|取件|送件/.test(String(a[0])))hudLabels.push(String(a[0]));return f.apply(this,a)};return true})()';
 const check='(()=>{const n=document.querySelector("#map"),g=n.getContext("2d"),p=g.getImageData(0,0,348,348).data;let peer=0,edge=0;for(let i=0;i<p.length;i+=4){if(p[i]===121&&p[i+1]===203&&p[i+2]===255)peer++;if(p[i]===255&&p[i+1]===210&&p[i+2]===88&&Math.hypot(i/4%348-174,Math.floor(i/1392)-174)>128)edge++}return {peer,edge}})()';
 try{
   const [log]=await Promise.all([launch('local',[
     ...auth(1),wait(2800),at('#onNames')+'.outerHTML.slice(0,450)',snap('before-facing'),until(peer+'&&parseFloat(getComputedStyle('+peer+').fontSize)>=18'),wait(980),view,snap('far-driver'),
     op('near'),until(peer+'&&parseFloat(getComputedStyle('+peer+').fontSize)<16'),view,
     key('Z'),space,wait(86),space.replace('keydown','keyup'),space,wait(1640),space.replace('keydown','keyup'),wait(1450),check,snap('traffic-bridge'),
     escape,until(at('.quickCursor .pausePanel')),verify('#onMobile'),verify('#atlasQuick'),snap('esc-card'),
     click('#onMobile'),until(at('#onContent')),wait(530),snap('phone-from-esc'),click('#onHang'),wait(600),
     '(!document.pointerLockElement&&!document.querySelector(".quickCursor")&&document.querySelector("#sheet").hidden)?"cursor kept":"cursor lost"',
     op('job'),wait(1500),click('#onMobile'),until(at('[data-app="work"]')),click('[data-app="work"]'),click('[data-app="jobs"]'),until(at('[data-field="job-5"]')),
     click('[data-field="job-5"]'),until(vis('#streetTask')),wait(1250),at('#streetTask')+'.innerText',check,snap('wayfinding'),draw,
     verify('#atlasQuick'),click('#atlasQuick'),until(at('#atlasCanvas')),wait(850),'Array.from(new Set(hudLabels))',snap('friend-on-map'),
     escape,until(vis('#streetTask')),verify('#streetTask'),click('#streetTask'),until(at('#atlasCanvas')),wait(600),'Array.from(new Set(hudLabels))',snap('job-on-map'),
     escape,wait(450),op('done'),wait(400),...exit
   ],1550,900),launch('remote',[...auth(2),'window.beginObserve=Date.now()',...Array.from({length:4},(_,i)=>until(at('#onToasts')+'.textContent.includes("演练完成")||Date.now()-window.beginObserve>'+((i+1)*12000))),...exit],960,630)]);
   assert.doesNotMatch(log,/blocked HUD|cursor lost/);
   assert.match(log,/街坊2.*19px/);assert.match(log,/街坊2.*14px/);
   assert.match(log,/"peer":[1-9]/);assert.match(log,/"edge":[1-9]/);
   assert.match(log,/取件/);assert.ok(shown);
   assert.ok([...seen.values()].filter(q=>q[2]>1).length>=2,'moving traffic '+seen.size);
   assert.ok(maxY>1&&maxY<3.9,'jump height '+maxY);
 }finally{
   clearInterval(watch);writeFileSync(join(work,'hud.json'),JSON.stringify({events,maxY,positions:[a,b].map(o=>o&&[o.x,o.y,o.z,o.a]),traffic:[...seen]}))
 }
}
