// node tests/map-clarity.mjs <previewHost.exe> [--small]
// Local WebView2. Exercise actual map surfaces, not a screenshot resize.
// The reference mode replaces only the base layer with its old bitmap.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function exercise(){
 capturing=true;soundOn=false;
 const view=CityChart.draw;
 const old=g=>g.drawImage(chartTexture,west,north,mapW,mapH);
 const n=x=>Math.round(x*1000)/1000;
 const now=()=>performance.now();
 const check=(ok,info)=>{if(!ok)throw Error(JSON.stringify(info))};
 const safely=fn=>(...a)=>{try{return fn(...a)}catch(e){return {error:e.message,where:e.stack?.slice(0,260)}}};
 const box=[520,-1580],centre=[456,-1512];
 const phases={river:box,centre:[-70,122],west:[-2365,Peak.summit.z],
   south:[-21,1871],ridge:[20955,-896],oldtown:[-410,-2090],eu:[22125,-985]};
 function summary(a){
   const b=[...a].sort((x,y)=>x-y);
   return [n(b[b.length>>1]),n(b[floor(.95*b.length)]),n(b.at(-1)),b.filter(x=>x>33.4).length]
 }
 window.mapStart=safely(touch=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12.25,true);
   if(touch){touchPinned=touchUI=true;mouseMode=false;adjustBudget(2,'touch UI simulation',true)}
   BasinRain.choose(1);mutedUI=false;syncUI();
   const [x,z]=centre;
   Object.assign(player,{x,z,y:floorAt(x,2,z)+.06,a:0,p:0,vx:0,vy:0,vz:0});
   display(1/60);
   const canvas=document.createElement('canvas'),w=660,h=462;
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const categories=Object.keys(AtlasPlaces.types);
   for(const kind of categories){
     check(AtlasMarks.path(kind) instanceof Path2D,['missing glyph',kind]);
     ctx.stroke(AtlasMarks.path(kind));
     check(!AtlasMarks.icon(kind).includes('undefined'),['invalid icon',kind])
   }
   check(categories.includes('beach')&&AtlasMarks.path('beach')!==AtlasMarks.path('other'),'volleyball symbol');
   check(AtlasMarks.path('new-category')===AtlasMarks.path('other')&&
     AtlasMarks.icon('new-category')===AtlasMarks.icon('other'),'unnamed marker fallback');
   const rows=[];
   function measure(fn,u,v,s){
     let rasters=0,paths=0;
     const image=ctx.drawImage,line=ctx.stroke;
     ctx.drawImage=function(...a){rasters++;return image.apply(this,a)};
     ctx.stroke=function(...a){paths++;return line.apply(this,a)};
     const was=seed;
     ctx.setTransform(s,0,0,s,w*.5-u*s,h*.5-v*s);
     ctx.clearRect(u-w/s,v-h/s,2*w/s,2*h/s);
     fn(ctx,u,v,w/(2*s),h/(2*s),s);
     ctx.drawImage=image;ctx.stroke=line;
     check(was===seed,'RNG changed');
     const p=ctx.getImageData(0,0,w,h).data;
     // Squared neighbour gradients on the same geometric base, before
     // marker labels, buildings and grid lines can affect the result.
     let sum=0,peak=0,edges=0;
     for(let j=2;j<h-2;j++)for(let i=2;i<w-2;i++){
       const k=4*(i+j*w);
       if(!p[k+3])continue;
       for(const skip of [4,w*4]){
         if(!p[k+skip+3])continue;
         const d=abs(p[k]-p[k+skip])+abs(p[k+1]-p[k+skip+1])+abs(p[k+2]-p[k+skip+2]);
         sum+=d*d;peak=max(peak,d);if(d>100)edges++
       }
     }
     return [rasters,paths,n(sum/(w*h)),peak,edges]
   }
   for(const [place,u,v,s] of [['river',...box,.18],['river',...box,.64],['river',...box,1.09],
      ['river',...box,2.14],['river',...box,4],['river',...box,12],
      ['software',-139,34,2.1],['coast',73,1807,2.2],['north',-329,-3120,2.5]]){
     const a=measure(old,u,v,s),b=measure(view,u,v,s);
     rows.push([place,s,a,b]);
     if(s>.22)check(!b[0]&&b[1]>0,['magnified image',place,s,a,b]);
     if(place==='river'&&s>=1)check(b[2]>a[2]*1.25,['edge contrast',place,s,a,b])
   }
   return {measures:rows,categories:categories.length,size:[innerWidth,innerHeight],touch:touchUI}
 });
 window.mapMini=safely(before=>{
   CityChart.draw=before?old:view;
   const [x,z]=centre;
   const costs=[],wall=[];
   let last=0;
   function frame(t){
     try{
       const start=now();mapHUD(x+costs.length*.21,z-costs.length*.11,costs.length*.013);
       if(last){costs.push(now()-start);wall.push(t-last)}
       last=t;
       if(costs.length<60){requestAnimationFrame(frame);return}
       mapHUD(x,z,.07);
       window.miniReady={before,cost:summary(costs),interval:summary(wall)}
     }catch(e){window.miniReady={error:e.message}}
   }
   window.miniReady=null;requestAnimationFrame(frame);return true
 });
 window.mapShot=safely((place,scale,before=false)=>{
   CityChart.draw=before?old:view;
   if(!atlasView)openAtlas(1811);
   const [x,z]=phases[place];
   atlasView.center(x,z,scale);
   const v=atlasView.view,c=$('atlasCanvas');
   check(v.s>0&&c.width>0&&v.x===x&&v.z===z,['view',v]);
   return {place,before,scale:n(v.s),width:c.width,height:c.height}
 });
 window.mapMove=safely(()=>{
   const {x,z,s}=atlasView.view,c=$('atlasCanvas'),rect=c.getBoundingClientRect();
   const at={clientX:rect.left+rect.width*.5,clientY:rect.top+rect.height*.5,pointerType:'touch',pointerId:34,bubbles:true,cancelable:true};
   c.dispatchEvent(new WheelEvent('wheel',{...at,deltaY:-154}));
   c.dispatchEvent(new PointerEvent('pointerdown',at));
   for(const type of ['pointermove','pointerup'])c.dispatchEvent(new PointerEvent(type,{...at,clientX:at.clientX-57,clientY:at.clientY+31}));
   const moved=atlasView.view;
   check(moved.s>s&&moved.x>x&&moved.z<z,['movement',moved]);
   return {panned:[n(moved.x-x),n(moved.z-z)],zoom:[n(s),n(moved.s)]}
 });
 window.mapTrace=safely((before=false,place='river')=>{
   const overall=[],base=[],frames=[];
   let last=0,time=0;
   const [u,v]=phases[place];
   CityChart.draw=(...args)=>{const start=now();(before?old:view)(...args);time+=now()-start};
   window.mapReady=null;
   function frame(t){
     try{
       const start=now(),a=overall.length*.073;
       time=0;
       atlasView.center(u+90*sin(a),v-66*cos(a),1.85+1.35*sin(a));
       if(last){overall.push(now()-start);base.push(time);frames.push(t-last)}
       last=t;
       if(overall.length<90){requestAnimationFrame(frame);return}
       CityChart.draw=view;
       window.mapReady={before,place,canvas:summary(overall),base:summary(base),interval:summary(frames)}
     }catch(e){window.mapReady={error:e.message}}
   }
   requestAnimationFrame(frame);return true
 })
}
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'map-clarity-'));
const page=join(root,'game.html'),script=join(root,'calls.txt');
const html=unpack(build()).replace('\n})();</script>',()=> '\n('+exercise.toString()+')();\n})();</script>');
writeFileSync(page,pack(html));
const grab=k=>[':wait 155',':grab '+join(root,k+'.png')];
const commands=['mapStart('+process.argv.includes('--small')+')'];
for(const before of [true,false]){
 commands.push('mapMini('+before+')',':until !!window.miniReady','window.miniReady',...grab(before?'mini-before':'mini-after'))
}
for(const before of [true,false])commands.push('mapShot("river",1.92,'+before+')',...grab(before?'river-before':'river-after'));
commands.push('mapMove()',...grab('river-moved'));
for(const [before,place] of [[true,'river'],[false,'river'],[false,'ridge']]){
 commands.push('mapTrace('+before+',"'+place+'")',':until !!window.mapReady','window.mapReady')
}
for(const [place,scale] of [['ridge',1.37],['west',1.47],['centre',3.4],['south',2.37],['eu',.37],['oldtown',1.97]]){
 commands.push('mapShot("'+place+'",'+scale+')',...grab(place))
}
writeFileSync(script,commands.join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,...(process.argv.includes('--small')?['812','390']:['1440','810']),join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:165000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
console.log(root,p.status,p.stderr.slice(-350));
const lines=p.stdout.trim().split(/\r?\n/);
for(const line of lines)console.log(line.slice(0,1120));
assert.equal(p.status,0);
assert.equal(lines.at(-1),'Check [[],0]');
const reports=lines.filter(v=>v.startsWith('{')).map(v=>JSON.parse(v));
assert.ok(!reports.some(v=>v.error));
assert.ok(reports.some(v=>v.measures?.length===9)&&reports.some(v=>v.panned)&&reports.filter(v=>v.interval).length===5);
console.log('PASS map base, rotated HUD, atlas zoom, panning, mountain contours');
