// node tests/skyline-view.mjs <previewHost.exe> [--source <frozen packed page>] [--shots-only]
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function probe(){
 capturing=true;soundOn=false;
 const dt=1/60,now=()=>performance.now(),n=x=>Math.round(x*100)/100;
 const gl=renderer.getContext(),pixel=new Uint8Array(4);
 const finish=()=>gl.readPixels(3,3,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
 const wrap=fn=>(...args)=>{try{return fn(...args)}catch(e){return {error:e.message,stack:e.stack?.slice(0,440)}}};
 const stats=()=>{
   const s=CDPlaces.stats();
   return {tier:budget.tier,quality,render:[canvas.width,canvas.height],far:camera.far,
     cam:camera.position.toArray().map(n),skyline:Skyline.stats(),
     vista:CDRoads.vista?.stats(),queue:CDRoads.stats()?.queued,
     distant:CDPlaces.sites.filter(s=>s.outline?.visible).map(s=>[s.name,s.outline.geometry.index.count/3]),
     landmark:[s.visible,s.triangles],
     tris:renderer.info.render.triangles,calls:renderer.info.render.calls,gl:gl.getError()}
 };
 const c={type:'rig',support:2,rig:true,x:-582.794,y:235,z:-361.68,a:-.024,sp:1.3889,turn:0,roll:0,pitch:0,
   vx:0,vy:0,vz:0,slip:0,door:0,bot:false,drive:0,step:0,trip:0,shot:1.3,dmg:0,light:0,locked:0,hull:230,hullMax:234};
 window.setupSky=wrap(()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;BasinRain.choose(1);mutedUI=true;
   syncUI();stepGame(.04);RigRide.mount(c,true);
   const points=CDPlaces.sites.filter(s=>s.h>65&&abs(s.x+590)<4700&&s.z< -1290)
     .map(s=>[s.name,round(s.x),round(s.z),round(s.h),s.base.geometry.index.count/3,s.far]);
   return {points,camera:CDData.lonlat(c.x,c.z),quality:budget.tier}
 });
 const setup=(tier,t,mode)=>{
   const air=mode!==0;
   if(tier!==budget.tier)adjustBudget(tier,'skyline QA',true);
   setHour(t,true);
   Object.assign(c,{x:-582.794,y:235,z:-361.68,a:-.024});
   if(mode===2)Object.assign(c,{x:19080,z:-1410,a:1.57,y:376});
   if(mode===3)Object.assign(c,{x:-2329,z:-4520,a:-1.56,y:360});
   if(mode===4)Object.assign(c,{x:-790,z:-6190,a:-.04,y:276});
   vehicle=air?c:null;
   Object.assign(player,{x:c.x,y:air?c.y:.08,z:c.z,a:c.a,p:mode===1?-.383:air?-.23:-.034,ground:!air,fly:false});
   modeCam=0;driveCam=c.a;lookFree=1.6;
   for(let i=0;i<14;i++)display(i===0?.34:dt);
   // Capturing pauses the normal post-frame pump. Warm the additional
   // inspection shots explicitly. The 235 m benchmark stays unchanged.
   if(mode>=2){
     const saved=seed;
     try{
       for(let i=0;i<165;i++){
         if(mode===2)Longquan.pump?.(c.x,c.z,performance.now()+2.2);
         display(dt);
         if(i>=30&&!CDRoads.stats().queued&&!CDRoads.vista?.stats().pending)break
       }
     }finally{seed=saved}
   }
   finish()
 };
 window.skyShot=wrap((...args)=>{setup(...args);return stats()});
 window.skyRead=wrap(()=>{
   const samples=[],p=V(),M0=M();
   scene.traverseVisible(m=>{
     if(!m.isMesh||!m.geometry?.attributes?.position)return;
     const a=m.geometry.attributes.position,ids=m.geometry.index?.array;
     let n=0,minY=1e5;
     let hit=[];
     for(let idx=0;idx<(m.isInstancedMesh?m.count:ids?.length??a.count);idx++){
       if(m.isInstancedMesh){m.getMatrixAt(idx,M0);p.setFromMatrixPosition(M0)}
       else p.fromBufferAttribute(a,ids?ids[idx]:idx);
       p.applyMatrix4(m.matrixWorld);
       if(p.y<110)continue;
       const {x:X,y:Y,z:Z}=p;p.project(camera);
       if(p.z>1||Math.abs((p.x+1)*800-737)>7)continue;
       const y=(1-p.y)*488;
       if(y<202&&y>190){n++;if(hit.length<2)hit.push([round(X),round(Y),round(Z),idx])}
       minY=Math.min(minY,Math.round(y))
     }
     if(n)samples.push([m.name,n,minY,hit])
   });
   return {samples}
 });
 const summarize=v=>{
   const q=[...v].sort((a,b)=>a-b);
   return [n(q[q.length>>1]),n(q[floor(q.length*.95)]),n(q.at(-1)),v.filter(x=>x>33.4).length]
 };
 window.skyFrames=wrap((tier,air,count=120)=>{
   setup(tier,7+1/60,air);
   window.skyResult=null;
   let last=0,i=0;
   const raw=[],cpu=[],tris=[];
   function frame(){
     try{
       const start=now();
       const o=vehicle||player;
       const along=(air?1.8:.18)*i;
       o.z=-361.68-along;o.x=-582.794-.024*along;
       driveCam=o.a=-.024+.107*sin(i*.049);display(dt);
       if(i>10){cpu.push(now()-start);raw.push(start-last);tris.push(renderer.info.render.triangles)}
       i++;last=start;
       if(raw.length<count)return requestAnimationFrame(frame);
       finish();
       window.skyResult={...stats(),air,frames:count,cpu:summarize(cpu),ms:summarize(raw),maxTri:max(...tris)}
     }catch(e){window.skyResult={error:e.message,stack:e.stack?.slice(0,400)}}
   }
   requestAnimationFrame(frame);return 'measuring'
 })
}
const source=process.argv.indexOf('--source');
const shots=process.argv.includes('--shots-only');
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'skyline-'));
const packed=source>0?readFileSync(process.argv[source+1],'utf8'):build();
const page=join(root,'sky.html'),script=join(root,'script.txt');
const html=unpack(packed).replace('\n})();</script>',()=> '\n('+probe.toString()+')();\n})();</script>');
assert.ok(html.includes('window.skyFrames=wrap'));
writeFileSync(page,pack(html));
const commands=['setupSky()'];
const capture=(slug,...a)=>commands.push('skyShot('+a.join(',')+')',':wait 146',':grab '+join(root,slug+'.png'));
for(const q of [3,0,6]){
 capture('dawn-'+q,q,7+1/60,1);capture('noon-'+q,q,13.5,1);capture('ground-'+q,q,7+1/60,0);
 if(!shots)for(const mode of [1,0])commands.push('skyFrames('+q+','+mode+')',':until !!window.skyResult','window.skyResult')
 if(q===3&&!shots){
   capture('dawn-settled',q,7+1/60,1);capture('noon-settled',q,13.5,1)
 }
}
for(const [title,i] of [['longquan',2],['west',3],['north',4]])capture(title,3,13.5,i);
const trace=process.argv.includes('--trace');
if(trace)commands.splice(1,commands.length,'skyShot(3,7.0166667,1)','skyRead()');
writeFileSync(script,commands.join('\n')+'\n');console.log('sky',root,Buffer.byteLength(packed));
if(process.argv.includes('--build-only'))process.exit(0);
const p=spawnSync(process.argv[2],[page,script,'1600','976',join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:165000,maxBuffer:3200000});
if(p.error)throw p.error;
writeFileSync(join(root,'view.log'),p.stdout+'\n'+p.stderr);
const rows=p.stdout.trim().split(/\r?\n/);
const data=rows.filter(v=>v.startsWith('{')).map(v=>JSON.parse(v));
for(const r of data)if(r.frames||r.error||r.camera)console.log(JSON.stringify(r.points?{sites:r.points.length,loc:r.camera}:{...r,distant:r.distant?.length}));
console.log(rows.at(-1));assert.equal(p.status,0,p.stderr.slice(-360));
assert.equal(rows.at(-1),'Check [[],0]');assert.ok(data.length>=(trace?3:13)&&data.every(r=>!r.error&&!r.gl));
assert.equal(data.filter(d=>d.frames).length,shots||trace?0:6);
if(source<0)for(const r of data.filter(d=>d.frames)){
 assert.ok(r.far>9000&&r.distant.some(([name,n])=>name.includes('成都银泰中心')&&n>0));
 assert.ok(r.vista.drawn>0&&r.vista.roads>0&&r.vista.tiles<=1120);
 assert.equal(r.skyline[2],0,'skyline instance overflow')
}
