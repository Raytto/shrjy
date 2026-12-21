import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
import {strict as assert} from 'node:assert';

const source=readFileSync(new URL('../src/input/pointer-lock.js',import.meta.url),'utf8');
const from=source.indexOf('let touchSightUntil='),to=source.indexOf('function syncLook()',from);
assert.ok(from>0&&to>from);
function make(settings={}){
 const nodes={cross:{hidden:true,style:{}},mobileTip:{hidden:false}};
 const v={touchUI:true,mouseMode:false,padActive:false,gate:null,paused:false,freeCursor:false,
   aiming:false,handFire:false,placeLatch:false,director:false,vehicle:null,race:null,
   t:1800,performance:{now:()=>v.t},$:id=>nodes[id],nodes,...settings};
 vm.runInNewContext(source.slice(from,to),v);
 v.shown=()=>!nodes.cross.hidden&&nodes.cross.style.opacity==='1';
 v.step=ms=>{v.t+=ms;v.syncSight();return v.shown()};
 return v
}
test('a mobile shot keeps the reticle for three seconds without holding zoom',()=>{
 const v=make();
 assert.equal(v.step(0),false);
 v.setAim(true);v.setAim(false);assert.equal(v.shown(),false);
 v.setAim(true);v.afterShot();v.setAim(false);
 assert.equal(v.aiming,false);assert.equal(v.step(2900),true);
 v.afterShot();assert.equal(v.step(2999),true);
 assert.equal(v.step(1),false);
 v.setAim(true);v.afterShot();assert.equal(v.step(3125),true);
 v.setAim(false);assert.equal(v.shown(),false)
});
test('a computer, controller or desktop touch display uses explicit aim only',()=>{
 for(const device of [{touchUI:false,mouseMode:true},{padActive:true},{mobileTip:true},{mouseMode:true}]){
   const v=make(device);
   v.nodes.mobileTip.hidden=!!device.mobileTip;
   v.afterShot();assert.equal(v.shown(),false);
   v.setAim(true);v.afterShot();assert.equal(v.step(4500),true);
   v.setAim(false);assert.equal(v.shown(),false);
   v.afterShot();assert.equal(v.step(1),false)
 }
});
test('device changes and cancellation discard previous touch assistance',()=>{
 const v=make();
 v.afterShot();assert.ok(v.shown());
 v.padActive=true;assert.equal(v.step(20),false);
 v.padActive=false;assert.equal(v.step(20),false);
 v.afterShot();v.clearButtons();assert.equal(v.step(30),false);
 for(const block of [{race:true},{vehicle:{circuitTest:true}},{vehicle:{onlineRace:true}},
      {paused:true},{gate:'phone'},{gate:'cake'},{director:true},{freeCursor:true}]){
   const p=make(block);p.setAim(true);p.afterShot();assert.equal(p.step(5),false)
 }
});
