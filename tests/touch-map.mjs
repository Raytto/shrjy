// Exercise the production tour through the map, with a real CSS viewport for
// each size. The outer page resizes the iframe. Its game is loaded unchanged.
import {build} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'touch-map-'));
const path=join(dir,'check.html'),steps=join(dir,'steps.txt');
const sizes=[[844,390],[740,360],[568,320],[590,320],[612,320],[600,360],[720,340],[756,370],[808,355],[640,320],[640,360],[600,400],[600,520],[667,375],[812,375],[896,414],[1024,398],[1136,398],[1024,768],[920,430],[935,431],[944,385],[915,412],[932,460],[1024,490],[1136,524],[1024,640],[1366,768],[320,520],[340,580],[360,600],[375,667],[390,844],[480,800],[540,960],[360,640],[540,720],[768,1024]];
function run(){
 const f=document.querySelector('iframe'),w=f.contentWindow,doc=w.document;
 w.addEventListener('error',e=>window.faults.push(e.message));
 w.addEventListener('unhandledrejection',e=>window.faults.push(String(e.reason)));
 const $=id=>doc.getElementById(id);
 window.pick=id=>$(id)?.click();
 window.awaitSize=(x,y)=>w.innerWidth===x&&w.innerHeight===y;
 window.resizeToTest=(x,y)=>{f.width=x;f.height=y};
 window.startTour=()=>{
   const p=$('world');
   for(const type of ['pointerdown','pointercancel'])p.dispatchEvent(new w.PointerEvent(type,{
     pointerType:'touch',pointerId:11,isPrimary:true,clientX:w.innerWidth/2,clientY:w.innerHeight/2,bubbles:true,cancelable:true
   }));
   pick('atlasQuick')
 };
 window.tourRoute=()=>{
   const b=[...$('siteRows').querySelectorAll('button')].find(e=>e.innerText.includes('天府大道 · 南行'));
   b.click();
   if($('driveHere').hidden||$('driveHere').disabled)throw Error('No active tour button');
   pick('driveHere')
 };
 window.metrics=()=>{
   const b=$('atlasQuick'),i=b.querySelector('.mapLink');
   const box=e=>e.getBoundingClientRect(),r=box(b),p=box(i);
   const obscured=[];
   for(const id of ['frameHP','pilot','wearOpen','waveBadge','stick','driveNow','rideCall','raidNav','nextWave']){
      if(!$(id))continue;
      const a=box($(id));
      if(a.width>0&&a.height>0&&a.right>r.left&&a.left<r.right&&a.top<p.bottom&&a.bottom>r.top)obscured.push(id)
   }
   const suit=$('wearOpen'),g=box(suit);
   if(g.width&&!suit.contains(doc.elementFromPoint(g.left+g.width/2,g.top+g.height/2)))obscured.push('equipment tap');
   for(const id of ['rideCall','driveNow']){
     const e=$(id);if(!e)continue;
     const a=box(e);
     if(a.width&&a.bottom>g.top&&a.top<g.bottom&&a.right>g.left&&a.left<g.right)obscured.push('equipment over '+id)
   }
   const taps=[r,p].map(q=>b.contains(doc.elementFromPoint(q.left+q.width/2,q.top+q.height/2)));
   const row=[w.innerWidth,w.innerHeight,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(p.bottom),taps,obscured];
   return row
 };
 window.useLink=label=>{
   const q=(label?$('atlasQuick').querySelector('.mapLink'):$('atlasQuick')).getBoundingClientRect();
   doc.elementFromPoint(q.left+q.width/2,q.top+q.height/2).click()
 };
 window.inMap=()=>!$('sheet').hidden&&$('sheet').classList.contains('map');
 window.go=()=>doc.querySelector('[data-go=unlocked]')?.click();
 window.readyDrive=()=>!!$('stick')?.clientWidth&&$('battle').classList.contains('driving');
}
const game=JSON.stringify(build().toString()).replaceAll('<','\\u003c');
writeFileSync(path,'<!doctype html><meta charset="utf-8"><title>Touch map</title><body style="margin:0;background:#234"><i id="splash"></i><i id="loadRetry" hidden></i><iframe style="border:0;display:block" width="844" height="390"></iframe><script>'+
 'const frame=document.querySelector("iframe");frame.onload=()=>{('+run+')();const watch=setInterval(()=>{if(frame.contentDocument.getElementById("splash")?.hidden){clearInterval(watch);document.getElementById("splash").hidden=true}},80)};frame.srcdoc='+game+';</script>');
const lines=["pick('playNow')",':wait 600','go()',':wait 300','startTour()',':until inMap()','tourRoute()',':until readyDrive()',':wait 700'];
for(const [x,y] of sizes){
 lines.push('resizeToTest('+x+','+y+')',':until awaitSize('+x+','+y+')',':wait 180','metrics()');
 if([844,740,568,390,935,320].includes(x))lines.push(':grab '+join(dir,x+'x'+y+'.png'))
}
lines.push('resizeToTest(844,390)',':wait 260','useLink(false)',':until inMap()',"pick('atlasClose')",':until !inMap()',
  ':wait 280','useLink(true)',':until inMap()',':grab '+join(dir,'map.png'),'inMap()');
writeFileSync(steps,lines.join('\n'));console.log(dir);
const p=spawnSync(process.argv[2],[path,steps,'1152','1050',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:132000});
writeFileSync(join(dir,'out.txt'),p.stdout+'\n'+p.stderr);
if(p.error)throw p.error;
const a=p.stdout.trim().split(/\r?\n/);
assert.ok(!a.some(l=>l.includes('ERROR ')),a.filter(l=>l.includes('ERROR ')).join('\n').slice(0,420));
const rows=a.filter(l=>/^\[\d+,/.test(l)).map(l=>JSON.parse(l));
console.log(JSON.stringify(rows));
assert.equal(p.status,0,p.stdout.slice(-680));assert.equal(a.at(-1),'Check [[],0]');
assert.equal(rows.length,sizes.length);assert.equal(a.at(-2),'true');
for(const [i,[x,y,left,top,width,bottom,taps,bad]] of rows.entries()){
 assert.deepEqual([x,y],sizes[i]);
 assert.ok(width>=64&&left>=0&&top>0&&bottom<=y&&taps.every(Boolean),'Covered map hit area '+x+'x'+y);
 assert.deepEqual(bad,[],'Map overlaps another control '+x+'x'+y)
}
console.log('PASS',sizes.length,'touch viewports, map centre and map label, open map from driving.');
