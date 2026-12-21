// Render one frozen, articulated pedestrian through the game's live depth pass.
// Read its shadow in ground coordinates while the sun advances and the camera moves.
// No development handles or readbacks are included in the game's shipped script.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
function setup(){
 capturing=true;soundOn=false;
 const size=96,strip=new T.WebGLRenderTarget(size,size),lens=new T.OrthographicCamera(-1,1,1,-1,.01,3),pass=new T.Scene();
 lens.position.z=1;
 const centre=V(),mat=new T.ShaderMaterial({
   uniforms:{...uniforms,centre:{value:centre}},
   vertexShader:'varying vec2 xy;void main(){xy=position.xy*2.;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 xy;
    uniform mat4 motionM;uniform sampler2D motionMap;uniform float motionSize;
    uniform vec3 centre;
    ${sampleShadow.slice(sampleShadow.indexOf('float filteredDepth'),sampleShadow.indexOf('float staticShadow'))}
    void main(){
     vec3 p=centre+vec3(xy.x,.047,xy.y);
     vec3 q=(motionM*vec4(p,1.)).xyz*.5+.5;
     float d=1.-filteredDepth(motionMap,q,motionSize);
     gl_FragColor=vec4(d,d,d,1.);
    }`
 });
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;pass.add(quad);
 window.beginShadow=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);adjustBudget(0,'shadow test',true);
   return [crowd.length,motionShadows.width]
 };
 window.scanShadow=(name,x,z,h,speed)=>{
   const steps=55,old=renderer.getRenderTarget(),result=[];
   centre.set(x,0,z);camera.position.set(x+.57,1.35,z+1.7);
   for(const b of moving){b.mesh.count=0;b.mesh.visible=b.cast}
   personMesh({...crowd[0],x,y:0,z,a:.6,step:0,speed:0,seated:false,carry:0,panic:0,down:0,role:null,hitFlash:0});
   for(const b of moving)b.flush();
   let prior=null;
   for(let index=0;index<steps;index++){
     camera.position.x=x+.57+speed*index/60;
     setHour(h+(speed?0:index/60*24/daySeconds),true);daylight();
     motionShadowsView();scene.overrideMaterial=shadowMat;renderer.setRenderTarget(motionShadows);renderer.clear();
     renderer.render(scene,motionCam);scene.overrideMaterial=null;
     const px=new Uint8Array(4*size*size);
     renderer.setRenderTarget(strip);renderer.clear();renderer.render(pass,lens);
     renderer.readRenderTargetPixels(strip,0,0,size,size,px);
     let area=0,diff=0;
     for(let i=0;i<px.length;i+=4){area+=px[i];if(prior)diff+=abs(px[i]-prior[i])}
     if(prior)result.push({area:area/255,change:diff/max(1,area)});
     prior=px
   }
   renderer.setRenderTarget(old);
   const diffs=result.map(a=>a.change).sort((a,b)=>a-b);
   return {spot:name,minArea:min(...result.map(a=>a.area)),maxArea:max(...result.map(a=>a.area)),
     mean:diffs.reduce((a,b)=>a+b,0)/diffs.length,p95:diffs[floor(diffs.length*.95)],worst:diffs.at(-1),
     gl:renderer.getContext().getError()}
 }
}
const views=[['park',-236,401,14,0],['north',510,-15675,10.6,0],['elevated',4032,-5054,15.38,0],['curb',-455,-1073,8.6,0],['camera',-64,-451,12.1,3]];
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'shadow-local-'));
const script=unpack(build()),at=script.lastIndexOf('})();</script>');
assert.ok(at>0);writeFileSync(join(dir,'test.html'),pack(script.slice(0,at)+'('+setup+')();\n'+script.slice(at)));
writeFileSync(join(dir,'steps.txt'),['beginShadow()',...views.map(x=>'scanShadow('+JSON.stringify(x).slice(1,-1)+')')].join('\n'));
const r=spawnSync(resolve(process.argv[2]),['test.html','steps.txt','844','390','profile'],{encoding:'utf8',cwd:dir,windowsHide:true,timeout:320000});
writeFileSync(join(dir,'log.txt'),r.stdout+'\n'+r.stderr);
console.log('GPU',dir,r.status);
if(r.error)throw r.error;
assert.equal(r.status,0,(r.stdout+'\n'+r.stderr).slice(-630));assert.match(r.stdout,/Check \[\[\],/);
const rows=r.stdout.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
assert.equal(rows.length,views.length);
for(const a of rows)console.log('CAST',a.spot,a.minArea.toFixed(),a.mean.toFixed(5),a.p95.toFixed(5),a.worst.toFixed(5));
for(const a of rows){
  assert.ok(a.minArea>100&&a.maxArea<4400,a.spot);assert.equal(a.gl,0);
  assert.ok(a.mean<.04&&a.p95<.12,a.spot);
  if(a.spot==='camera')assert.ok(a.worst<.005)
}
console.log('SHADOW PASS');
