// Run the actual vehicle prompts, action collector and handlers. Only the
// DOM, phone navigation and room transport are substituted. No GPU or timers.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
const script=new Script(['curb','rescue','travel'].map(n=>read('online/motor-'+n+'.js')).join('\n')+
  '\nglobalThis.motor={sceneKeys,key,Curb,Roadside,dashboard,init,get status(){return [context,currentAction]}}');
const sceneList=new Script(read('input/scene-list.js')+'\nsceneList').runInNewContext({});
const car=(id=1)=>({style:1,x:0,y:0,z:0,a:0,sp:0,vy:0,hull:100,motorId:id});
const cab=(id)=>({...car(null),streetId:id,driver:{seated:true}});
const place=(kind,id=1)=>({kind,id,name:'门店'+id,x:0,y:0,z:0});
function lab(){
  const calls=[],nodes={},fleet=new Map(),letters={ride:'T',rob:'G',service:'F',wheel:'R',rescue:'T'};
  const noop=()=>{},keys={label:(id,fallback)=>letters[id]??fallback};
  const g={
    calls,letters,SceneKeys:keys,window:{parkLanguage:{en:false}},
    document:{head:{append:noop},body:{append:n=>{nodes[n.id]=n}},
      createElement:()=>({dataset:{},style:{},firstElementChild:{},setAttribute:noop,
        hasAttribute:()=>false,addEventListener:noop,removeAttribute:noop})},
    t:0,performance:{now:()=>g.t},M:()=>({}),abs:Math.abs,ceil:Math.ceil,max:Math.max,
    vehicle:null,guard:{},player:{x:0,y:0,z:0},nearCar:null,gate:'',paused:false,hudPause:false,
    padActive:false,touchUI:false,ready:true,pending:null,rideInfo:null,director:null,race:null,watch:0,innerWidth:1420,
    Online:{active:true,connected:true,me:{id:1,cash:500},peers:new Map()},
    busy:()=>false,self:()=>1,DriverDesk:{canCarry:()=>false},takeoverReady:()=>true,
    Takeover:{active:()=>false,begin:c=>calls.push(['take',c])},closestActors:()=>calls.push(['scan']),
    boardingTarget:()=>g.nearCar,ZoneNet:{flush:noop},sites:[],actor:()=>g.vehicle||g.player,
    blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),fleet,catalog:new Map([[1,{style:1,seats:4}]]),
    mine:()=>g.rideInfo&&fleet.get(g.rideInfo.id),booked:()=>null,motorTime:()=>g.t,
    Solo:{byId:id=>fleet.get(id),busy:()=>false},WorkshopFront:{suppress:()=>calls.push(['suppress'])},
    open:k=>calls.push(['open',k]),rates:(spec,s)=>calls.push(['rates',spec.style,s.id]),
    wait:(cmd,m)=>{calls.push([cmd,m.id,m.price]);g.pending={cmd}},
    note:s=>calls.push(['note',s]),confirmSkip:()=>calls.push(['confirm']),
    stylePhone:noop,money:String,quote:String,btn:(k,label)=>label,siteName:s=>s.name,safe:String,
    candidateRide:()=>g.nearCar,seatVerb:()=>'坐车',seatIssue:()=>'',titleOf:()=>'客车',
    RigRide:{read:()=>({ground:true})},StreetNav:{metres:String},skipFee:100
  };
  script.runInNewContext(g);
  const {motor}=g;
  motor.init();motor.Curb.enable(1);
  function collect(verb='坐车'){
    const output={};
    motor.sceneKeys((id,rank,invoke,identity,release,label)=>{
      assert.equal(output[id],undefined);
      assert.equal(release,null);
      assert.ok(label&&!/^[EFRTG]\b/.test(label));
      output[id]={rank,invoke,identity,label}
    },{vehicle:g.vehicle,guard:g.guard,car:g.nearCar,verb,stop:null});
    return output
  }
  function mount(seat=0,id=4){
    const c=g.vehicle=car(id);
    const d={id,style:1,people:seat?[null,1]:[1,null],fuel:100,hp:100};
    g.rideInfo={id,seat};fleet.set(id,{c,data:d});
    return d
  }
  function draw(){
    g.t+=200;
    motor.Curb.tick(.1);motor.Roadside.tick();motor.dashboard(g.t);
    return motor.status
  }
  return {g,motor,calls,nodes,collect,mount,draw}
}

function controls({g,motor,calls}){
  const list=g.SceneKeys=sceneList(add=>{
    const {vehicle,guard,nearCar:car}=g,verb=car?'坐车':'';
    motor.sceneKeys(add,{vehicle,guard,car,verb,stop:null});
    if(vehicle||verb)add('ride',60,()=>calls.push(['ride',vehicle||car]),vehicle||car,null,vehicle?'下车':verb)
  },()=>true,()=>{});
  const paint=()=>{list.invalidate();list.painted()};
  const enter=(key,extra={})=>list.handle({type:'keydown',code:'Key'+key,...extra});
  return {list,paint,enter}
}

test('only a passenger street taxi adds the secondary takeover, tied to the selected vehicle',()=>{
  assert.match(read('motorNet.js'),/\bnearbyService,sceneKeys,ride\b/);
  for(const online of [true,false]){
    const {g,motor,calls,collect}=lab();
    if(!online){g.Online.active=false;g.ready=false;g.guard=null}
    const expected=g.nearCar=cab('cab-a');
    assert.deepEqual(Object.keys(collect('抢车')),[]);
    const list=collect(),{rob}=list;
    assert.deepEqual(Object.keys(list),['rob']);
    assert.equal(rob.identity,expected);assert.equal(rob.rank,61);assert.equal(rob.label,'抢车');
    assert.deepEqual(calls,[]);
    g.nearCar=cab('cab-b');
    assert.equal(rob.invoke({code:'KeyG'}),false);
    assert.deepEqual(calls,[['scan']]);
    g.nearCar=expected;
    assert.equal(rob.invoke({code:'KeyG'}),true);
    assert.deepEqual(calls.at(-1),['take',expected]);
    g.nearCar=car(7);
    assert.equal(collect().rob,undefined);
    g.nearCar=expected;g.pending={cmd:'hail'};
    assert.equal(collect().rob,undefined);
    g.pending=null;g.gate='phone';
    assert.equal(collect().rob,undefined);
    assert.equal(motor.key({code:'KeyF',shiftKey:true}),false)
  }
});

test('a service only opens a catalogue or requests a quote at the same site',()=>{
  for(const [kind,label] of Object.entries({dealer:'选购车辆',wash:'洗车',shop:'维修 / 改装',fuel:'加油',charge:'充电'})){
    const {g,calls,mount,collect}=lab(),s=place(kind);
    if(kind!=='dealer')mount();
    g.sites=[s];
    const {service}=collect();
    assert.equal(service.label,label);assert.equal(service.rank,21);assert.equal(service.identity,s);
    g.sites=[place(kind,3)];
    assert.equal(service.invoke({code:'KeyF'}),false);
    g.sites=[s];g.pending={cmd:'rates'};
    assert.equal(service.invoke({code:'KeyF'}),false);
    assert.deepEqual(calls,[]);
    g.pending=null;
    assert.equal(service.invoke({code:'KeyF'}),true);
    assert.deepEqual(calls,[kind==='dealer'?['open','shop']:['rates',1,1]])
  }
});

test('displaying a solo service does not initialise a car, save a garage or touch a workshop',()=>{
  const {g,calls,mount,collect}=lab(),d=mount();
  g.Online.active=false;g.Online.solo={id:1};
  g.sites=[{...place('shop'),front:{}}];
  const lookup=g.mine;
  g.mine=()=>assert.fail('preview must not call Solo.current');
  for(let i=0;i<12;i++)assert.equal(collect().service.identity,g.sites[0]);
  assert.deepEqual(calls,[]);
  g.mine=lookup;g.vehicle.sp=2.1;assert.equal(collect().service,undefined);
  g.vehicle.sp=0;d.weekend=true;assert.equal(collect().service,undefined);
  d.weekend=false;
  collect().service.invoke({code:'KeyF'});
  assert.deepEqual(calls,[['suppress'],['rates',1,1]])
});

test('wheel checks vacancy again, the PC E key cannot steal another action, pad still works',()=>{
  const {g,motor,calls,mount,collect,draw}=lab(),d=mount(1);
  const {wheel}=collect();
  assert.equal(wheel.rank,20);assert.equal(wheel.identity,g.vehicle);
  assert.equal(draw()[1],'R · 接手驾驶');
  assert.equal(motor.key({code:'KeyE',type:'keydown'}),false);
  d.people[0]=2;
  assert.equal(wheel.invoke({code:'KeyR'}),false);
  assert.deepEqual(calls,[]);
  d.people[0]=null;
  assert.equal(wheel.invoke({code:'KeyR'}),true);
  assert.deepEqual(calls,[['wheel',4,undefined]]);
  assert.equal(collect().wheel,undefined);
  g.pending=null;assert.equal(motor.key({code:'KeyE',scenePad:true}),true);
  assert.equal(calls.length,2)
});

test('rescue requires the displayed, affordable price and the same stopped car, with no Shift+K order',()=>{
  const {g,motor,nodes,calls,collect,mount,draw}=lab(),d=mount();
  Object.assign(d,{fuel:0,roadPrice:75,roadFee:25});
  assert.equal(collect().rescue,undefined);
  draw();
  assert.match(nodes.roadside.innerHTML,/T · 道路救援 · 75/);
  const {rescue}=collect();
  assert.equal(rescue.rank,30);assert.equal(rescue.identity,collect().rescue.identity);
  assert.equal(motor.key({code:'KeyK',shiftKey:true}),false);
  for(const [obj,k,value] of [[d,'roadPrice',80],[g.Online.me,'cash',60],[d,'coasting',true],
      [g.vehicle,'sp',2],[d,'fuel',1],[g,'paused',true],[g,'pending',{cmd:'rates'}],[d,'rescue',{at:1}],
      [nodes.roadside,'hidden',true],[nodes.roadside,'disabled',true],[g.Online,'connected',false]]){
    const old=obj[k];obj[k]=value;
    assert.equal(collect().rescue,undefined,k);
    assert.equal(rescue.invoke({code:'KeyT'}),false,k);obj[k]=old
  }
  d.roadPrice=85;draw();
  assert.equal(rescue.invoke({code:'KeyT'}),false);
  const changed=collect().rescue;
  assert.notEqual(rescue.identity,changed.identity);
  const original=g.vehicle;
  g.vehicle=car(5);
  assert.equal(changed.invoke({code:'KeyT'}),false);
  g.vehicle=original;
  assert.deepEqual(calls,[]);
  assert.equal(changed.invoke({code:'KeyT'}),true);
  assert.equal(changed.invoke({code:'KeyT'}),false);
  assert.deepEqual(calls,[['rescue',4,85]]);
  assert.equal(g.Online.me.cash,500)
});

test('taxi prompt and dashboard follow the chosen letters, preserve touch and pad hints, and tolerate missing UI',()=>{
  const {g,nodes,draw,mount,motor,calls}=lab();
  g.nearCar=cab('cab-a');
  draw();
  assert.match(nodes.streetRide.innerHTML,/T · 坐车.*G · 抢车/);
  g.letters.rob='';g.letters.ride='';draw();
  assert.doesNotMatch(nodes.streetRide.innerHTML,/ · |Shift/);
  g.padActive=true;draw();
  assert.match(nodes.streetRide.innerHTML,/L3 \+ Y · 抢车.*Y · 坐车/);
  g.padActive=false;g.touchUI=true;draw();
  assert.doesNotMatch(nodes.streetRide.innerHTML,/ · |Shift/);
  assert.match(nodes.streetRide.innerHTML,/抢车.*坐车/);
  g.touchUI=false;delete g.SceneKeys;draw();
  assert.match(nodes.streetRide.innerHTML,/F · 坐车.*R · 抢车/);
  g.SceneKeys={label:id=>g.letters[id]};
  g.nearCar=null;g.letters.ride='G';
  const d=mount();
  assert.match(draw()[0],/G 下车/);
  g.sites=[place('dealer')];assert.equal(draw()[1],'F · 门店1');
  g.sites=[];d.cab={paid:true,for:1,name:'终点',remaining:50};
  const [line,button]=draw();
  assert.match(line,/G 下车/);assert.match(button,/^K · 跳过/);
  g.booked=()=>g.mine();
  assert.equal(motor.key({code:'KeyK'}),true);
  assert.deepEqual(calls,[['confirm']])
});

test('the passenger destination panel keeps M and follows the active dismount key',()=>{
  const {g,nodes,draw,mount}=lab(),d=mount(2);
  d.cab={street:true,paid:false,for:1};
  draw();
  assert.match(nodes.streetRide.innerHTML,/T 下车.*M · 打开地图选点/);
  g.letters.ride='';draw();
  assert.doesNotMatch(nodes.streetRide.innerHTML,/下车/);
  assert.match(nodes.streetRide.innerHTML,/M · 打开地图选点/);
  g.letters.ride='F';g.touchUI=true;draw();
  assert.doesNotMatch(nodes.streetRide.innerHTML,/[FM] [下·]/)
});

test('physical E rides first, F takes the same taxi, and a higher-priority shop cannot reuse a stale key',()=>{
  const model=lab(),{g,nodes,calls,draw}=model,{list,paint,enter}=controls(model);
  const a=g.nearCar=cab('one');
  paint();draw();
  assert.match(nodes.streetRide.innerHTML,/E · 坐车.*F · 抢车/);
  assert.equal(enter('E'),true);assert.deepEqual(calls.pop(),['ride',a]);
  const b=g.nearCar=cab('two');
  assert.equal(enter('F'),true);assert.deepEqual(calls,[]);
  paint();assert.equal(enter('F'),true);assert.deepEqual(calls.splice(0),[['scan'],['take',b]]);
  g.sites=[place('dealer')];
  assert.equal(enter('E'),true);assert.deepEqual(calls,[]);
  paint();draw();
  assert.equal(list.label('service'),'E');
  assert.match(nodes.streetRide.innerHTML,/F · 坐车.*R · 抢车/);
  assert.equal(enter('F'),true);assert.deepEqual(calls.pop(),['ride',b]);
  assert.equal(enter('E'),true);assert.deepEqual(calls.pop(),['open','shop']);
  assert.equal(enter('G'),false);
  assert.equal(enter('F',{scenePad:true}),false);
  assert.deepEqual(calls,[])
});

test('the physical rescue key neither processes a changed quote nor turns a previous exit into a charge',()=>{
  const model=lab(),{g,mount,draw,calls}=model,{list,paint,enter}=controls(model);
  const d=mount();
  draw();paint();assert.equal(list.label('ride'),'E');
  Object.assign(d,{fuel:0,roadFee:25,roadPrice:75});
  draw();
  assert.equal(enter('E'),true);assert.deepEqual(calls,[]);
  paint();assert.equal(list.label('rescue'),'E');assert.equal(list.label('ride'),'F');
  d.roadPrice=85;draw();
  assert.equal(enter('E'),true);assert.deepEqual(calls,[]);
  paint();
  assert.equal(enter('E',{repeat:true}),true);assert.deepEqual(calls,[]);
  assert.equal(enter('E'),true);assert.deepEqual(calls,[['rescue',4,85]]);
  assert.equal(g.Online.me.cash,500)
});
