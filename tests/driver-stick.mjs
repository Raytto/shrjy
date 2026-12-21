// Run a real delivery using the stick on the street HUD. Keep the same
// order, destination, service receipts and payment checks as driver-online.
import assert from 'node:assert/strict';
import journey from './driver-online.mjs';

function touch(){
 const world=document.getElementById('world');
 for(const type of ['pointerdown','pointercancel'])world.dispatchEvent(new PointerEvent(type,{
   pointerType:'touch',clientX:innerWidth/2,clientY:innerHeight/2,pointerId:79,bubbles:true,cancelable:true
 }))
}
function checkMap(){
 const $=id=>document.getElementById(id);
 const controls=['atlasQuick','onMobile','streetTask','wearOpen','waveBadge','stick','frameHP','pilot'];
 const boxes=controls.map(id=>$(id).getBoundingClientRect());
 for(const [i,a] of boxes.entries()){
   const id=controls[i];
   if(!a.width||!a.height)throw Error('No box for '+id);
   if(i<4&&!$(id).contains(document.elementFromPoint(a.left+a.width/2,a.top+a.height/2)))throw Error('Blocked '+id);
   for(const [j,b] of boxes.slice(0,i).entries()){
     if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)throw Error(id+' overlaps '+controls[j])
   }
 }
 const b=$('atlasQuick'),r=b.querySelector('.mapLink').getBoundingClientRect();
 const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 if(!b.contains(hit))throw Error('Map label covered');
 hit.click();
 return 'touch-map-ok'
}
function move(){
 const $=id=>document.getElementById(id),stick=$('stick'),box=stick.getBoundingClientRect();
 const x=box.x+box.width/2,y=box.y+box.height/2;
 for(const offset of [-.45,0,.45]){
   if(!stick.contains(document.elementFromPoint(x,y+offset*box.height)))throw Error('Thumb travel blocked')
 }
 const send=(type,axis)=>stick.dispatchEvent(new PointerEvent(type,{
   pointerId:80,pointerType:'touch',bubbles:true,clientX:x,clientY:y+box.height*axis,buttons:type==='pointerup'?0:1,cancelable:true
 }));
 send('pointerdown',0);
 let braking=false;
 const start=performance.now();
 window.doneDriving=false;
 const loop=setInterval(()=>{
   const txt=$('streetProgress').textContent;
   const speed=parseFloat($('speedBox').textContent)/3.6;
   const d=+(txt.match(/(\d+) m/)||[0,0])[1];
   const timeout=performance.now()-start>26000;
   if(d<Math.max(12,5+speed*speed/18)||timeout)braking=true;
   /* In the final 12 m the distance becomes a brake instruction.
      Keep the stick pulled until the speedometer actually reaches rest. */
   if(braking&&(speed<.75||timeout||$('receiptDone'))){
      send('pointerup',0);clearInterval(loop);window.doneDriving=true;return
   }
   send('pointermove',braking ? .47 : speed<12 ? -.47 : 0)
 },55);
 return 'stick-driving'
}
const call=fn=>'('+fn.toString().replace(/[\n\r]/g,' ')+')()';
export default async function(host){
 const {wait,until,snap,click}=host;
 const [w,h]=process.argv.includes('compact')?[740,360]:[844,390];
 return journey(host,{
   size:[w,h],
   map:[call(touch),wait(420),snap('cab-rider'),call(checkMap),until('document.querySelector("#atlasCanvas")'),
     wait(380),snap('cab-map-touch'),click('#atlasClose'),wait(350)],
   drive:call(move),
   check(log){
     assert.match(log,/touch-map-ok/);assert.match(log,/stick-driving/)
   }
 })
}
