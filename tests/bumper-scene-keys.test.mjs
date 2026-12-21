import test from 'node:test';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';
import {bumperRules} from '../hosting/online/bumper-rules.mjs';

const root=new URL('../src/',import.meta.url),src=sourceReader(root);
const files=(...names)=>names.map(name=>name.includes('/')?readFileSync(new URL(name,root),'utf8'):src.read(name)).join('\n');
const ride=new Script(files('bumperpark.js','sceneKeys.js','ui/key-routing.js')+'\n;({BumperPark,SceneKeys,exploreKeys})');
function park(online=false){
 const r=bumperRules(),text=[],out=[],never=()=>false;
 const c={bumperRules,M:()=>({}),player:{x:r.X,y:0,z:r.gate,ground:true},vehicle:null,
   camera:{position:{x:r.X,z:r.Z}},buildCar:(x,z,a)=>({x,z,a}),pen:{save(){},restore(){},fillRect(){}},
   $:()=>({style:{}}),worldText:s=>text.push(s),projected:()=>({in:false}),W:960,H:540,frame:0,
   guard:{},gate:'',race:false,viewer:false,mutedUI:false,hudPause:false,paused:false,director:false,shootout:false,
   Online:{active:online,connected:true,me:{hp:1},solo:{name:'Rider'},spendSolo:()=>true,position(){},send:m=>{out.push(m);return true}},
   sin:Math.sin,cos:Math.cos,min:Math.min,max:Math.max,ceil:Math.ceil,exp:Math.exp,ang:(x,y)=>x-y,
   clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),driveCam:0,performance,window:{parkLanguage:{en:false}},
   Subway:{active:never},CampusCS:{active:never},Takeover:{active:never},RiverSport:{active:never},
   touchUI:false,padActive:false,cursorPanel:false,locked:false,requesting:false,denied:false,closestActors(){},
   cancelInput(){api.SceneKeys.cancel()},restorePerspective(){},syncUI(){},toast(){},bootSound(){},tone(){},
   inputX:()=>0,inputY:()=>0};
 const api=ride.runInNewContext(c);
 api.BumperPark.join();
 if(online){
   assert.equal(out[0].t,'bumper.join');
   api.BumperPark.receive({t:'bumper.state',seat:0,cars:r.create().cars.map(o=>[o.i?'':'me','',0,0,0,0,0,0,r.seconds,0])})
 }
 assert.ok(c.vehicle?.bumperRide);
 return {c,api,out,paint(){
    text.length=0;c.frame++;api.BumperPark.paint();api.SceneKeys.painted();return [...text]
   },press(code,scenePad=false){
     const e={code,scenePad,preventDefault(){}};
     return api.SceneKeys.key(e)||api.exploreKeys(e,code)
   }}
}
test('the actual solo bumper car exit prompt matches the physical key before and after the opening instructions',()=>{
 const {c,api,paint,press}=park();
 assert.match(paint()[1],/E 退场/);
 press('KeyF');assert.ok(c.vehicle.bumperRide);
 for(let i=0;i<100;i++)api.BumperPark.tick(.05);
 assert.match(paint()[1],/E 退场.*每 4 分奖 1 币/);
 c.window.parkLanguage.en=true;
 const [score,hint]=paint();
 assert.match(hint,/E Exit/);assert.doesNotMatch(score+hint,/[\u3400-\u9fff]/);
 press('KeyE');assert.equal(c.vehicle,null)
});
test('changing from keyboard to touch and gamepad updates both bumper prompts and preserves Y to exit',()=>{
 const {c,paint,press}=park();
 for(const english of [false,true]){
   c.window.parkLanguage.en=english;
   c.touchUI=c.padActive=false;
   const [score,hint]=paint();
   assert.match(hint,english?/WASD.*E Exit/:/WASD.*E 退场/);
   if(english)assert.doesNotMatch(score+hint,/[\u3400-\u9fff]/);
   c.touchUI=true;
   assert.match(paint()[1],english?/Tap Exit/:/点离开退场/);
   c.touchUI=false;c.padActive=true;
   assert.match(paint()[1],english?/Y Exit/:/Y 退场/)
 }
 press('KeyF',true);assert.equal(c.vehicle,null)
});
test('the network ride uses the same displayed key and sends a single leave without doing local settlement',()=>{
 const {c,paint,press,out}=park(true);
 assert.match(paint()[1],/E 退场/);
 press('KeyF');assert.equal(out.length,1);
 press('KeyE');assert.ok(c.vehicle.bumperRide);assert.deepEqual(out.map(o=>o.t),['bumper.join','bumper.leave'])
});
test('a reassigned or temporarily unbound ride updates the score strip without displaying a stale letter',()=>{
 const {api,paint}=park();
 let key='R';
 api.SceneKeys.label=id=>{assert.equal(id,'ride');return key};
 assert.match(paint()[1],/R 退场/);
 key='';assert.doesNotMatch(paint()[1],/退场/)
});
test('the tennis phone guide follows the court prompt in either language',()=>{
 const ui=new Script(files('online/play-folder.js')+'\n;chooseVenue');
 for(const english of [false,true]){
   let page;
   const open=ui.runInNewContext({window:{parkLanguage:{en:english}},player:{},vehicle:null,face:()=>'',esc:v=>v,
     AtlasPlaces:{sync(){},all:[]},apps:{tennis:['Tennis']},home(){},phone:(title,html)=>{page=html;return {}}});
   open('tennis');
   assert.match(page,english?/Follow the court prompt/:/按提示/);
   assert.doesNotMatch(page,/\b[EFRTG]\b/)
 }
});
test('PC companion help advertises single-key cycling in solo and online, leaving touch and pad help alone',()=>{
 const help=new Script(files('ui/pause-menu.js')+'\n;pauseHelp');
 for(const active of [false,true])for(const mode of ['keyboard','touch','pad']){
   const html=help.runInNewContext({Online:{active},touchUI:mode==='touch',padActive:mode==='pad',
     PadHud:{guide:[['伙伴',['LB + RB','切换伙伴']]]}})();
   assert.doesNotMatch(html,/Shift\s*\+\s*1/);
   if(mode==='keyboard')assert.match(html,/\[ \/ \].*伙伴，左键放出/);
   else assert.doesNotMatch(html,/\[ \/ \]/)
 }
});
test('both bracket keys cycle through occupied companion slots without Shift, including a fourth slot',()=>{
 const c={guard:{slot:4},vehicle:null,race:null,director:false,paused:false,gate:'',max:Math.max,
   beltPick(){},toast(){},sfx(){},syncUI(){}};
 const orbs=new Script(files('orbteam.js')+'\n;OrbTeam').runInNewContext(c);
 orbs.importData({rev:1,count:1,slots:[{name:'A'},null,null,{name:'B'}]},c.guard);
 for(const [key,expected] of [['BracketRight','A'],['BracketRight','B'],['BracketLeft','A'],['BracketLeft','B']]){
   assert.ok(orbs.key({preventDefault(){},shiftKey:false},key));
   assert.equal(orbs.selected().name,expected)
 }
});
test('English UI keeps the bumper and companion actions readable, with controller-specific instructions after switching inputs',()=>{
 const c={window:{parkLanguage:{en:false},addEventListener(){}},MutationObserver:class{},
   document:{createElement:()=>({}),body:{append(){}}},padActive:false,vehicle:null,shootout:false};
 const {UI,PadHud}=new Script(files('uiLanguage.js','padhud.js')+'\n;({UI,PadHud})').runInNewContext(c);
 const keys='[ / ] 切换伙伴，左键放出';
 assert.equal(PadHud.format('teach',keys),keys);
 c.padActive=true;assert.match(PadHud.format('teach',keys),/LB \+ RB.*伙伴.*RT/);
 c.window.parkLanguage.en=true;
 assert.equal(UI.text('切换伙伴，左键放出'),'Cycle companions. Left-click to deploy.');
 assert.equal(UI.text('E 玩碰碰车'),'E Ride bumper cars');
 assert.match(PadHud.format('teach',keys),/LB \+ RB.*companions.*RT Deploy/)
});
