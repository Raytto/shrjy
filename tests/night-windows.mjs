// WebView2 camera pairs and a GPU census of floor addresses in this build.
// The readback reuses the actual shader, not a JS implementation of its hash.
import { build, pack, unpack } from '../build.mjs';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function inspectNight(){
 capturing=true;modeCam=0;soundOn=false;
 function reset(){
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   for(const id of ['hud','battle','marks','grain','atlasQuick','mapTarget'])if($(id))$(id).hidden=true
 }
 reset();
 const cameras={
   homes:[-1672,55,-753,-1672,54,-790,65],
   office:[-1251,69,-619,-1245,68,-679,64],
   street:[-80,24,108,-16,31,132,69],
   distance:[-1327,185,-307,-1359,68,-1008,53],
   plaza:[-644,43,-3150,-509,26,-3173,63]
 };
 function view(name,hour){
   const [x,y,z,a,b,c,fov]=cameras[name];
   setHour(hour,true);skyTime.weather=0;
   Object.assign(player,{x,y,z});camera.position.set(x,y,z);camera.lookAt(a,b,c);
   camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();daylight();
   for(const g of moving)g.mesh.count=0;
   shadowDirty=reflectDirty=true;
   drawGarden();renderTown();shadowsUnder();lampHalos();render();
   const gl=renderer.getContext(),error=gl.getError();
   return {name,hour,error,night:uniforms.cycle.value.z,sky:Skyline.stats(),visible:stat.drawn.count,
     invalid:renderer.info.programs.filter(p=>p.diagnostics?.runnable===false).length}
 }
 function census(rebuild){
   if(rebuild){reset();view('homes',21)}
   const plan=Skyline.plan,rows=[],groups={home:0,office:0},errors=[];
   for(let i=0;i<parcels.length;i++){
      const b=parcels[i],k=4*(i+1),pitch=plan[k+3]/1024;
      if(['mall','shopfront','station','watercolumn','tea','gallery'].includes(b.kind)&&pitch)errors.push(b.name);
      if(!pitch)continue;
      groups[pitch<0?'home':'office']++;
      const top=round(b.H/abs(pitch)),width=max(b.w,b.d),n=clamp(round(width/(pitch<0?3.55:1.78)),2,64);
      for(let j=0;j<top;j++)rows.push({k,width,n,j,pitch})
   }
   const height=ceil(rows.length/16),count=height*16*4;
   const data=new Float32Array(count),shape=new Float32Array(count);
   for(let i=0;i<rows.length;i++){
      const {k,width,n,j,pitch}=rows[i];
      data.set([plan[k]/4,plan[k+1]/4,plan[k+2]/8192,pitch],4*i);
      shape.set([width,n,j,0],4*i)
   }
   const target=new T.WebGLRenderTarget(1024,height,{depthBuffer:false});
   const mat=new T.ShaderMaterial({uniforms:{rows:{value:height},dialTime:{value:22}},depthTest:false,
     vertexShader:`
       attribute vec4 plots,sizes;
       uniform float rows;
       flat varying vec4 lot,v,s;
       flat varying vec2 span;
       void main(){
          lot=vec4(0.,0.,0.,4.);span=vec2(20.);v=plots;s=sizes;
          vec2 cell=vec2(float(gl_InstanceID%16),float(gl_InstanceID/16))+.5+position.xy;
          gl_Position=vec4(2.*cell/vec2(16.,rows)-1.,0.,1.);
       }`,
     fragmentShader:glnoise+nightWindows+`
       flat varying vec4 v,s;
       void main(){
         int index=int(gl_FragCoord.x)%64;
         vec2 axis=vec2(v.z,sqrt(max(0.,1.-v.z*v.z)));
         vec2 centre=v.xy+axis*s.x*((float(index)+.5)/max(1.,s.y)-.5);
         vec3 col=roomPlan(v,centre,s.z);
         vec3 solid=windowGlow(184.,vec2(.1),vec2(1.),vec3(3.,28.,7.),vec3(0.,0.,1.),1.,90.);
         gl_FragColor=vec4(col.r,solid.r,col.b,1.);
       }`});
   const scene=new T.Scene(),quad=cube.clone(),camera=new T.PerspectiveCamera();
   quad.setAttribute('plots',new T.InstancedBufferAttribute(data,4));
   quad.setAttribute('sizes',new T.InstancedBufferAttribute(shape,4));
   const probe=new T.InstancedMesh(quad,mat,rows.length);
   probe.frustumCulled=false;scene.add(probe);
   const pixels=new Uint8Array(4096*height);
   renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
   renderer.readRenderTargetPixels(target,0,0,1024,height,pixels);
   renderer.setRenderTarget(null);target.dispose();quad.dispose();mat.dispose();
   probe.dispose();
   const warmth={home:[0,0],office:[0,0]};
   let dark=0,full=0,half=0,broken=0,lit=0,units=0,ground=0,masked=0,digest=2166136261;
   for(let i=0;i<rows.length;i++){
      const {pitch,n,j}=rows[i];let on=0,switches=0,prev;
      for(let x=0;x<n;x++){
        const k=4*(i*64+x),v=pixels[k]>0;
        if(pixels[k+1])masked++;
        if(j&&v){
          const tones=pitch<0?warmth.home:warmth.office;
          if(pixels[k]>pixels[k+2]+15)tones[0]++;
          if(pixels[k+2]>pixels[k]+15)tones[1]++
        }
        digest=Math.imul(digest^pixels[k],16777619)>>>0;
        if(x&&prev!==v)switches++;
        prev=v;if(v)on++
      }
      if(!j){ground+=on;continue}
      if(pitch<0){lit+=on;units+=n;continue}
      if(!on)dark++;else if(on===n)full++;
      else if(switches===1&&abs(n-2*on)<=1)half++;
      else broken++
   }
   const resident=stat.lots.array;let drift=0,active=0;
   for(let i=0;i<stat.drawn.count;i++){
      const p=4*stat.plot[stat.keys[i]];
      if(plan[p+3])active++;
      for(let j=0;j<4;j++)if(plan[p+j]!==resident[i*4+j])drift++
   }
   return {groups,warmth,home:{lit,units},office:{dark,full,half,broken},ground,masked,errors,digest,active,drift,
     bytes:resident.byteLength+plan.byteLength+14000*8}
 }
 window.nightCheck={view,census}
}
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host));
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'night-'));
const baseline=process.argv[3];
const page=unpack(baseline?readFileSync(baseline,'utf8'):build()),ix=page.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(dir,'test.html'),pack(page.slice(0,ix)+'\n('+inspectNight.toString()+')();\n'+page.slice(ix)));
const steps=[];
for(const name of ['homes','office','street','distance','plaza']){
   for(const hour of [13,22]){
     steps.push('nightCheck.view("'+name+'",'+hour+')',':grab '+name+'-'+hour+'.png')
   }
}
if(!baseline)steps.push('nightCheck.census(false)','nightCheck.census(true)',':grab rebuilt.png');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log('Night proof',dir);
try{
 const r=spawnSync(host,['test.html','steps.txt','1440','810','profile'],{cwd:dir,encoding:'utf8',timeout:190000,windowsHide:true});
 writeFileSync(join(dir,'proof.log'),(r.stdout||'')+(r.stderr||''));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-820));
 const rows=r.stdout.trim().split(/\r?\n/);
 assert.equal(rows.pop(),'Check [[],0]');
 assert(JSON.parse(rows.shift())[1]);
 for(let i=0;i<10;i++){
    const view=JSON.parse(rows.shift());
    assert(!view.error&&!view.invalid&&(i%2?view.night>.79&&view.night<=1:view.night===0),JSON.stringify(view))
 }
 if(!baseline){
    const [a,b]=rows.map(s=>JSON.parse(s));
    assert(a.home&&b.home,JSON.stringify(a));
    const {lit,units}=a.home,{dark,full,half,broken}=a.office,n=dark+full+half;
    for(const tones of Object.values(a.warmth))assert(tones.every(n=>n>500),JSON.stringify(a.warmth));
    assert.deepEqual(a.warmth,b.warmth);
    assert(lit/units>.22&&lit/units<.35&&units>10000);
    assert(!a.drift&&a.active>500&&!broken&&!a.masked&&!a.ground&&!a.errors.length&&n>2000&&full/n>.07&&half/n>.15&&dark/n>.63,JSON.stringify(a));
    assert(!b.drift&&b.active>500&&a.digest===b.digest);
    console.log('PASS',JSON.stringify(a))
 }
}finally{
 await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:140})
}
