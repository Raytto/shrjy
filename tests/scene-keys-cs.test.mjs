import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {campusField} from '../hosting/online/campus-field.mjs';
import {sourceReader} from '../tools/sources.mjs';
const {read}=sourceReader(new URL('../src/',import.meta.url));
const source=read('campusCS.js').replace('return {site,open,active:',
  'return {testRound:r=>round=r,site,open,active:');

function fixture(){
  const posted=[],ui=new Map(),listeners={},guard={},noop=()=>{};
  const node=()=>({dataset:{},focus:noop,append:o=>ui.set(o.id,o)});
  const player={x:-542,y:.04,z:-997};
  const Online={
    active:true,connected:true,me:{hp:80,cash:550},money:n=>'¥'+n,
    userInput:noop,send:m=>posted.push(m),
    phone:()=>{
      for(const id of ['csLocate','csSignup','csCancel','csBalance','csFee','csState','onContent'])ui.set(id,node());
      env.gate='phone';return {}
    }
  };
  const env={
    document:{head:{append:noop},body:node(),createElement:node,querySelectorAll:()=>[],addEventListener:noop},
    $:id=>ui.get(id),UI:{write:(node,text)=>node.textContent=text},ItemPrice:{state:()=>''},PadMenu:{reset:noop},
    M:noop,campusField,addEventListener:(type,f)=>listeners[type]=f,performance:{now:()=>24000},
    window:{parkLanguage:{en:false}},Online,guard,player,abs:Math.abs,ceil:Math.ceil,max:Math.max,
    mutedUI:false,gate:'',shootout:false,director:null,viewer:null,paused:false,hudPause:false,race:false,
    padActive:false,touchUI:false,vehicle:null,Subway:{active:()=>false},
    SceneKeys:{enabled:()=>true,label:(id,fallback)=>{
      assert.equal(id,'cs-signup');assert.equal(fallback,'~');return env.letter
    }},letter:'E'
  };
  const api=runInNewContext(source+';CampusCS',env);
  const collect=()=>{
    const found=[];
    api.sceneKeys((id,rank,invoke,identity,release,label)=>found.push({id,rank,invoke,identity,release,label}),
      {guard:env.guard,vehicle:env.vehicle});
    return found
  };
  const paint=()=>{api.paint();return ui.get('csEnter')};
  const key=code=>({code,type:'keydown',repeat:false,preventDefault:noop,stopImmediatePropagation:noop});
  return {env,api,posted,ui,key,listeners,collect,paint}
}

test('PC gate consumes a scene slot only within reach and opens the phone without paying',()=>{
  const {api,env,collect,paint,posted,ui,key}=fixture();
  const [a]=collect();
  assert.deepEqual([a.id,a.rank,a.release,a.label],['cs-signup',17,null,'报名真人 CS']);
  assert.equal(a.identity,api.site);assert.equal(collect()[0].identity,a.identity);
  assert.match(paint().innerHTML,/按 E/);
  env.letter='R';assert.match(paint().innerHTML,/按 R/);
  env.letter='';assert.doesNotMatch(paint().innerHTML,/按 |~/);
  env.letter='T';env.window.parkLanguage.en=true;
  assert.match(paint().innerHTML,/Field CS　Press T/);
  assert(!api.key(key('Backquote')));assert.equal(env.gate,'');
  assert(!a.invoke({repeat:true}));
  env.player.x=api.site.x-13;
  assert(!a.invoke(key('KeyT')));assert.deepEqual(collect(),[]);assert(paint().hidden);
  env.player.x=api.site.x;env.player.y=4;
  assert.deepEqual(collect(),[]);env.player.y=.04;
  assert.deepEqual(posted,[]);
  assert(collect()[0].invoke(key('KeyT')));
  assert.equal(env.gate,'phone');assert(ui.get('csSignup'));
  assert.deepEqual(posted.map(m=>m.t),['campus.info']);assert.equal(env.Online.me.cash,550);
  assert.deepEqual(collect(),[])
});

test('remote entry management is click-only, while a nearby spectator or entrant gets a labelled key',()=>{
  const {api,env,collect,paint,posted}=fixture();
  api.receive({t:'campus.info',signed:true,open:true,wait:18200});
  assert.match(paint().innerHTML,/管理报名　按 E/);
  assert.equal(collect()[0].label,'管理报名');
  env.player.x-=100;
  assert.deepEqual(collect(),[]);
  const button=paint();assert(!button.hidden);assert.match(button.innerHTML,/管理报名/);
  assert.doesNotMatch(button.innerHTML,/按 |Press |~|LB/);
  button.onclick();assert.equal(env.gate,'phone');assert.deepEqual(posted.map(m=>m.t),['campus.info']);
  env.gate='';env.player.x=api.site.x;
  api.receive({t:'campus.info',open:false});
  assert.match(paint().innerHTML,/查看赛况　按 E/);assert.equal(collect()[0].label,'查看赛况')
});

test('touch and LB + X still open the original page with no automatic enrollment',()=>{
  for(const pad of [false,true]){
    const {api,env,paint,posted}=fixture();
    env.padActive=pad;env.touchUI=!pad;
    const button=paint();
    if(pad){
      assert.match(button.innerHTML,/LB \+ X/);
      assert(!api.pad(0,()=>false,i=>i===2));
      assert(api.pad(0,i=>i===4,i=>i===2))
    }else{
      assert.match(button.innerHTML,/轻点参加/);button.onclick()
    }
    assert.equal(env.gate,'phone');assert.deepEqual(posted.map(m=>m.t),['campus.info'])
  }
});

test('active rounds keep E/Q/R and cannot offer another registration',()=>{
  const {api,env,collect,listeners,posted,key}=fixture();
  const [before]=collect();
  api.testRound({id:18,f:{time:2}});
  assert.deepEqual(collect(),[]);assert(!before.invoke(key('KeyE')));
  env.gate='campus';
  for(const k of ['KeyE','KeyQ','KeyR'])listeners.keydown(key(k));
  assert.deepEqual(posted.map(m=>m.op),['pick','heal','reload']);
  assert(posted.every(m=>m.t==='campus.action'&&m.id===18))
});

test('unavailable or occupied street states never offer the signup key',()=>{
  const {env,collect}=fixture();
  for(const [o,key,value] of [[env,'vehicle',{}],[env,'hudPause',true],[env,'race',true],
      [env,'gate','phone'],[env.Online,'connected',false],[env.Online,'arena',true],
      [env.Online.me,'hp',0],[env.Online.me,'activity','race'],[env.guard,'ended',true]]){
    const old=o[key];o[key]=value;
    assert.deepEqual(collect(),[],key);o[key]=old
  }
})

test('shared list moves signup from F to E without giving the stale F press to another action',()=>{
  const {api,env,paint,key,posted}=fixture();
  const sceneList=runInNewContext(readFileSync(new URL('../src/input/scene-list.js',import.meta.url),'utf8')+';sceneList');
  let first=true,other=0;
  const list=env.SceneKeys=sceneList(add=>{
    if(first)add('play-e',10,()=>other++,'play',null,'Play');
    api.sceneKeys(add,{guard:env.guard,vehicle:null});
    add('main',25,()=>other++,'other',null,'Stop')
  },()=>!env.gate,()=>{});
  assert.match(paint().innerHTML,/按 F/);
  list.painted();
  first=false;
  assert(list.handle(key('KeyF')));
  assert.equal(other,0);assert.equal(env.gate,'');
  assert.match(paint().innerHTML,/按 E/);
  list.painted();
  assert(list.handle(key('KeyE')));
  assert.equal(env.gate,'phone');assert.deepEqual(posted.map(m=>m.t),['campus.info'])
});
