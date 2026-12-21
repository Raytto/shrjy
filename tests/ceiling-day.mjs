// Compare the same noon frame with and without this building's diffuse
// ceiling pools. Fixtures, neighbours and sunlight stay in both passes.
import { build, pack, unpack } from '../build.mjs';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function inspectRooms(){
 capturing=true;modeCam=0;soundOn=false;
 function restart(){
   beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(13,true);skyTime.weather=0;
   for(const id of ['hud','battle','marks','grain','atlasQuick','mapTarget'])if($(id))$(id).hidden=true
 }
 restart();
 const locations={
   tea:[b=>b.kind==='tea',0,0,-.32],
   shop:[b=>b.kind==='shopfront'&&b.brand===590,0,-.37,.17],
   dining:[b=>b.kind==='shopfront'&&b.brand===594,0,-.37,.17],
   d4work:[b=>b.name==='软件园 D4',1,.115,.404],
   d4tea:[b=>b.name==='软件园 D4',1,-.289,.074],
   d7:[b=>b.name==='软件园 D7',7,-.3,.27],
   royal:[b=>b.kind==='royal',4,.21,.28],
   flat:[b=>b.name==='保利 · 创智锦城 · 1 栋',6,-.27,.32],
   tower:[b=>b.name==='太平洋保险金融大厦 · 1 栋',9,-.18,.24],
   czone:[b=>b.kind==='campusWing'&&b.H>14,1,-.25,.24],
   europe:[b=>b.hosts,1,.21,.25]
 };
 let current;
 function enter(key){
   const [match,n,u,v]=locations[key],b=houses.find(match);
   if(!b)throw Error('Missing '+key);
   const [x,z]=worldPair(b,b.w*u,b.d*v),goal=n*b.H/(b.storeys||b.levels);
   Interior.prime({x,y:goal+.2,z},7);
   const levels=[...new Set(b.all.filter(o=>o.type==='floor'&&!o.dead&&o.solid).map(o=>round((o.y+o.h*.5)*100)/100))];
   if(!n)levels.push(0);
   levels.sort((y,q)=>abs(y-goal)-abs(q-goal));
   let spot;
   for(const level of levels.slice(0,7)){
      for(let r=0;r<7&&!spot;r+=.5)for(let s=0;s<12&&!spot;s++){
         const X=x+r*sin(s*PI/6),Z=z+r*cos(s*PI/6);
         const ax=X-b.x,az=Z-b.z;
         if(abs(ax*b.co-az*b.si)>b.w*.5-.59||abs(az*b.co+ax*b.si)>b.d*.5-.59)continue;
         const y=floorAt(X,level+.04,Z,.19);
         if(abs(y-level)>.12||abs(y-goal)>4.81||obAt(X,y+.036,Z,.22,1.69,.16))continue;
         spot={x:X,y,z:Z}
      }
      if(spot)break
   }
   if(!spot)throw Error(key+' no standing spot '+JSON.stringify({goal,levels:levels.slice(0,8)}));
   const shop=b.kind==='shopfront';
   const [tx,tz]=worldPair(b,-u*b.w,shop?-.05*b.d:(v>0?-.33:.33)*b.d);
   Object.assign(player,spot,{a:atan2(tx-spot.x,spot.z-tz),p:.11,fly:false,swim:false,ground:true,stool:null});
   camera.position.set(spot.x,spot.y+1.62,spot.z);
   camera.lookAt(tx,spot.y+(shop?2.12:2.3),tz);camera.fov=74;camera.updateProjectionMatrix();camera.updateMatrixWorld();
   sim+=.34;shadowDirty=reflectDirty=true;current={b,key,spot};
   return report()
 }
 function paint(){
   daylight();for(const g of moving)g.mesh.count=0;
   drawGarden();renderTown();shadowsUnder();lampHalos();parkRealDraw(.016);Interior.draw();render()
 }
 const target=new T.WebGLRenderTarget(512,288),n=512*288;
 function capture(){
   const pixels=new Uint8Array(n*4);
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
   renderer.readRenderTargetPixels(target,0,0,512,288,pixels);
   renderer.setRenderTarget(null);return pixels
 }
 function report(){
   const {b,key,spot}=current;
   paint();
   const count=uniforms.ceilingCount.value,A=capture(),slots=uniforms.ceilingRows.value,save=slots.slice();
   let kept=0;
   for(const [i,a] of CeilingLight.active.entries())if(a.o.b!==b){
     slots.set(save.subarray(i*4,i*4+4),kept*4);kept++
   }
   uniforms.ceilingCount.value=kept;
   const B=capture();
   slots.set(save);uniforms.ceilingCount.value=count;
   let changed=0,peak=0,red=0,green=0,blue=0;
   for(let i=0;i<A.length;i+=4){
      const r=A[i]-B[i],g=A[i+1]-B[i+1],b=A[i+2]-B[i+2];
      if(max(r,g,b)>3)changed++;
      peak=max(peak,r,g,b);red+=r;green+=g;blue+=b
   }
   const own=CeilingLight.active.filter(a=>a.o.b===b&&!a.o.dead&&!a.o.falling);
   const tags=own.map(a=>uniforms.ceilingRows.value[CeilingLight.active.indexOf(a)*4+3]);
   const checksum=own.map(a=>[a.x,a.y,a.z,a.r.c].map(v=>round(v*1000))).flat().reduce((h,v)=>Math.imul(h^v,16777619)>>>0,2166136261);
   return {key,title:b.name,day:uniforms.cycle.value.x,count,owned:own.length,upper:spot.y,types:[...new Set(tags)],
      emitter:own[0]?.r.c.toString(16),record:own[0]?.o.interior?'interior':own[0]?.r.B===stat?'stat':'paged',
      changed,peak,rgb:[red,green,blue].map(v=>round(v/n*100)/100),checksum,error:renderer.getContext().getError()}
 }
 function align(){
   const {b}=current;
   let focus,score=1e5;
   for(const a of CeilingLight.active){
     if(a.o.b!==b||a.o.type!=='floor'||a.y<camera.position.y+.18)continue;
     const p=V(a.x,a.y,a.z).project(camera);
     const weight=abs(p.x)+abs(p.y)+a.d*(b.kind==='tea'?.065:.008)+(p.z>1?6:0);
     if(weight<score){focus=a;score=weight}
   }
   if(!focus)throw Error('No supporting floor '+b.name);
   camera.lookAt(focus.x,focus.y,focus.z);camera.updateMatrixWorld();paint();
   current.target=focus;current.pixels=capture();
   return {x:focus.x,y:focus.y,z:focus.z}
 }
 function cut(){
   const {o,x,y,z}=current.target;
   const before=uniforms.ceilingCount.value;
   explodePiece(o,V(x,y,z),4,false,true);
   Interior.flush();paint();
   const old=CeilingLight.active.some(a=>a.o===o||abs(a.x-x)+abs(a.y-y)+abs(a.z-z)<.025);
   const slack=CeilingLight.active.filter(a=>a.o.dead||a.o.falling).length;
   let changed=0;
   const next=capture();
   for(let i=132;i<156;i++)for(let j=232;j<280;j++){
      const k=4*(512*i+j);
      if(abs(current.pixels[k]-next[k])+abs(current.pixels[k+1]-next[k+1])+abs(current.pixels[k+2]-next[k+2])>24)changed++
   }
   return {before,after:uniforms.ceilingCount.value,dead:o.dead,old,slack,changed}
 }
 window.ceiling={enter,align,cut,rewind:()=>{restart();return true}}
}
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host));
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'ceiling-'));
const page=unpack(build()),ix=page.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(dir,'test.html'),pack(page.slice(0,ix)+'\n('+inspectRooms.toString()+')();\n'+page.slice(ix)));
const sites=['tea','shop','dining','d4work','d4tea','d7','royal','flat','tower','czone','europe'],damage=['tea','d7','flat','tower'];
const steps=[];
for(const key of sites){
 steps.push('ceiling.enter("'+key+'")',':grab '+key+'.png');
 if(damage.includes(key))steps.push('ceiling.align()',':grab '+key+'-intact.png','ceiling.cut()',':grab '+key+'-broken.png')
}
steps.push('ceiling.rewind()');
for(const key of damage)steps.push('ceiling.enter("'+key+'")','ceiling.align()',':grab '+key+'-restored.png');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log('Ceiling proof',dir);
try{
 const r=spawnSync(host,['test.html','steps.txt','1280','720','profile'],{cwd:dir,encoding:'utf8',timeout:190000,windowsHide:true});
 writeFileSync(join(dir,'proof.log'),(r.stdout||'')+(r.stderr||''));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-820));
 const lines=r.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 const rows=lines.map(s=>JSON.parse(s));
 assert(rows.shift()[1]);
 const saved={};
 for(const key of sites){
    const m=rows.shift();saved[key]=m;
    assert(m.key===key&&m.day===1&&!m.error&&m.count<=12&&m.owned>0&&m.changed>100&&m.peak>=6,JSON.stringify(m));
    if(key==='tea')assert(m.types.includes(2)&&m.rgb[0]>m.rgb[2]);
    if(key==='shop')assert(m.types.includes(0));
    if(key==='dining'||key==='d4tea')assert(m.types.includes(1),JSON.stringify(m));
    if(key==='d4work')assert(m.types.includes(0),JSON.stringify(m));
    if(key==='d7')assert(m.types.includes(0)&&m.types.includes(1),JSON.stringify(m));
    if(['d7','flat','tower','royal'].includes(key))assert(m.upper>8);
    if(damage.includes(key)){
      saved[key].lamp=rows.shift();
      const cut=rows.shift();
      assert(cut.dead&&!cut.old&&!cut.slack&&cut.after<=12&&cut.changed>30,key+' '+JSON.stringify(cut))
    }
 }
 assert.equal(rows.shift(),true);
 for(const key of damage){
   const m=rows.shift();
   assert(m.key===key&&m.owned>0&&m.changed>100&&!m.error&&m.checksum===saved[key].checksum,key+' '+JSON.stringify(m))
   assert.deepEqual(rows.shift(),saved[key].lamp)
 }
 console.log('PASS',sites.length,'interiors,',damage.length,'cuts and rebuilds',JSON.stringify(Object.fromEntries(sites.map(k=>[k,saved[k].changed]))));
}finally{
 await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:140})
}
