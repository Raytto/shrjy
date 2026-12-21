import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {racketRules} from '../hosting/online/racket-rules.mjs';

const root=new URL('../src/',import.meta.url);
const read=name=>readFileSync(new URL(name,root),'utf8');
const r=runInNewContext(read('gameplay/badminton-rules.js')+';badmintonRules()');
function until(s,pred,limit=700){
  for(let i=0;i<limit&&!pred();i++)r.tick(s,1/120);
  assert(pred(),JSON.stringify(s))
}
test('Shuttle decelerates, changes nose direction, clears the net and scores on the first drop',()=>{
  const s=r.create();
  assert.equal(s.phase,'ready');assert.equal(r.cue(s),null);
  assert(r.stroke(s));assert(!r.stroke(s));
  const b=s.b,speed=Math.abs(b.vz);
  assert(b.vy>0&&b.vz<0);
  until(s,()=>b.z<0);
  assert(b.y>1.718&&Math.abs(b.vz)<speed);
  until(s,()=>b.vy<0);assert(b.y>2);
  until(s,()=>s.hits===2);assert(s.b.vz>0&&r.cue(s));
  until(s,()=>s.phase==='point');
  assert.deepEqual([...s.score],[0,1]);assert.equal(s.reason,'floor');
  assert.equal(s.serve,-1);assert(!r.stroke(s));
  until(s,()=>s.phase==='ready');assert(!r.stroke(s));
  until(s,()=>s.hits===1);assert.equal(s.b.from,-1);
  until(s,()=>s.phase==='over',3000);
  assert.deepEqual([...s.score],[0,5]);assert.equal(s.result,-1);
  r.tick(s,2);assert(!r.stroke(s));assert.deepEqual([...s.score],[0,5])
});
test('Badminton uses the same forgiving receiving window for a desktop click and a touch swing',()=>{
  function returnFirst(x,y){
    const s=r.create();r.stroke(s);until(s,()=>r.cue(s)?.close);
    assert(r.cue(s).reachable);assert(r.stroke(s,x,y));assert(!r.stroke(s));
    until(s,()=>s.hits===3);
    assert(s.b.vz<0&&s.p[0].swing>0&&s.returns===1);return s
  }
  const left=returnFirst(-1,.9),right=returnFirst(1,.9);
  assert(left.b.vx<0&&right.b.vx>0);
  const low=returnFirst(.1,-1);
  until(low,()=>low.phase==='point');assert.equal(low.reason,'net');
  assert.deepEqual([...low.score],[0,1]);assert.equal(low.b.z,0);
  const wide=returnFirst(0,.8);
  wide.b.vx=32;until(wide,()=>wide.phase==='point');
  assert.equal(wide.reason,'out');assert.equal(wide.last,-1)
});
for(const hz of [24,40,60,120])test('Practice opponent can be beaten by following the visible cue at '+hz+' Hz',()=>{
  const s=r.create();
  let peak=0,far=0,swings=0;
  for(let n=0;n<140*hz&&s.phase!=='over';n++){
    if(s.phase==='ready'&&s.serve===1)r.stroke(s);
    const q=r.cue(s);
    if(q&&!q.reachable)far++;
    const move=q&&Math.abs(q.delta)>.15?Math.sign(q.delta):0;
    if(q?.close&&q.reachable&&!q.armed&&r.stroke(s))swings++;
    r.tick(s,1/hz,move);
    peak=Math.max(peak,s.b?.y||0);
    assert(Math.abs(s.p[0].x)<2.6&&s.p[0].z>1.98&&s.p[1].z< -1.98)
  }
  assert.equal(s.result,1);assert.equal(s.score[0],5);
  assert(s.best>=5&&far>0&&swings>=10&&peak<6);
  assert.equal(swings,s.returns)
});

// Build the school's actual net colliders, preserving the accessory refs.
// Run the real input handlers, Three.js transforms and Tennis callbacks;
// only the DOM, WebGL batches and unrelated city simulation are stand-ins.
const T=runInNewContext(read('../vendor/three.min.js')+'\n;T',{AbortController,console});
const reader=sourceReader(root);
const tennis=reader.read('tennis.js');
const street=reader.read('streetPlay.js');
const yard=read('chengdu-map/places-schools-garden.js').split('function shuttleYard(){')[1].split('for(let i=-3;')[0];
const sports=read('chengdu-map/places-schools-sports.js');
const fit=sports.slice(sports.indexOf('function fittedShuttle('),sports.indexOf(' function badminton('));
const track=read('chengdu-map/places-schools-wenmiao.js').split('\n').find(l=>l.includes('])badminton('));
assert.ok(track&&fit);
function practice({online=false,english=false}={}){
  const paint=[],arms=[],calls=[],keys={},nodes={};
  const node=()=>({
    hidden:false,textContent:'',style:{},classList:{add(){},remove(){},toggle(){}},
    firstElementChild:{style:{}},lastElementChild:{},setAttribute(){}
  });
  const noop=()=>{},never=()=>false;
  const document={hidden:false,body:node(),getElementById:id=>nodes[id]??=node()};
  const site={angle:.603,c:Math.cos(.603),t:Math.sin(.603),x:-1644,z:-12325,avenue:69,hit:[]};
  const CDPlaces={sites:[site],update:noop};
  const player={x:0,y:0,z:0,ground:true,a:0,holding:'bag'};
  const Online={active:online,connected:online,arena:false,send:p=>calls.push(p)};
  const env={T,document,window:{parkLanguage:{en:english}},performance,player,Online,CDPlaces,
    camera:new T.PerspectiveCamera(62,16/9,.065,9850),Batch:class{add(){}},racketRules,
    addEventListener:(k,fn)=>keys[k]=fn,
    playerState:player,Controller:{drive:{x:0}},touchUI:false,padActive:false,sim:0,guard:{kit:{}},
    vehicle:null,gate:'',paused:false,viewer:false,director:false,race:false,shootout:false,
    shadowDirty:false,reflectDirty:false,prev:0,hudPause:false,mutedUI:false,cursorPanel:false,capturing:false,
    RiverSport:{active:never},Subway:{active:never},Takeover:{active:never},CampusCS:{active:never},OrbTeam:{held:never},
    isPlacing:never,ParkBits:{rain:never},FieldAudio:{play:noop},moving:[],H:1080,innerWidth:1920,innerHeight:1080,
    render:noop,daylight:noop,drawGarden:noop,renderTown:noop,shadowsUnder:noop,lampHalos:noop,
    People:{of:noop,art:{arm:(_,f,q,a,b,c)=>arms.push([q,a,b,c])}},
    award:()=>assert.fail('practice must not award cash'),
    openSheet:name=>{env.gate=name;env.paused=true;api.street.cancel()},
    closeSheet:()=>{env.gate='';env.paused=false}
  };
  env.frag=env.wheel=env.dyn={add:m=>{paint.push(m.clone());assert(m.elements.every(Number.isFinite))}};
  env.personMesh=o=>{
    const m=new T.Matrix4().makeRotationY(o.a).setPosition(o.x,o.y+.84,o.z);
    for(const q of [-1,1])api.tennis.arm(o,q,m)
  };
  const api=runInNewContext([
    read('core.js').split('const StreetStart=')[0],tennis,
    'const StreetPlay=(()=>{',read('gameplay/street-play/encounters.js'),
    street.split('\n').find(l=>l.includes('Tennis.badminton?.wire(')),
    'return {site,key,tick,cancel,reset,active,tap,sites}})();',
    '(()=>{const model=CDPlaces.sites[0],ivory=0,patch=()=>{},block=()=>{},box=()=>{},trim=()=>{};',
    'const fixture=()=>()=>{model.hit.at(-1).accessory={dead:false}};',
    'const hit=(x,z,w,d,base,top,a)=>model.hit.push({x,z,w,d,base,top,c:cos(a),t:sin(a)});',
    fit,yard,'const badminton=(x,z)=>fittedShuttle(x,z,0,0xb55449);',track,
    '})();({tennis:Tennis,street:StreetPlay})'
  ].join('\n'),env);
  const key=code=>{
    const e={preventDefault:noop,stopPropagation:noop,code};
    if(!env.gate)return api.street.key(e);
    return api.tennis.key(e,code)
  };
  const approach=(id=1,side=1,x=0,z=4.08)=>{
    api.street.tick(.01);const spot=api.street.site('shuttle-'+id);
    const yaw=id<=6?.654:.603,c=Math.cos(yaw),t=Math.sin(yaw);
    Object.assign(player,{x:spot.x+c*x-t*z*side,z:spot.z+t*x+c*z*side});
    api.street.tick(.01);return spot
  };
  const press=(id,type)=>nodes[id]['onpointer'+type]({preventDefault:noop,pointerId:4});
  return {...api,env,site,player,Online,key,press,keys,nodes,approach,paint,arms,calls}
}
test('All fourteen nets, in the courtyard and running track, work from either side. A destroyed net exits and a repair restores entry',()=>{
  const {player,site,street,tennis,approach,env,key,nodes,arms,paint}=practice();
  for(let i=1;i<=14;i++)for(const side of [-1,1]){
    const q=approach(i,side,2.94,6.9),b=site.hit[i-1];
    assert.equal(street.sites.length,14);assert(b.shuttle);
    assert(street.active('e'));assert(key('KeyE'));assert.equal(env.gate,'tennis');
    const m=tennis.state();assert(m.badminton&&m.c.net[0]===b.accessory);
    assert(Math.abs(m.c.C-side*Math.cos(i<=6?.654:.603))<1e-6);
    assert(nodes.tcGames.textContent.includes('羽毛球'));
    assert(m.bodies.every(o=>Number.isFinite(o.x)&&Number.isFinite(o.z)));
    assert(Math.hypot(player.x-q.x,player.z-q.z)>7);
    key('Space');tennis.step(.16);assert.equal(m.s.hits,1);
    b.accessory.dead=true;tennis.step(.016);assert(!env.gate&&!env.paused&&!tennis.state());
    street.tick(.01);assert(!street.active('e'));
    b.accessory.dead=false;street.tick(.01);assert(street.active('e'));
    assert.equal(player.holding,'bag')
  }
  street.reset();street.tick(.016);assert.equal(street.sites.length,14);
  assert(arms.length>=48&&paint.length>600);
  for(const [,a,b,c] of arms)assert(Number.isFinite(a.distanceTo(b)+b.distanceTo(c)));
  player.y=2;street.tick(.01);assert.equal(street.active('e'),false)
});
test('Touch, gamepad, keyboard, restart and network cleanup leave the street inventory and wallet untouched',()=>{
  const {tennis,street,approach,key,keys,nodes,player,env,calls,press}=practice({online:true,english:true});
  approach(4);env.touchUI=true;
  const before={...player};
  street.tap('e');assert(tennis.state().badminton);
  assert.match(nodes.tcGames.textContent,/Badminton/);
  press('tcL','down');tennis.step(.115);press('tcL','cancel');
  assert(tennis.state().you.x<0);
  const x=tennis.state().you.x;
  tennis.step(.2);assert.equal(tennis.state().you.x,x);
  press('tcHit','down');assert.equal(tennis.state().s.hits,1);
  const s=tennis.state().s;
  for(let n=0;n<300&&!tennis.badminton.cue(s)?.close;n++)tennis.step(1/60,false);
  tennis.step(0);assert(!nodes.tcRing.hidden);
  press('tcHit','down');tennis.step(.38);assert.equal(s.hits,3);
  key('KeyR');assert.equal(tennis.state().s.hits,0);
  env.touchUI=false;env.padActive=true;env.Controller.drive.x=1;
  tennis.step(.22);assert(tennis.state().you.x>1);
  env.padActive=false;key('KeyA');tennis.step(.16);
  keys.blur();const frozen=tennis.state().you.x;
  tennis.step(.16);assert.equal(tennis.state().you.x,frozen);
  key('Escape');assert(!env.gate&&!tennis.state()&&!env.paused);assert.deepEqual(player,before);
  street.tick(.016);key('KeyE');assert(tennis.state());
  tennis.netReset();assert(!env.gate&&!tennis.state()&&!env.paused);
  assert.deepEqual(player,before);assert.deepEqual(calls,[])
});

test('The racket sweeps into contact with a rigid shaft, including changes of hand position',()=>{
  const {approach,tennis,paint,arms,key,keys}=practice();
  approach(4);key('KeyE');
  const m=tennis.state(),s=m.s,previous=[];
  let held='',contacts=0,peak=0;
  for(let n=0;n<1500&&s.phase!=='point';n++){
    const q=tennis.badminton.cue(s);
    const next=q&&Math.abs(q.delta)>.17?(q.delta>0?'KeyD':'KeyA'):'';
    if(next!==held){if(held)keys.keyup({code:held});if(next)key(next);held=next}
    if(s.phase==='ready'||q?.close&&q.reachable&&!q.armed)key('Space');
    tennis.step(1/60);
    for(let j=0;j<m.bodies.length;j++){
      const {p,tip,grip}=m.bodies[j].racketFrame;
      assert(Math.abs(tip.distanceTo(grip)-.535)<1e-6);
      if(previous[j])peak=Math.max(peak,previous[j].distanceTo(tip));
      previous[j]=tip;
      if(p.hit&&p.swing>.305&&!p.hit.serve){
        const {x,y,z}=p.hit,c=m.c;
        const point=new T.Vector3(c.x+c.C*x+c.S*z,y,c.z-c.S*x+c.C*z);
        assert(tip.distanceTo(point)<.22,'head must reach the shuttle');
        contacts++
      }
    }
    paint.length=arms.length=0
  }
  assert(s.best>5&&contacts>4&&peak<.3,'continuous 60 Hz swing across a real rally')
});
