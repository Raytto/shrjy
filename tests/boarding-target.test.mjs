import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {byStyle} from '../hosting/online/motor-market.mjs';

// Run the game's selectors, actual F/Y/touch action and dashboard in one scope.
// Only rendering, the network boundary and external activities are stand-ins.
function part(path,start,end){
 const source=readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,path+' '+start);
 return source.slice(a,b)
}
const game=new Script([
 readFileSync(new URL('../src/online/motor-curb.js',import.meta.url),'utf8'),
 'globalThis.curbTest=Curb;',
 part('motion.js','function closestActors()','function eject('),
 part('motion.js','function boardingTarget()','function board(target'),
 part('online/motor-cars.js','function candidateRide()','function exit(c)'),
 part('online/motor-phone.js','function offerDriver(c)','function confirmSkip('),
 part('online/motor-travel.js','function dashboard(at)','function init()'),
 part('fleet.js','function rideKey()','function rideReady()'),
 'function refreshTouch(){',
 part('view.js','const street=touchUI&&Online.active','const swimming=!vehicle'),
 '}'
].join('\n'),{filename:'boarding-target.js'});

function world(){
 const {sin,cos,hypot,max,abs}=Math;
 const actions=[],ui={},fleet=new Map();
 const g={
   abs,sin,cos,hypot,max,blip:(a,b)=>hypot(a.x-b.x,a.z-b.z),sim:12,guard:{},vehicle:null,
   race:null,director:null,ZoneNet:{flush(){}},hudPause:false,
   player:{x:0,z:0,y:0,a:0},nearCar:null,neighbor:null,cars:[],crowd:[],parkedRigs:[],
   Online:{active:true,me:{id:7},peers:new Map(),close(){}},window:{parkLanguage:{en:false}},
   DriverDesk:{job:null},FieldNet:{streetOrder:''},ActivityNet:{ride:()=>false},
   Takeover:{active:()=>false,begin:c=>actions.push('take '+c.name),cancel:()=>actions.push('cancel')},
   JinjiangBoats:{board:c=>actions.push('boat '+c.name)},carWater:c=>!!c.water,
   catalog:byStyle,fleet,watch:0,pending:null,rideInfo:null,ready:true,downed:()=>false,busy:()=>false,
   self:()=>g.Online.me.id,airApproach:()=>null,note:reason=>{g.reason=reason},
   wait:(cmd,m)=>actions.push(cmd+' '+(m.id??m.street)+(m.driver?' driver':'')),
   claim:c=>actions.push('claim '+c.name),board:()=>actions.push('local '+g.nearCar.name),rideReady(){},
   tip:String,card:String,safe:String,quote:String,money:String,btn:id=>id,
   page:(title,html,choose)=>{g.menu={title,html,choose}},
   touchUI:true,padActive:false,stationLabel:()=>'互动',put:(id,label)=>{ui[id]=label},
   $:()=>({classList:{toggle:(name,state)=>{ui[name]=!!state}}}),
   hud:{firstElementChild:{},dataset:{},
     hasAttribute(name){return name==='data-approach'&&Object.hasOwn(this.dataset,'approach')},
     removeAttribute(name){if(name==='data-approach')delete this.dataset.approach}
   },hudTimer:0,gate:'',paused:false,context:'',currentAction:'',
   mine:()=>null,closest:()=>null,booked:()=>[...fleet.values()].find(s=>s.data.cab?.for===7),
   StreetNav:{metres:String},titleOf:s=>'model '+s.style
 };
 game.runInNewContext(g);
 g.MotorNet={curb:g.curbTest,candidateRide:g.candidateRide,seatVerb:g.seatVerb,ride:g.ride};
 function add(name,props={},data=null){
   const c={name,x:0,z:-2.15,y:0,a:0,style:1,hullMax:100,vy:0,...props};
   if(data){
     const id=fleet.size+1;c.motorId=id;c.motorOwner=data.owner;
     fleet.set(id,{c,data:{id,style:c.style,x:c.x,y:c.y,z:c.z,speed:0,
       people:Array(byStyle.get(c.style).seats).fill(null),...data}})
   }
   (c.rig?g.parkedRigs:g.cars).push(c);return c
 }
 function check(target,verb){
   g.closestActors();
   assert.equal(g.boardingTarget()?.name,target?.name);
   assert.equal(g.boardingVerb(g.boardingTarget()),verb);
   g.refreshTouch();
   assert.equal(ui.noBoard,!!g.Online.active&&!g.Online.arena&&!verb);
   assert.equal(ui.mobBoard,verb||'载具');
   if(target?.motorId&&verb){
     for(const [touch,pad,key] of [[true,false,'点'],[false,false,'F '],[false,true,'Y ']]){
       g.touchUI=touch;g.padActive=pad;g.dashboard(g.hudTimer+200);
       assert.ok(g.context.includes(key+verb),g.context+' expected '+key+verb)
     }
   }
 }
 function press(action){
   g.rideKey();assert.deepEqual(actions,action?[action]:[])
 }
 return {add,check,press,g,ui,actions}
}

test('A locked, reserved, moving or full car cannot mask another accessible vehicle',()=>{
 for(const data of [{owner:8},{cab:{for:9}},{speed:6},{people:[8,9,10,11]},{weekend:9,people:[9,null]}]){
   for(const network of [true,false]){
     const {add,check,press}=world();
     add('front',{},data);
     const c=add('side',{x:2.7,z:-.3},network?{owner:7}:null);
     check(c,'驾驶');press(network?'board 2':'claim side')
   }
 }
});
test('If only an inaccessible car is near, hide the touch action and explain without sending',()=>{
 for(const [props,data,label] of [
   [{},{owner:8},'私人车辆'],[{},{cab:{for:8}},'预约车辆'],[{},{speed:5.1},'停稳'],
   [{style:15},{people:[8]},'满座'],[{style:35},{weekend:8,people:[8,null]},'活动用车'],
   [{style:19,rig:true,support:2},{owner:8},'私人载具']
 ]){
   const {g,add,check,press}=world(),c=add('unavailable',props,data);
   check(c,'');press(null);assert.ok(g.reason.includes(label),g.reason);
   g.dashboard(200);assert.ok(g.context.includes(label),g.context)
 }
});
test('A booked taxi wins over a watched aircraft. Only the driver door asks for confirmation',()=>{
 for(const cmd of ['sit','take','passenger']){
   const {g,add,check,press,actions}=world();
   const aircraft=add('flight',{rig:true,style:19,support:2},{owner:7});g.watch=aircraft.motorId;
   const cab=add('cab',{x:cmd==='passenger'?-1.55:1.55,z:0},{cab:{for:7,fee:17,name:'站台'}});
   check(cab,cmd==='passenger'?'坐车':'抢车');
   if(cmd==='passenger'){press('board 2');assert.equal(g.menu,undefined);continue}
   press(null);assert.equal(g.menu.title,'驾驶席');g.menu.choose(cmd);
   assert.deepEqual(actions,[cmd==='take'?'board 2 driver':'board 2'])
 }
});
test('Replicated seat state takes priority over a stale NPC driver visual',()=>{
 for(const [props,data,verb] of [
   [{driver:{seated:true}},{},'驾驶'],[{driver:{seated:true}},{people:[8,null],owner:8},'坐车'],
   [{x:1.5,z:0},{cab:{for:9,paid:true,name:'站台'}},'坐车'],[{style:15},{owner:7},'骑车'],
   [{rig:true,support:2,style:19},{owner:7},'登机'],[{rig:true,wyrm:true,style:34},{owner:7},'骑乘']
 ]){
   const {add,check,press}=world();const c=add('car',props,data);
   check(c,verb);press('board 1')
 }
});
test('An ambient car, a seated NPC and the riverside boat retain their own controls',()=>{
 for(const [props,verb,action] of [
   [{},'驾驶','claim street'],[{style:15},'骑车','claim street'],
   [{driver:{seated:true}},'抢车','take street'],[{jinjiang:true,rig:true,support:1},'上艇','boat street']
 ]){
   const {add,check,press}=world();add('private',{z:-1},{owner:8});
   const c=add('street',props);check(c,verb);press(action)
 }
});
test('An inaccessible NPC, a race car or a different deck must not intercept the next car',()=>{
 for(const props of [{driver:{seated:false}},{driver:{seated:true},vy:3},{driver:{seated:true},y:2},
    {driver:{seated:true},water:true},{cupBot:true},{onlineRace:true},{trackCar:true},{style:31},{y:4},{dead:true},{hullMax:0}]){
   const {add,check,press}=world();add('front',props);
   const c=add('behind',{z:-4,driver:{seated:true}});check(c,'抢车');press('take behind')
 }
});
test('A wet NPC car cannot be taken. Terrain is sampled once per nearby car per step',()=>{
 const {g,add,check,press}=world();let probes=0;
 g.carWater=c=>{probes++;return c.water};
 const c=add('front',{driver:{seated:true},water:true});
 for(let i=0;i<100;i++)add('distant',{driver:{seated:true},z:-10-i});
 check(c,'');press(null);assert.equal(probes,1);assert.ok(g.reason.includes('停稳'));
 g.sim+=.016;c.water=false;check(c,'抢车');press('take front');assert.equal(probes,2)
});
test('Street driver choice stays separate from private cars, freight and old rooms',()=>{
 for(const style of [1,37,36,0]){
   for(const cmd of ['old','ride','take']){
     const {g,add,check,press,actions}=world();
     const c=add('passenger',{driver:{seated:true},streetId:'c.abc',style});
     g.curbTest.enable(cmd==='old'?0:1);
     const available=cmd!=='old'&&(style===1||style===37);
     check(c,available?'坐车':'抢车');
     if(cmd==='take'&&available){
       assert.equal(g.curbTest.take(),true);assert.deepEqual(actions,['take passenger'])
     }else press(available?'hail c.abc':'take passenger')
   }
 }
});
test('Driver orders, offline vehicles, activity priority and cancellation are preserved',()=>{
 {
   const {g,add,check,press}=world();g.DriverDesk.job={};
   add('occupied',{},{people:[8,null]});const c=add('cab',{z:-4},{owner:7});
   check(c,'驾驶');press('board 2')
 }
 {
   const {g,add,check,press}=world();g.Online.active=false;
   const c=add('single',{rig:true,support:2,style:19});check(c,'登机');press('local single')
 }
 {
   const {g,add,check,press,actions}=world();g.Online.arena=true;
   const c=add('race',{cupBot:true});check(c,'驾驶');
   g.ActivityNet.ride=()=>actions.push('race');press('race')
 }
 {
   const {g,press,ui}=world();g.Takeover.active=()=>true;
   g.refreshTouch();assert.equal(ui.mobBoard,'取消');assert.equal(ui.noBoard,false);press('cancel')
 }
});
