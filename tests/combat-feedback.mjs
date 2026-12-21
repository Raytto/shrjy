// node tests/combat-feedback.mjs <previewHost.exe> [width height]
// Run the shipped client in WebView2. No network or synthetic DOM geometry.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

function fixture(){
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 BasinRain.choose(1);guard.touring=true;guard.learn=false;guard.nextIn=3600;mutedUI=false;
 if(W<950){touchUI=true;mouseMode=false}
 syncUI();display(.016);
 const check=(v,s)=>{if(!v)throw Error(s)};
 const read=()=>{
   const rows=[],draw=pen.fillText;
   pen.fillText=function(s,x,y,...extra){
     if(/^(生命|护甲|头盔|HP|Armor|Helmet|−)/.test(s))
       rows.push({s,x,y,w:pen.measureText(s).width,alpha:pen.globalAlpha});
     return draw.call(this,s,x,y,...extra)
   };
   try{drawMarkers()}finally{pen.fillText=draw}
   return rows
 };
 const box=GameTips.feed();
 window.tipStart=()=>{
   GameTips.reset();
   window.tip('这里不能使用武器');window.tip('这里不能使用武器');
   toast('靠近载具');Online.notice('护甲生效');
   check(box.childElementCount===3,'held key coalescing / immediate stacking');
   check(box.firstElementChild.getAnimations().some(a=>a.effect.getTiming().delay===3000),'3s hold');
   return {touchUI,width:W,height:H}
 };
 window.tipRows=()=>{
   const rows=Array.from(box.children,n=>n.getBoundingClientRect());
   check(rows.length===3&&rows.every((r,i)=>r.left>=0&&r.right<=W&&r.top>=0&&(!i||r.top>=rows[i-1].bottom)),'stack clipped or overlapped');
   check(abs(rows[2].bottom-H*.4)<2,'anchor');
   check(getComputedStyle(box).pointerEvents==='none'&&getComputedStyle(box).visibility==='visible','visible and click-through');
   const node=box.lastElementChild,anim=node.getAnimations().find(a=>a.effect.getTiming().delay===3000);
   anim.pause();anim.currentTime=3280;
   const mid=node.getBoundingClientRect(),opacity=+getComputedStyle(node).opacity;
   check(opacity>0&&opacity<1&&(!matchMedia('(prefers-reduced-motion: no-preference)').matches||mid.y<rows[2].y),'upward fade');
   anim.play();
   return {tips:rows.length,hold:3000,opacity,lift:rows[2].y-mid.y}
 };
 const pt=camera.getWorldDirection(V()).multiplyScalar(11).add(camera.position);
 const p={id:'one',x:pt.x,y:pt.y-1.36,z:pt.z,hp:80,warp:0};
 const send=(impactId,hpLoss,armorLoss,extra={})=>FieldNet.receive({t:'field.hit',id:p.id,
   impactId,hpLoss,armorLoss,amount:hpLoss+armorLoss,...extra});
 window.realLoss=()=>{
   check(!box.firstChild,'expiry');labels.length=0;Online.peers.set(p.id,p);
   tip('护甲生效');
   send(1,2,14);send(1,2,14);send(2,0,0);send(3,6,3,{id:'absent'});
   check(labels.length===1,'replayed, empty or unknown target');
   const rows=read(),[hp,armor]=rows,head=projected(p.x,p.y+1.94,p.z);
   check(rows.length===2&&hp.s==='生命 −2'&&armor.s==='护甲 −14','two receipts on one hit');
   check(hp.y===armor.y&&hp.x+hp.w<armor.x&&hp.x>=0&&armor.x+armor.w<=W,'split alignment');
   check(abs((hp.x+armor.x+armor.w)/2-head.x)<2&&hp.y<head.y,'anchor');
   check(box.getBoundingClientRect().bottom<hp.y-6,'notice hides damage');
   return {split:rows.map(q=>q.s),x:head.x,top:hp.y}
 };
 window.moreLoss=()=>{
   const y=read()[0].y;
   battleEffects(.34);check(read()[0].y<y,'digit lift');
   send(4,0,6,{helmet:true});
   const many=read();
   check(many[0].s==='头盔 −6'&&many[0].y-many[1].y>=19,'consecutive hit stack');
   battleEffects(1.2);check(!labels.length,'digit expiry');
   send(5,7,0,{down:true});const fatal=read()[0];
   p.warp++;p.x+=420;
   check(fatal.s==='生命 −7'&&read()[0].x===fatal.x,'fatal hit followed an evacuation');
   battleEffects(1.2);p.x-=420;send(6,11,0);p.warp++;p.x+=420;
   check(read()[0]?.s==='生命 −11','warp');
   battleEffects(1.2);p.x-=420;
   FieldNet.receive({t:'field.hit',id:p.id,amount:9});
   check(read()[0].s==='−9','legacy receipt guessed a damage type');
   battleEffects(1.2);GameTips.reset();
   toast('长提示',7);check(box.firstChild.style.getPropertyValue('--tip-hold')==='7000ms','long feedback');
   GameTips.reset();toast('楼梯',2,true);check(!box.firstChild&&timedHint,'context prompt duplicated');
   window.parkLanguage.set(true);tip('这里不能使用武器');
   check(box.firstChild.textContent==='Weapons cannot be used here','translation');
   send(7,11,5);
   const en=read().map(q=>q.s);check(en.join(',')==='HP −11,Armor −5','translated split');
   return {helmet:many[0].s,english:en,fatal:fatal.s}
 };
 window.localLoss=()=>{
   window.parkLanguage.set(false);GameTips.reset();battleEffects(1.2);
   const n=spawnMob('web',pt.x,pt.z);
   n.hp=7;
   wound(n,500);check(n.hp===7&&!labels.length,'spawn immunity');
   n.spawn=0;n.net=true;wound(n,500);check(n.hp===7&&!labels.length,'predicted network damage');
   n.net=false;wound(n,500,'direct',true);
   check(n.dead&&labels.filter(q=>q.impact).length===1&&labels.find(q=>q.impact).impact.hpLoss===7,'overkill');
   wound(n,500);check(labels.filter(q=>q.impact).length===1,'dead target');
   const wild={...n,hp:6,wild:true,dead:false,height:1.2,color:0x89ffee};
   wound(wild,3);check(wild.hp===3&&labels.at(-1).impact.hpLoss===3,'wild actual damage');
   return {overkill:7,wild:3,error:renderer.getContext().getError()}
 }
}

const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'feedback-'));
const source=unpack(build()).replace('\n})();</script>',()=>'\n('+fixture+')();\n})();</script>');
const page=join(root,'game.html'),steps=join(root,'steps.txt');
writeFileSync(page,pack(source));
for(const [w,h] of process.argv[3]?[process.argv.slice(3,5)]:[[1100,650],[375,812],[740,360]]){
 const id=w+'x'+h;
 writeFileSync(steps,['tipStart()',':wait 320',':grab '+join(root,id+'-tips.png'),'tipRows()',
   ':until !document.getElementById("onToasts").firstChild','realLoss()',':wait 320',
   ':grab '+join(root,id+'-split.png'),'moreLoss()',':wait 300',':grab '+join(root,id+'-en.png'),'localLoss()'].join('\n'));
 const res=spawnSync(process.argv[2],[page,steps,String(w),String(h),join(root,'profile')],{encoding:'utf8',timeout:150000,windowsHide:true});
 writeFileSync(join(root,id+'.log'),res.stdout+'\n'+res.stderr);
 console.log(root,id);
 if(res.error)throw res.error;
 assert.equal(res.status,0,res.stderr);
 const lines=res.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 const [boot,...data]=lines.map(JSON.parse);
 assert(boot[1]);assert.equal(data.length,5);
 for(const row of data)assert.equal(typeof row,'object',String(row));
 assert.equal(data.at(-1).error,0);
 console.log('PASS',JSON.stringify(data))
}
