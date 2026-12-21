// Exercise the two secondary actions in isolation, including a compacted
// key list, a stale target and the non-keyboard alternatives. Native input
// through the full dispatcher is covered by stone-skip and bottle-play.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
const stones=read('gameplay/stone-game.js');
const flips=read('bottleflip.js')
  .replace('/* @include gameplay/bottle-panel.js */',()=>read('gameplay/bottle-panel.js'))
  .replace('return {tick,draw,eye,pad,open,reset','return {panel:FlipPanel,tick,draw,eye,pad,open,reset');
function rig(){
  const noop=()=>{},nodes=new Map();
  const node=()=>({
    children:[],style:{setProperty:noop},classList:{add:noop,toggle:noop},
    append:n=>nodes.set(n.id,n),addEventListener(type,f){this[type]=f},setAttribute:noop,
    firstElementChild:{},lastElementChild:{},querySelector(k){return k==='kbd'?this.firstElementChild:this.lastElementChild}
  });
  const $=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)};
  const fish={kind:'fish',X:1,Z:0,d:12},guard={},boat={parkId:1,jinjiang:'raft'};
  const empty={kind:'empty',o:{owner:guard,settled:true},reach:2};
  const full={kind:'flip',id:'water',type:'water',o:{},reach:2};
  const ctx={guard,vehicle:null,car:boat,stop:fish};
  const env={
    $,window:{parkLanguage:{en:false}},document:{createElement:node,body:node(),addEventListener:noop},addEventListener:noop,
    paused:false,hudPause:false,gate:'',mutedUI:false,viewer:null,director:null,Online:{arena:false},
    guard,game:null,vehicle:null,nearCar:boat,player:{x:0,y:0,z:0},touchUI:false,padActive:false,round:Math.round,
    boardingTarget:()=>env.nearCar,board:c=>env.boarded=c,nearestStop:()=>ctx.stop,shore:()=>ctx.stop,surface:()=>0,memo:null,
    bootSound:noop,tone:noop,display:noop,start:()=>env.casting=true,StoneFlight:{lane:()=>({}),dial:()=>2},
    CityLife:{stoneFans:{ready:noop,quiet:noop},endBottle:noop},openSheet:g=>env.gate=g,
    FlipSites:{street:()=>!env.guard.ended&&!env.guard.awaitStart&&!env.Online.arena&&!env.vehicle,
      valid:()=>true,find:()=>env.drink,lane:()=>({}),fill:p=>p.kind==='empty'?0:4,labels:{water:['水','Water']}},
    Leisure:{loose:()=>!!env.loose,nearestBottle:()=>env.loose},blip:()=>0,People:{of:noop},stationClear:()=>true,
    reflectDirty:false,FlipSound:{cheer:noop},cool:0,max:Math.max,viewCamera:noop,closeSheet:()=>env.gate=''
  };
  const {S,B}=runInNewContext(stones+'\n'+flips+'\n;({S:Skipping,B:BottleFlip})',env);
  function collect(){
    const data=[];
    const add=(id,rank,invoke,identity,release,label)=>data.push({id,rank,invoke,identity,release,label});
    S.sceneKeys(add,ctx);B.sceneKeys(add,ctx);
    return data
  }
  return {env,ctx,S,B,collect,$,fish,boat,full,empty}
}
const badges=el=>Array.from(el.innerHTML.matchAll(/<kbd>([^<]*)<\/kbd>/g),m=>m[1]);
test('shore hints refresh when ranks move, have no empty badge, and keep pad and touch',()=>{
  const {S,$,env,fish,boat}=rig();
  S.offer(fish);const pair=$('shoreChoices');
  assert.deepEqual(badges(pair),['E','F','R']);
  const letters={main:'F','skip-stone':'T',ride:'G'};
  env.SceneKeys={label:id=>letters[id]};
  S.offer(fish);assert.deepEqual(badges(pair),['F','T','G']);
  letters['skip-stone']='R';letters.ride='';
  S.offer(fish);assert.deepEqual(badges(pair),['F','R']);
  env.padActive=true;S.offer(fish);assert.deepEqual(badges(pair),['→','L3 + →','Y']);
  env.padActive=false;env.touchUI=true;S.offer(fish);assert.deepEqual(badges(pair),[]);
  const click=id=>pair.click({target:{closest:()=>({id})}});
  click('shoreFish');assert(env.casting);
  click('shoreBoat');assert.equal(env.boarded,boat);
  click('shoreSkip');assert.equal(env.gate,'angling');assert(env.game.stone);
  assert(pair.hidden)
});
test('collecting shore and bottle actions does not start either one or change an item',()=>{
  const {env,ctx,collect,empty,fish}=rig();
  env.loose=empty;
  const list=collect();
  assert.deepEqual(list.map(a=>[a.id,a.rank,a.label,a.release]),[
    ['skip-stone',26,'打水漂',null],['flip-extra',27,'扔空瓶',null]
  ]);
  ctx.stop={...fish};const fresh=collect();
  for(let i=0;i<2;i++){
    assert.equal(fresh[i].identity,list[i].identity);
    assert.equal(list[i].invoke({repeat:true}),false)
  }
  assert.equal(env.gate,'');assert(!empty.o.dead);
  ctx.stop=null;assert.equal(list[0].invoke({}),false);
  ctx.stop=fish;assert(list[0].invoke({}));
  assert.equal(env.gate,'angling');assert.deepEqual(collect(),[])
});
test('empty bottle retains pickup and flip, ordinary bottle only gets one offer, stale targets cancel',()=>{
  const {B,env,ctx,collect,empty,full}=rig();
  ctx.stop=full;env.drink=full;assert.deepEqual(collect(),[]);
  ctx.stop={kind:'bench'};const [old]=collect();
  assert.equal(old.label,'扔瓶子');
  ctx.stop=full;assert.equal(old.invoke({}),false);
  ctx.stop=empty;env.loose=empty;
  assert.equal(old.invoke({}),false);
  const [borrow]=collect();
  assert.equal(borrow.label,'扔空瓶');assert.equal(env.gate,'');
  assert.equal(B.key({code:'KeyE',shiftKey:true}),false);
  assert(borrow.invoke({}));assert.equal(env.gate,'bottle');assert(B.holding(empty.o));
  assert(!empty.o.dead&&empty.o.settled);
  B.key({code:'KeyE',preventDefault(){}});
  assert.equal(env.gate,'');assert(!B.holding(empty.o));assert(!empty.o.dead)
});
test('bottle secondary button respects current key, click, language, device and unassigned state',()=>{
  const {B,env,ctx,full,empty,$}=rig();
  ctx.stop={kind:'bench'};env.drink=full;
  B.panel.offer(full);const button=$('flipExtra'),key=button.firstElementChild;
  assert.equal(key.textContent,'F');assert(!key.hidden);
  env.SceneKeys={label:id=>id==='flip-extra'?'T':''};
  B.panel.offer(full);assert.equal(key.textContent,'T');
  env.SceneKeys.label=()=>'';B.panel.offer(full);assert(key.hidden);assert.equal(key.textContent,'');
  env.window.parkLanguage.en=true;env.padActive=true;
  B.panel.offer(empty);assert.equal(key.textContent,'L3 + →');assert(!key.hidden);
  assert.equal(button.lastElementChild.textContent,'Flip empty bottle');
  env.padActive=false;env.touchUI=true;B.panel.offer(full);
  assert(key.hidden&&!button.hidden);assert.equal(button.lastElementChild.textContent,'Flip bottle');
  button.onclick();assert.equal(env.gate,'bottle');assert(B.holding(full.o));assert(button.hidden)
});
test('no secondary action in a paused, ended, occupied or vehicle scene',()=>{
  const {env,ctx,collect,empty}=rig();env.loose=empty;
  for(const [where,key,value] of [[env,'gate','phone'],[env,'hudPause',true],[env,'paused',true],
      [env.guard,'ended',true],[env.guard,'awaitStart',true],[env.Online,'arena',true],[ctx,'vehicle',{}]]){
    const old=where[key];where[key]=value;
    assert.deepEqual(collect(),[],key);
    where[key]=old
  }
})
