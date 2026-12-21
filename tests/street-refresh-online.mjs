// SHRJY_FIXTURE=tests/street-refresh-online.mjs node tests/online-game.mjs custom
// Requires the current tools/film/previewHost.cs compiled with ONLINE_QA.
// The existing isolated loopback runner provides SQLite and a fake SMS adapter.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import buildings from '../hosting/online/rubble-map.mjs';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,faults,exit}){
 const ctx=srv.r.ctx;
 // Exact green slatted D4 1F seat from westhall.js. Use a real room warp
 // for setup only. The game itself resolves the station and all interactions.
 const [cx,cz,,,,,,,co,si]=buildings[2];
 // westhall.js uses the building's unrounded centre. rubble-map.mjs stores
 // rounded metres, so apply D4's measured .4/.2 m offset to the aisle.
 const u=-23.916+.4+.24,v=10.917+.2-.211-1.71;
 const start=[cx+u*co+v*si,.082,cz+v*co-u*si,Math.atan2(-.24,-1.71)+.116+Math.atan2(si,co)];
 let entered=null;
 const stage=setInterval(()=>{
   for(const p of ctx.players.values()){
     if(entered||!p.started||p.reading||p.hidden||p.disconnected||ctx.clock()-p.started<680)continue;
     if(ctx.teleport(p,...start))entered=p
   }
 },60);
 const inspect=`(()=>{
   const get=id=>document.getElementById(id),shown=e=>!!e&&!!e.getClientRects().length;
   const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.right,r.bottom].map(n=>Math.round(n))};
   const keys=['atlasQuick','streetLocation','streetPlace','streetGeo','streetAction','waveBadge','mobTalk',
     'mobBoard','onMobile','armory','heroTray','fireTouch','stick','belt','menu','camToggle','onWalletHud','promptBar','leisureCard'];
   const boxes=Object.fromEntries(keys.filter(k=>shown(get(k))).map(k=>[k,rect(get(k))]));
   const text=id=>shown(get(id))?get(id).innerText.trim():'';
   const mobile=get('hud').classList.contains('touch'),overlap=[];
   for(const id of [...(mobile?['atlasQuick']:['streetLocation']),'streetAction']){
     const a=boxes[id];if(!a)continue;
     for(const [k,b] of Object.entries(boxes)){
       if(k===id||['streetPlace','streetGeo'].includes(k))continue;
       if(Math.min(a[2],b[2])-Math.max(a[0],b[0])>2&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>2)overlap.push([id,k])
     }
   }
   return {streetAudit:true,size:[innerWidth,innerHeight],mobile,en:window.parkLanguage.en,boxes,overlap,
     place:text('streetPlace'),geo:text('streetGeo'),verb:text('streetVerb'),prompt:text('promptBar'),thumb:text('mobTalk')}
 })()`.replace(/\s+/g,' ');
 const evidence=name=>[wait(280),inspect,snap(name),faults];
 const pan=`(()=>{
   const canvas=document.getElementById('world');
   for(const [event,y] of [['pointerdown',238],['pointermove',307],['pointerup',307]]){
     canvas.dispatchEvent(new PointerEvent(event,{pointerId:19,pointerType:'touch',button:0,clientX:435,clientY:y,bubbles:true,cancelable:true}))
   }
   return true
 })()`.replace(/\s+/g,' ');
 function activate(id){
   return `(()=>{
     const b=document.getElementById('${id}'),r=b.getBoundingClientRect();
     for(const [u,v] of [[.5,.5],[.2,.5],[.8,.5],[.5,.2],[.5,.8]]){
       const target=document.elementFromPoint(r.x+u*r.width,r.y+v*r.height);
       if(!b.contains(target))throw Error('blocked ${id} '+target?.id)
     }
     b.click();return true
   })()`.replace(/\s+/g,' ')
 }
 const visible=id=>until(at('#'+id)+'?.getClientRects().length');
 try{
   const log=await launch('street',[
     // Let the host-only "click to lock your mouse" message time out.
     ...auth(3),visible('streetAction'),until(at('#streetVerb')+'.textContent==="坐下"'),wait(4100),...evidence('01-d4-desktop'),
     ':viewport 867 585',wait(240),pan,until(at('#hud')+'.classList.contains("touch")'),visible('streetAction'),
     ...evidence('02-d4-touch'),activate('streetAction'),visible('leisureCard'),...evidence('03-seated'),
     activate('mobTalk'),visible('streetAction'),...evidence('04-standing'),
     'window.parkLanguage.set(true)',...evidence('05-touch-en'),
     ':viewport 393 852',wait(310),visible('streetAction'),...evidence('06-portrait-en'),
     activate('streetAction'),visible('leisureCard'),...evidence('07-portrait-seated'),activate('mobTalk'),visible('streetAction'),
     'window.parkLanguage.set(false)',':viewport 1600 900',wait(380),...exit
   ],1600,900);
   const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"streetAudit":true')).map(s=>JSON.parse(s));
   writeFileSync(join(work,'street.json'),JSON.stringify({start,rows},null,2));
   assert.equal(rows.length,7);
   assert.ok(entered);assert.equal(entered.cash,50);
   assert.match(rows[0].place,/软件园 D4.*1F/);
   const expected='≈ '+(30.5425-start[2]/109600).toFixed(4)+'°N '+(104.073+start[0]/95540).toFixed(4)+'°E';
   assert.equal(rows[0].geo.replace(/\s+/g,' '),expected);
   for(const [i,r] of rows.entries()){
     assert.equal(r.mobile,i!==0);assert.ok(!r.boxes.waveBadge);
     assert.deepEqual(r.overlap,[]);
     assert.deepEqual(r.size,i===0?[1600,900]:i>=5?[393,852]:[867,585]);
     if(i>0){
       assert.equal(r.place,'');assert.equal(r.geo,'');
       assert.ok(r.boxes.atlasQuick[0]<42&&r.boxes.atlasQuick[1]<42)
     }
     if(i===2||i===6){assert.ok(r.boxes.leisureCard);assert.equal(r.verb,'');continue}
     assert.equal(r.prompt,'');
     if(r.en)assert.match(r.verb,/sit/i);else assert.equal(r.verb,'坐下')
   }
   assert.equal(rows[2].thumb,'起身');assert.equal(ctx.players.size,0)
 }finally{clearInterval(stage)}
}
