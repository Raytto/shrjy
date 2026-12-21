// CPU regression. Real campus, street prop registration, contact grid and
// controlHero movement. There is no traffic or out-of-campus terrain here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {walkShuttleWing,checkShuttleWalk} from './shuttle-wing-route.mjs';

const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const document={createElement:()=>({getContext:()=>({
  translate(){},save(){},restore(){},scale(){},fillText(){},measureText(t){return {width:t.length*45}}
})})};
const core=read('core.js'),roads=read('cdroads.js'),motion=read('motion.js');
const setup=[
  core.slice(core.indexOf('const $='),core.indexOf('const StreetStart=')),
  'let shadowDirty=false,reflectDirty=false;const cube=new T.BoxGeometry(),mapPart=()=>{},RubbleNet={propBroken:()=>false};',
  roads.slice(0,roads.indexOf('const CDRoads=')),read('cdplaces.js'),';({P:CDPlaces,CityProps,V})'
].join('\n');
const {P,CityProps,V}=runInNewContext(setup,{T,CDData,scene:new T.Scene(),document,uniforms:{},
  sampleShadow:'',windowClock:'',terrainSolid:{}});
P.init();
const s=P.sites.find(q=>q.avenue===69);
const point=(x,z,y=0)=>V(s.x+s.c*x-s.t*z,y,s.z+s.c*z+s.t*x);
const a=Math.PI/2-1.525,c=Math.cos(a),t=Math.sin(a);
const at=(u,v,y=0)=>point(-83.91+c*u-t*v,-82.66+c*v+t*u,y);
const blocked=p=>P.blocked(p.x,p.y,p.z,.32,1.73,.29);

test('walk from blue court to each L landing, descend and cross all three ground bays',()=>{
  const exercise=[
    core.slice(core.indexOf('const {sin,'),core.indexOf('let seed=')),
    motion.slice(0,motion.indexOf('function closestActors(')),
    'const player={strike:0,wave:0},guard={},vehicle=null,cars=[],Online={active:false},padActive=false,touchUI=false;',
    'let sim=0,punchTime=0,waveTime=0;guard.haste=0;',
    'const noop=()=>{},none=()=>false,east=1e5,west=-1e5,coast=1e5,region=noop,groundAt=()=>0,bridgeTop=()=>-1;',
    'const CDRoads={update:noop,blocked:none,inTube:none,lotFloor:()=>-1e3,support:()=>null};',
    'const CDTerrain={left:west,right:east,top:west,bottom:east},ParkRelief={near:none},RubbleNet={active:true};',
    'const MotorNet={curb:{tick:noop}},Takeover={tick:none},Interior={prime:noop},D4Access={inside:none};',
    'const overWater=none,currentAt=()=>({h:0,vx:0,vz:0}),Subway={walk:noop},Footwork={advance:noop};',
    'const KeyboardEvent=class{constructor(type,{code}){this.type=type;this.code=code}};',
    'const dispatchEvent=e=>pressed[e.type==="keydown"?"add":"delete"](e.code);',
    'const renderer={getContext:()=>({getError:()=>0})};',
    '('+walkShuttleWing+')()'
  ].join('\n');
  const q=runInNewContext(exercise,{CDPlaces:P},{timeout:25000});
  console.log('Wenmiao shuttle route',checkShuttleWalk(q))
});

test('continuous decks and outer guards with an opening only at the corner',()=>{
  const wing=s.plots.find(t=>t.key==='a6915').lots[0];
  const verify=(p,ray=false)=>{
    assert(!blocked(p),'blocked floor '+p.toArray());
    assert(Math.abs(P.floor(p.x,p.y,p.z,0)-p.y)<1e-5,'missing floor '+p.toArray());
    if(!ray)return;
    const hit=P.ray(V(p.x,p.y+1.31,p.z),V(0,-1,0),1.35);
    assert.equal(hit?.o?.parcel?.key,wing.key);
    assert(Math.abs(hit.p.y-p.y)<1e-5)
  };
  for(let k=1;k<4;k++){
    const h=.17+3.65*k;
    for(let i=-299;i<278;i++){
      const z=i*.1;
      for(const u of [3.96,4.42,4.83])verify(at(u,z,h),i%30===0);
      if(z< -19.2||z> -15.9)assert(blocked(at(5.8,z,h)),'west guard '+z)
    }
    for(let i=41;i<=368;i++){
      const x=i*.1;
      for(const v of [-18.1,-17.53,-17.22])verify(at(x,v,h),i%30===0);
      if(x>5.8)assert(blocked(at(x,-16.27,h)),'north guard '+x)
    }
    for(const x of [4,4.5,5]){
      assert(blocked(at(x,-30.755,h)));
      assert(blocked(at(x,28.42,h)))
    }
    for(const z of [-18.1,-17.55,-16.94])assert(blocked(at(37.45,z,h)))
  }
  const landing=at(5.8,-17.52,7.47);
  try{
    wing.down=true;
    assert(P.floor(landing.x,landing.y,landing.z)<.2,'floating gallery after repair group removal');
    assert(!blocked(at(5.8,0,7.47)),'floating railing after repair group removal')
  }finally{wing.down=false}
  verify(landing,true)
});

test('open undercroft, upper rooms, back wall and original net identities',()=>{
  for(const center of [7.78,11.74,15.69]){
    for(const offset of [-.9,0,.9]){
      for(let j=-269;j<=-90;j++)assert(!blocked(at(center+offset,j*.1,.17)),'ground arch '+[center,offset,j]);
      for(let k=1;k<=3;k++)assert(blocked(at(center+offset,-19.2,.17+k*3.65)),'floating classroom')
    }
  }
  assert(blocked(at(19.3,-19.2,.17)));
  const original=[140549895,140554231,140542004,140546348,140549601,140553945];
  const courts=s.hit.filter(b=>b.shuttle);
  assert.equal(courts.length,14);
  assert.deepEqual(Array.from(courts.slice(0,6),b=>b.accessory.uid),original);
  for(const b of courts){
    const net=b.accessory;
    assert(CityProps.find(net.k,net.uid)===net);
    assert(blocked(point(b.x,b.z,.17)));
    for(const side of [-1,1])for(let j=6;j<=66;j+=2)for(let i=-26;i<=26;i+=2){
      const u=i/10,v=j*.1*side;
      assert(!blocked(point(b.x+b.c*u-b.t*v,b.z+b.t*u+b.c*v,.17)),'court '+net.uid+' '+[u,v])
    }
  }
})
