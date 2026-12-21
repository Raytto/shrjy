// Isolated hosted build with the normal loopback server and an inspection
// bridge. Initial position, weather and a car already owned by this temporary
// account are fixtures. Interactions come through the usual input listeners.
// Run this file directly so inspectedRoom can inject guide into the test build.
import {inspectedRoom} from './homes-hosted.mjs';
import {touchVisit} from './touch-visit.mjs';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

function guide(){
 const q=id=>StreetPlay.site(id);
 const totals=[],frames=[];
 let elapsed=0,last=0;
 for(const name of ['tick','draw','paint']){
   const fn=StreetPlay[name];
   StreetPlay[name]=(...a)=>{
     const now=performance.now();
     const result=fn(...a);elapsed+=performance.now()-now;
     return result
   }
 }
 function measure(now){
   if(last&&guard&&player&&StreetPlay.active()){
     totals.push(elapsed);frames.push(now-last)
   }
   last=now;elapsed=0;requestAnimationFrame(measure)
 }
 requestAnimationFrame(measure);
 const meter=l=>{
   const sorted=[...l].sort((a,b)=>a-b);
   return [sorted.length,...[.5,.95,.99,1].map(p=>Math.round((sorted[Math.ceil(p*sorted.length)-1]||0)*100)/100)]
 };
 function promptKey(button,action){
   if(!button||button.hidden||!button.offsetHeight||!SceneKeys.enabled())return '';
   const label=button.firstElementChild,code=label.textContent;
   return !label.hidden&&/^[EFRTG]$/.test(code)&&SceneKeys.label(action)===code?code:''
 }
 const v=window.outing={
   stats:()=>({cpu:meter(totals),interval:meter(frames)}),
   at:id=>Online.connected&&Online.active&&StreetPlay.inspect().selected?.id===id&&
     !$('streetPlay').hidden&&!!$('streetPlay').innerText,
   can:()=>StreetKick.near()?.id===q('tin').tins[0].id,
   mark:id=>{
     const a=q(id),node=$('streetPlay');
     return {id,place:[player.x,player.y,player.z],mode:touchUI?'touch':'keys',
       hud:node&&!node.hidden?node.innerText:'',voice:CityLife.inspect().voice?.text||'',
       hours:inGameTime(),connected:Online.connected,gl:renderer.getContext().getError(),
       state:[a.depth,a.dam,a.bay,a.stranded,a.relay,a.wet,a.defends,a.stack?.length,a.line,
         a.high,a.count,a.mouth,a.eyes,a.car?.style,a.departed,a.revised].map(t=>t??null)}
   },
   angle:p=>{player.p=p;return true},
   face:a=>{player.a=a;return true},
   rain:i=>{BasinRain.choose(i);return true},
   site:q,done:true,
   down:(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',
     {code:'Key'+code,key:code.toLowerCase(),bubbles:true,cancelable:true})),
   kick:()=>{
     const physical=promptKey($('streetKick'),'kick');
     if(!physical||!v.can())return false;
     v.down(physical,true);v.down(physical,false);return true
   },
   hold:(code,duration)=>{
     const action=code.toLowerCase();
     if(!v.done||!StreetPlay.active(action))return false;
     const from=sim,button=$('streetPlay')?.querySelector('[data-action="'+action+'"]');
     if(!button||button.hidden)return false;
     // Read the painted binding once. Keep that same physical key through
     // release even when the other action disappears during the hold.
     const physical=touchUI?'':promptKey(button,'play-'+action);
     if(!touchUI&&!physical)return false;
     if(touchUI){
       const r=button.getBoundingClientRect();
       const visible=button.offsetHeight>=41&&r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&
         r.right<=innerWidth&&document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)?.closest('button')===button;
       if(!visible)return false
     }
     const emit=pressed=>touchUI?
       button.dispatchEvent(new PointerEvent(pressed?'pointerdown':'pointerup',
         {pointerId:11,pointerType:'touch',cancelable:true,bubbles:true})):v.down(physical,pressed);
     v.done=false;
     emit(true);
     function end(){
       if(sim-from<duration){requestAnimationFrame(end);return}
       emit(false);v.done=true
     }
     requestAnimationFrame(end);return true
   }
 };
}
await inspectedRoom(import.meta.url,guide);
export default async function fixture({srv,origin,auth,sms,work,launch,wait,snap,until,at,click,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const touch=process.env.SHRJY_PLAY_TOUCH==='1';
 const begin=touch?touchVisit({srv,auth,until,at,click,wait},3):auth(3);
 const {ctx}=srv.r,{motor,kick}=ctx.modules,enter=motor.join,onKick=kick.handle,tins=[];
 kick.handle=(p,m)=>{
   if(m.id==='city/curb-side-930000000001'&&m.body)tins.push([m.t,m.rev,...m.body.slice(0,6)]);
   return onKick(p,m)
 };
 const positions=[],stop={x:-868.16,y:0,z:3291.4,a:-.91824};
 const points={
   plane:[-128.84,8.26,208.72,Math.PI/2],
   drain:[-375.31,.034,15.81,.11],
   stalk:[-374.70,.034,10.16,1.54],
   ink:[67.36,.034,-2461.15,0],
   stack:[-1768.62,.05,-2756.07,0],
   kite:[-642.9,.04,-4498.34,-.76],
   tin:[-90.74,.04,84.8,Math.PI/2],
   saddle:[-845.593,.034,-2683.815,-.311],
   tail:[stop.x-Math.sin(stop.a)*3.54,.034,stop.z+Math.cos(stop.a)*3.54,stop.a],
   after:[-374.70,.034,10.16,1.54]
 };
 motor.join=p=>{
   p.data.motor={garage:{35:{hp:100,fuel:100,color:0xfbfcfa}}};
   enter(p);p.nextSpawn=ctx.clock()+122000
 };
 const [serve]=srv.http.listeners('request');
 srv.http.removeListener('request',serve);
 const fixture=(req,res)=>{
   const name=req.url.match(/^\/test-park\/([a-z]+)$/)?.[1];
   if(!name||!Object.hasOwn(points,name))return serve(req,res);
   const [p]=ctx.players.values();
   const pose={name,cash:p?.cash,bag:p?.data.field.kit.rev,at:[p?.x,p?.y,p?.z]};
   const ok=p&&ctx.teleport(p,...points[name]);
   if(ok&&name==='tail'){
     pose.owned=!!p.data.motor?.garage?.[35];
     motor.handle(p,{t:'motor.deliver',seq:1,style:35,...stop});
     pose.delivered=p.cash
   }
   positions.push(pose);
   res.writeHead(ok?200:400,{'Cache-Control':'no-store'});res.end(ok?name:'failed')
 };
 srv.http.on('request',fixture);
 const move=(name,pitch=-.47,select=name)=>[
   '(()=>{window.arrived="";fetch("/test-park/'+name+'").then(s=>s.text()).then(s=>window.arrived=s);return true})()',
   until('window.arrived==="'+name+'"'),wait(520),'outing.angle('+pitch+')',
   ...(select?[until('outing.at("'+select+'")')]:[])
 ];
 const tap=(code,t=.053)=>[until('outing.hold("'+code+'",'+t+')'),until('outing.done'),wait(170)];
 const condition=(id,check)=>until('outing.site("'+id+'").'+check);
 const log=(id,tag=id)=>['outing.mark("'+id+'")',snap(tag)];
 const steps=[
   ...begin.filter(s=>!s.startsWith(':grab ')),
   'outing.rain(1)',...move('ink',-.62),
   ...tap('E',.82),condition('ink','ink>.62'),...tap('F'),condition('ink','relay>0'),...log('ink'),
   ...move('stack',-.66),...tap('E'),...tap('F'),...tap('E',.86),condition('stack','stack.length===2'),...log('stack'),
   ...move('kite'),...tap('E'),'outing.face(Math.PI/2)','outing.down("W",true)',condition('kite','flight'),
   wait(220),'outing.down("W",false)','outing.face(-1.47)','outing.angle(.59)',
   ...tap('F',2.28),condition('kite','k.y>6'),...log('kite'),
   ...move('stalk',-.37),...tap('F'),...tap('F'),...tap('E',.76),condition('stalk','defends===1'),...log('stalk'),
   ...tap('E',1.54),condition('stalk','offered'),...tap('E'),condition('stalk','offered===false'),
   ...tap('F',.92),condition('stalk','playing===false'),
   ...move('plane',-.51),...tap('F'),wait(670),...tap('E'),wait(5570),...tap('F'),wait(640),...tap('E'),
   condition('plane','finalCopy'),...log('plane'),
   ...move('drain',-.66,null),'outing.rain(2)',wait(730),'outing.rain(1)',until('outing.at("drain")'),
   ...tap('F'),condition('drain','revised'),condition('plane','finalCopy===false'),
   ...tap('E'),...tap('E'),...tap('E'),condition('drain','stranded'),...log('drain','sea'),
   ...tap('F'),condition('drain','caught&&!outing.site("drain").stranded'),...log('drain','boat'),
   ...move('saddle',-.53,'saddle0'),...tap('F',.103),condition('saddle0','wet===0'),...log('saddle0'),
   ...move('tin',-.54,null),until('outing.can()'),
   ...(touch?[until(at('#streetKick:not([hidden])')),click('#streetKick')]:[until('outing.kick()')]),
   condition('tin','count>=1'),...log('tin'),wait(1090),
   ...move('tail',-.221),...tap('F'),condition('tail','eyes'),wait(735),
   ...tap('E',.14),condition('tail','mouth===1'),wait(685),...log('tail','car'),
   ...tap('F'),condition('tail','mouth===0'),wait(682),...tap('E',.78),
   condition('tail','mouth===2'),...log('tail','survivor'),
   ...move('after',-.36,'stalk'),'outing.stats()',faults,...exit
 ];
 try{
   const result=await launch('outings',steps,...(touch?[852,393]:[1216,684]));
   const stats=result.split(/\r?\n/).find(l=>l.startsWith('{')&&l.includes('"interval"'));
   assert(stats);writeFileSync(join(work,'perf.json'),stats);console.log('Timing',stats);
   const rows=result.split(/\r?\n/).filter(l=>l.startsWith('{')&&l.includes('"connected"')).map(l=>JSON.parse(l));
   writeFileSync(join(work,'visits.json'),JSON.stringify(rows,null,2));
   assert.equal(rows.length,11);
   assert(rows.every(r=>r.connected&&r.gl===0&&r.mode===(touch?'touch':'keys')));
   assert.equal(positions.length,Object.keys(points).length);
   assert.equal(new Set(positions.slice(0,-1).map(r=>r.cash)).size,1,'all free');
   assert.equal(new Set(positions.map(r=>r.bag)).size,1,'same kit');
   assert.equal(positions.at(-2).cash-positions.at(-2).delivered,28,'ordinary van delivery only');
   assert.equal(positions.at(-1).cash,positions.at(-2).delivered,'drawing is free');
   assert(tins.some(([t,,x])=>t==='kick.hit'&&x<-89));
   assert(tins.some(([t,,x])=>t==='kick.frame'&&x>-87.2),'can crossed D3 seat');
   assert(tins.some(([t,,x,,,vx])=>t==='kick.frame'&&x<-88&&vx<0),'returned via regular room frame');
   assert.equal(srv.r.players.size,0);assert.equal(sms.sent,1);
   console.log('PASS interactive loopback walk',rows.length,touch);
 }finally{
   srv.http.removeListener('request',fixture);srv.http.on('request',serve);motor.join=enter;kick.handle=onKick;
   writeFileSync(join(work,'tin-frames.json'),JSON.stringify(tins));
   writeFileSync(join(work,'positions.json'),JSON.stringify(positions,null,2))
 }
}
