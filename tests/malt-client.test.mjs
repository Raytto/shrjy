// A deterministic client clock for missing replies and teardown boundaries.
// Geometry, button placement and socket delivery use separate real fixtures.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {maltSites} from '../hosting/online/malt-sites.mjs';
const base=new URL('../src/',import.meta.url),{read}=sourceReader(base);
const src=read('core.js').split('const StreetStart=')[0]+'\n'+read('malt.js')+'\nMaltCandy';
const T=Function(readFileSync(new URL('../vendor/three.min.js',import.meta.url),'utf8')+';return T')();
const nop=()=>{};
function node(id){
 return {id,dataset:{},textContent:'',hidden:false,classList:{toggle:nop},childElementCount:0,
   append(a,b){this.firstElementChild=a;this.lastElementChild=b;this.childElementCount=2},
   setAttribute(k,v){this[k]=v},blur:nop,closest:nop}
}
function street(online=true){
 let clock=2000;
 const entries=[],requests=[],paints=[],events={},buttons=new Map();
 const me={id:71,hp:100,cash:25},site=maltSites().sites[0];
 const player={x:site.x+2*site.s,y:0,z:site.z+2*site.c,a:-site.dir*Math.PI/2,ground:true};
 const Online={active:online,me:online?me:null,connected:online,arena:false,solo:online?null:me,
   send:m=>!!requests.push(m),userInput:nop,money:n=>'¥'+n,position:nop,
   spendSolo(n,label){assert(!online);if(me.cash<n)return false;
     me.cash-=n;entries.push({n,label});return true}
 };
 const get=id=>buttons.get(id);
 const g={T,maltSites,player,Online,guard:{},document:{getElementById:get,createElement:node},
   performance:{now:()=>clock},addEventListener:(k,fn)=>events[k]=fn,
   window:{parkLanguage:{en:false},parkViewport:{blocked:false}},
   W:1280,H:720,canvas:{width:1280,height:720},renderer:{setRenderTarget:nop,clear:nop,
     render:stage=>paints.push(stage)},stat:{},scene:new T.Scene(),
   anchor:(b,type,x,y,z,w,h,d)=>({b,type,x,y,z,w,h,d}),form:nop,
   gate:'',paused:false,hudPause:false,director:null,viewer:null,vehicle:null,race:null,shootout:null,
   cool:0,touchUI:false,padActive:false,reflectDirty:false,Subway:{active:()=>false},Takeover:{active:()=>false},
   isPlacing:()=>false,civilianStreet:()=>true,stationClear:()=>true,currentAt:()=>({h:0}),
   bootSound:nop,viewCamera:nop,tone:nop,hiss:nop,tip:nop,
   openSheet(name,html){
     g.gate=name;g.paused=true;
     for(const a of html.matchAll(/id="(malt\w+)"/g))buttons.set(a[1],node(a[1]))
   },
   closeSheet(){g.gate='';g.paused=false;buttons.clear()}
 };
 const app=runInNewContext(src,g);
 app.build();
 function open(){assert(app.open(app.near()));assert.equal(g.gate,'malt')}
 function reply(request,kind,extra={}){
   app.receive({t:'malt.reply',site:request.site,req:request.req,kind,ticket:'abc',flavor:'red',cash:25,...extra})
 }
 function advance(dt=.02){clock+=dt*1000;app.step(dt)}
 return {g,app,get,open,reply,advance,requests,entries,paints,me,events,
   phase:()=>get('maltPlay')?.dataset.phase}
}
test('a delayed quote or checkout cannot retarget a later view or debit twice',()=>{
 const t=street();t.open();
 const q=t.requests[0];assert.equal(q.t,'malt.quote');
 t.reply(q,'quote',{site:q.site+1});assert.equal(t.phase(),'quote');
 t.reply(q,'quote');assert.equal(t.phase(),'choose');
 const button=t.get('maltRed');button.onclick();button.onclick();
 assert.equal(t.phase(),'pay');assert.equal(t.requests.length,2);
 const pay=t.requests[1];t.advance(6);
 assert.equal(t.phase(),'error');t.get('maltAgain').onclick();
 assert.equal(t.requests.length,3);assert.equal(t.requests[2].t,'malt.quote');
 t.reply(pay,'served',{cash:20});assert.equal(t.phase(),'quote');assert.equal(t.me.cash,25);
 t.reply(t.requests[2],'served',{cash:20});
 t.reply(t.requests[2],'served',{cash:15});
 assert.equal(t.me.cash,20);assert.equal(t.phase(),'mix');
 t.get('maltEat').onclick();
 for(let i=0;i<11;i++)t.advance(.1);
 assert.deepEqual(t.requests.map(m=>m.t),['malt.quote','malt.buy','malt.quote','malt.end']);
 assert.equal(t.g.gate,'');assert(!t.g.paused);assert(t.paints.every(s=>s.children.length===0))
});
test('a disconnect or forced view change releases the scene without sending an order to another account',()=>{
 const t=street();t.open();t.reply(t.requests[0],'quote');t.get('maltGreen').onclick();
 const order=t.requests[1];
 t.g.Online.connected=false;t.advance();assert(!t.app.active());assert.equal(t.g.gate,'');
 t.g.Online.connected=true;t.open();t.reply(order,'served',{cash:20});
 assert.equal(t.phase(),'quote');
 t.reply(t.requests[2],'served',{cash:20,flavor:'green'});
 t.g.Online.me={id:99,cash:350,hp:100};t.advance();
 assert.equal(t.g.Online.me.cash,350);assert(!t.app.active());
 assert(!t.requests.some(m=>m.t==='malt.end'));assert(t.paints.every(s=>s.children.length===0))
});
test('a broken or obstructed counter cannot charge even between two local frames',()=>{
 const t=street(false);
 for(const block of ['occluded','broken','away']){
   const p=t.app.near(),x=t.g.player.x;
   t.open();
   if(block==='broken')p.o.dead=true;
   if(block==='occluded')t.g.stationClear=()=>false;
   if(block==='away')t.g.player.x+=8;
   t.get('maltRed').onclick();assert.equal(t.me.cash,25);assert(!t.app.active());
   p.o.dead=false;t.g.stationClear=()=>true;t.g.player.x=x
 }
 assert.equal(t.entries.length,0)
});
test('two thumbs can hand off, blur cancels both, one solo purchase has no network traffic',()=>{
 const t=street(false);t.g.touchUI=true;t.open();
 const green=t.get('maltGreen');green.onclick();green.onclick();
 assert.deepEqual(t.entries,[{n:5,label:'搅搅糖'}]);
 const el=t.get('maltPlay'),left=t.get('maltTwist'),right=t.get('maltPull');
 const press=(n,button)=>el.onpointerdown({pointerId:n,pointerType:'touch',button:0,preventDefault:nop,
   target:{closest:s=>s==='button'?button:null}});
 press(10,left);press(11,right);assert.equal(right['aria-pressed'],'true');
 el.onpointerup({pointerId:11});assert.equal(left['aria-pressed'],'true');
 t.events.blur();t.advance();assert.equal(left['aria-pressed'],'false');
 t.g.window.parkLanguage.en=true;t.advance();assert.equal(t.get('maltName').textContent,'Pulled candy');
 t.g.gate='phone';t.app.step(.02);
 assert.equal(t.g.gate,'phone');assert(!t.app.active());assert.equal(t.requests.length,0)
});
